import React, { useEffect, useState } from 'react';
import { Bell, FileText, UserCheck, ShieldAlert, CheckCircle, CreditCard } from 'lucide-react';
import { db } from '@/lib/firebaseConfig';
import { collection, query, orderBy, limit, onSnapshot, updateDoc, doc, where } from 'firebase/firestore';
import Link from 'next/link';
import { useAuth } from '../contexts/AuthContext';

export default function AdminNotificationBell() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;
    
    // In a real app, notifications might be directed to specific admins or global
    // Here we assume global admin notifications in 'admin_notifications'
    const q = query(
      collection(db, 'admin_notifications'),
      orderBy('createdAt', 'desc'),
      limit(20)
    );

    const unsub = onSnapshot(q, (snap) => {
      const notifs = snap.docs.map(d => ({ id: d.id, ...d.data() as any }));
      setNotifications(notifs);
      setUnreadCount(notifs.filter(n => !n.readBy?.includes(user.uid)).length);
    });

    return () => unsub();
  }, [user]);

  const markAsRead = async (notifId: string, readBy: string[] = []) => {
    if (!user || readBy.includes(user.uid)) return;
    try {
      await updateDoc(doc(db, 'admin_notifications', notifId), {
        readBy: [...readBy, user.uid]
      });
    } catch (e) {
      console.error('Failed to mark notification as read', e);
    }
  };

  const markAllAsRead = () => {
    if (!user) return;
    notifications.forEach(n => {
      if (!n.readBy?.includes(user.uid)) {
        markAsRead(n.id, n.readBy || []);
      }
    });
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'NEW_DRIVER': return <UserCheck size={18} className="text-blue-600" />;
      case 'DOC_REUPLOADED': return <FileText size={18} className="text-orange-600" />;
      case 'BANK_UPDATED': return <CreditCard size={18} className="text-emerald-600" />;
      case 'READY_FOR_APPROVAL': return <CheckCircle size={18} className="text-green-600" />;
      default: return <ShieldAlert size={18} className="text-slate-600" />;
    }
  };

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative w-9 h-9 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold flex items-center justify-center border-2 border-white rounded-full">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)}></div>
          <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 z-50 overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h3 className="font-bold text-slate-800">Notifications</h3>
              {unreadCount > 0 && (
                <button onClick={markAllAsRead} className="text-xs font-bold text-blue-600 hover:text-blue-800 transition">
                  Mark all as read
                </button>
              )}
            </div>
            
            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-6 text-center text-slate-500 text-sm">
                  No notifications right now.
                </div>
              ) : (
                notifications.map(notif => {
                  const isRead = notif.readBy?.includes(user?.uid);
                  return (
                    <div 
                      key={notif.id} 
                      onClick={() => markAsRead(notif.id, notif.readBy || [])}
                      className={`p-4 border-b border-slate-50 flex gap-3 cursor-pointer hover:bg-slate-50 transition ${isRead ? 'opacity-70' : 'bg-blue-50/30'}`}
                    >
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${isRead ? 'bg-slate-100' : 'bg-white shadow-sm border border-slate-100'}`}>
                        {getIcon(notif.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-800 leading-tight">
                          {notif.title}
                        </p>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                          {notif.message}
                        </p>
                        <span className="text-[10px] font-mono text-slate-400 mt-2 block">
                          {notif.createdAt?.toDate ? notif.createdAt.toDate().toLocaleString() : new Date(notif.createdAt).toLocaleString()}
                        </span>
                        {notif.driverId && (
                          <Link href={`/drivers/${notif.driverId}`} onClick={() => setIsOpen(false)} className="text-xs font-bold text-blue-600 mt-1 inline-block hover:underline">
                            View Driver
                          </Link>
                        )}
                      </div>
                      {!isRead && (
                        <div className="w-2 h-2 rounded-full bg-blue-600 mt-1 shrink-0"></div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
