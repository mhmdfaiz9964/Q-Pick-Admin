"use client";

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { collection, onSnapshot, addDoc, deleteDoc, doc, getDoc, updateDoc, query, orderBy } from 'firebase/firestore';
import { Bell, Send, Trash2, Users, UserSquare2, Globe, Check, X } from 'lucide-react';

interface Notification {
  id: string;
  title: string;
  body: string;
  target: 'all' | 'drivers' | 'customers';
  status: string;
  createdAt: string;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [target, setTarget] = useState<'all' | 'drivers' | 'customers'>('all');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      query(collection(db, 'admin_notifications'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() })) as Notification[];
        setNotifications(data);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return () => unsubscribe();
  }, []);

  const [oneSignalConfig, setOneSignalConfig] = useState<{
    customerAppId: string;
    customerApiKey: string;
    driverAppId: string;
    driverApiKey: string;
  } | null>(null);

  useEffect(() => {
    const fetchConfig = async () => {
      const configDoc = await getDoc(doc(db, 'settings', 'app_config'));
      if (configDoc.exists()) {
        const data = configDoc.data();
        setOneSignalConfig({
          customerAppId: data.customerOneSignalAppId || '',
          customerApiKey: data.customerOneSignalApiKey || '',
          driverAppId: data.driverOneSignalAppId || '',
          driverApiKey: data.driverOneSignalApiKey || '',
        });
      }
    };
    fetchConfig();
  }, []);

  const handleSend = async () => {
    if (!title || !body) {
      alert('Please fill in title and body');
      return;
    }
    if (!oneSignalConfig) {
      alert('OneSignal configuration loading...');
      return;
    }

    setSending(true);
    try {
      // 1. Save to Firestore
      await addDoc(collection(db, 'admin_notifications'), {
        title,
        body,
        target,
        status: 'sent',
        createdAt: new Date().toISOString()
      });

      // 2. Prepare API calls
      const sendPush = async (appId: string, apiKey: string, filterVal?: string) => {
        if (!appId || !apiKey) return;
        const response = await fetch('https://onesignal.com/api/v1/notifications', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Authorization': `Basic ${apiKey}`
          },
          body: JSON.stringify({
            app_id: appId,
            headings: { en: title },
            contents: { en: body },
            filters: filterVal ? [{ field: 'tag', key: 'role', relation: '=', value: filterVal }] : []
          })
        });
        return response.json();
      };

      // 3. Execute target-specific push
      if (target === 'all' || target === 'customers') {
        const res = await sendPush(oneSignalConfig.customerAppId, oneSignalConfig.customerApiKey, target === 'all' ? undefined : 'customer');
        if (res?.errors) console.error("Customer push error:", res.errors);
      }

      if (target === 'all' || target === 'drivers') {
        const res = await sendPush(oneSignalConfig.driverAppId, oneSignalConfig.driverApiKey, target === 'all' ? undefined : 'driver');
        if (res?.errors) console.error("Driver push error:", res.errors);
      }

      setTitle('');
      setBody('');
      setShowForm(false);
      alert('Notification(s) dispatched successfully!');
    } catch (e: any) {
      console.error("Push process error:", e);
      alert('Failed to send notification: ' + e.message);
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this notification?')) return;
    await deleteDoc(doc(db, 'admin_notifications', id));
  };

  const targetIcon = (t: string) => {
    if (t === 'drivers') return <UserSquare2 size={14} />;
    if (t === 'customers') return <Users size={14} />;
    return <Globe size={14} />;
  };

  const targetColor = (t: string) => {
    if (t === 'drivers') return 'bg-orange-100 text-orange-700';
    if (t === 'customers') return 'bg-purple-100 text-purple-700';
    return 'bg-blue-100 text-blue-700';
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Push Notifications</h1>
          <p className="text-slate-500 mt-1">Send announcements to drivers, customers, or everyone</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-[5px] font-semibold transition-all flex items-center gap-2 shadow-lg shadow-blue-500/20 text-sm"
        >
          <Send size={16} /> Compose Notification
        </button>
      </div>

      {/* Compose Form */}
      {showForm && (
        <div className="bg-white p-8 rounded-[5px] border border-slate-200 shadow-sm mb-8">
          <h2 className="font-bold text-slate-800 mb-6">New Notification</h2>
          <div className="space-y-5">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Target Audience</label>
              <div className="flex gap-3">
                {[
                  { value: 'all', label: 'All Users', icon: Globe },
                  { value: 'drivers', label: 'Drivers Only', icon: UserSquare2 },
                  { value: 'customers', label: 'Customers Only', icon: Users }
                ].map(t => (
                  <button
                    key={t.value}
                    onClick={() => setTarget(t.value as any)}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-[5px] text-sm font-bold transition-all border-2 ${
                      target === t.value 
                        ? 'border-blue-600 bg-blue-50 text-blue-600' 
                        : 'border-slate-100 bg-slate-50 text-slate-400 hover:border-slate-200'
                    }`}
                  >
                    <t.icon size={16} /> {t.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Title</label>
              <input
                type="text"
                className="w-full bg-slate-50 border border-slate-200 rounded-[5px] p-3 outline-none focus:border-blue-500 text-sm"
                placeholder="Notification title..."
                value={title}
                onChange={e => setTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Message Body</label>
              <textarea
                className="w-full bg-slate-50 border border-slate-200 rounded-[5px] p-3 outline-none focus:border-blue-500 text-sm h-28 resize-none"
                placeholder="Write notification message..."
                value={body}
                onChange={e => setBody(e.target.value)}
              />
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowForm(false)} className="px-5 py-2.5 text-slate-600 hover:bg-slate-100 rounded-[5px] text-sm font-semibold">Cancel</button>
              <button
                onClick={handleSend}
                disabled={sending}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-[5px] font-semibold flex items-center gap-2 disabled:opacity-50 text-sm"
              >
                <Send size={16} /> {sending ? 'Sending...' : 'Send Now'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notification History */}
      <div className="bg-white rounded-[5px] border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h2 className="font-bold text-slate-800">Notification History</h2>
        </div>
        <div className="divide-y divide-slate-50">
          {loading ? (
            <div className="p-10 text-center text-slate-400 text-sm">Loading...</div>
          ) : notifications.length === 0 ? (
            <div className="p-10 text-center text-slate-400 text-sm flex flex-col items-center gap-2">
              <Bell size={32} className="text-slate-200" />
              <p>No notifications sent yet</p>
            </div>
          ) : (
            notifications.map(n => (
              <div key={n.id} className="p-5 flex items-start gap-4 hover:bg-slate-50 transition-colors">
                <div className="bg-blue-100 p-2.5 rounded-[5px] text-blue-600 mt-0.5">
                  <Bell size={16} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-slate-800 text-sm">{n.title}</h3>
                    <span className={`flex items-center gap-1 px-2 py-0.5 rounded-[3px] text-[9px] font-bold uppercase ${targetColor(n.target)}`}>
                      {targetIcon(n.target)} {n.target}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500">{n.body}</p>
                  <p className="text-[10px] text-slate-400 mt-2">{new Date(n.createdAt).toLocaleString()}</p>
                </div>
                <button onClick={() => handleDelete(n.id)} className="text-slate-300 hover:text-red-500 transition-colors p-1">
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
