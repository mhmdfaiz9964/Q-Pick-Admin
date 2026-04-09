"use client";

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebaseConfig';
import { doc, getDoc } from 'firebase/firestore';
import { Send, Bell, Smartphone, Users as UsersIcon, Info } from 'lucide-react';

export default function NotificationsPage() {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [target, setTarget] = useState<'all' | 'drivers' | 'customers'>('all');
  const [sending, setSending] = useState(false);
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      const docRef = doc(db, 'settings', 'app_config');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setSettings(docSnap.data());
      }
    };
    fetchSettings();
  }, []);

  const handleSendNotification = async () => {
    if (!title || !message) {
      alert('Please fill in both title and message');
      return;
    }

    if (!settings?.oneSignalAppId || !settings?.oneSignalApiKey) {
      alert('OneSignal configuration missing! Please set it up in settings first.');
      return;
    }

    setSending(true);
    try {
      // In a real app, this would typically be done via a backend or Cloud Function
      // to keep the API key secure. For this demo, we'll simulate the call or explain.
      
      const response = await fetch('https://onesignal.com/api/v1/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Authorization': `Basic ${settings.oneSignalApiKey}`
        },
        body: JSON.stringify({
          app_id: settings.oneSignalAppId,
          headings: { en: title },
          contents: { en: message },
          included_segments: target === 'all' ? ['All'] : 
                            target === 'drivers' ? ['Drivers'] : ['Customers'],
        })
      });

      const data = await response.json();
      if (data.id) {
        alert('Notification sent successfully!');
        setTitle('');
        setMessage('');
      } else {
        throw new Error(data.errors?.[0] || 'Failed to send notification');
      }
    } catch (error: any) {
      console.error("Error sending notification:", error);
      alert(`Error: ${error.message}`);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="mb-10 text-center">
        <div className="bg-blue-100 w-16 h-16 rounded-[5px] flex items-center justify-center text-blue-600 mx-auto mb-4">
          <Bell size={32} />
        </div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Push Notifications</h1>
        <p className="text-slate-500 mt-2">Broadcast real-time alerts to your app users</p>
      </div>

      {!settings?.oneSignalAppId && (
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-[5px] mb-8 flex gap-3 text-amber-800">
          <Info size={20} className="shrink-0" />
          <p className="text-sm font-medium">
            OneSignal is not configured. Go to <a href="/settings" className="underline font-bold">Settings</a> to add your API keys.
          </p>
        </div>
      )}

      <div className="bg-white p-8 rounded-[5px] border border-slate-200 shadow-xl shadow-slate-200/50">
        <div className="space-y-6">
          <div>
            <label className="block text-slate-500 text-xs font-bold uppercase mb-2 ml-1">Send To Target</label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'all', label: 'Everyone', icon: UsersIcon },
                { id: 'drivers', label: 'Only Drivers', icon: Smartphone },
                { id: 'customers', label: 'Only Customers', icon: Smartphone }
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTarget(t.id as any)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-[5px] border-2 transition-all ${
                    target === t.id 
                    ? 'border-blue-600 bg-blue-50 text-blue-700' 
                    : 'border-slate-100 bg-slate-50 text-slate-500 hover:border-slate-200'
                  }`}
                >
                  <t.icon size={20} />
                  <span className="text-xs font-bold uppercase">{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-slate-500 text-xs font-bold uppercase mb-2 ml-1">Notification Title</label>
            <input 
              type="text" 
              className="w-full bg-slate-50 border border-slate-200 rounded-[5px] p-4 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium"
              placeholder="e.g. Special Offer Available!"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-slate-500 text-xs font-bold uppercase mb-2 ml-1">Message Content</label>
            <textarea 
              rows={4}
              className="w-full bg-slate-50 border border-slate-200 rounded-[5px] p-4 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium resize-none"
              placeholder="Type your message here..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <button 
            onClick={handleSendNotification}
            disabled={sending || !settings?.oneSignalAppId}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-[5px] transition-all shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2 disabled:opacity-50 active:scale-[0.98]"
          >
            {sending ? 'Sending Broadcast...' : <><Send size={18} /> Send Notification Now</>}
          </button>
        </div>
      </div>
    </div>
  );
}
