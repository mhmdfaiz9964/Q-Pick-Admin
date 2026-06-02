"use client";

import React, { useState } from 'react';
import { Send, Bell, Users, Megaphone, Smartphone } from 'lucide-react';

export default function PushNotifications() {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [target, setTarget] = useState('all');
  const [sending, setSending] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);

    try {
      const res = await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, message, target })
      });

      const data = await res.json();
      if (res.ok) {
        alert("Notification sent successfully to OneSignal!");
        setTitle('');
        setMessage('');
      } else {
        alert("Error: " + data.error);
      }
    } catch (err) {
      alert("Failed to send notification.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Push Notifications</h1>
        <p className="text-slate-500 text-sm">Send real-time alerts and promotional messages to your users.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
            <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2"><Megaphone size={18} className="text-blue-600"/> Compose Message</h3>
            
            <form onSubmit={handleSend} className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Target Audience</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'all', label: 'All Users', icon: Users },
                    { id: 'drivers', label: 'Drivers Only', icon: Smartphone },
                    { id: 'customers', label: 'Customers Only', icon: Smartphone },
                  ].map(opt => (
                    <div 
                      key={opt.id}
                      onClick={() => setTarget(opt.id)}
                      className={`cursor-pointer p-4 rounded-xl border-2 text-center transition-all ${
                        target === opt.id 
                          ? 'border-blue-600 bg-blue-50 text-blue-700' 
                          : 'border-slate-200 bg-white text-slate-600 hover:border-blue-200'
                      }`}
                    >
                      <opt.icon size={24} className={`mx-auto mb-2 ${target === opt.id ? 'text-blue-600' : 'text-slate-400'}`} />
                      <p className="font-bold text-sm">{opt.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Notification Title</label>
                <input 
                  type="text" 
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Weekend Promo! 20% Off" 
                  className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:border-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Message Body</label>
                <textarea 
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4} 
                  placeholder="Type your message here..." 
                  className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:border-blue-500 outline-none resize-none"
                ></textarea>
              </div>

              <button 
                type="submit" 
                disabled={sending || !title || !message}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl flex items-center gap-2 transition-all disabled:opacity-50"
              >
                {sending ? 'Sending...' : <><Send size={18} /> Send via OneSignal</>}
              </button>
            </form>
          </div>
        </div>

        {/* Live Preview */}
        <div className="lg:col-span-1">
          <div className="bg-slate-100 rounded-3xl border-[8px] border-slate-800 shadow-2xl h-[600px] overflow-hidden relative flex flex-col">
            <div className="bg-slate-900 h-6 w-full absolute top-0 z-10 flex justify-center">
              <div className="w-1/3 h-4 bg-black rounded-b-xl"></div>
            </div>
            
            <div className="flex-1 bg-cover bg-center pt-16 px-4" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop')" }}>
              {/* Notification Banner */}
              {(title || message) ? (
                <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-white/50 animate-in slide-in-from-top-4 duration-300">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-5 h-5 bg-blue-600 rounded flex items-center justify-center text-white text-[10px] font-bold">Q</div>
                    <span className="text-xs font-medium text-slate-500">Q-Pick</span>
                    <span className="text-[10px] text-slate-400 ml-auto">now</span>
                  </div>
                  <h4 className="font-bold text-slate-800 text-sm leading-tight">{title || 'Notification Title'}</h4>
                  <p className="text-slate-600 text-xs mt-1 leading-snug line-clamp-2">{message || 'Your message will appear here.'}</p>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-white/50 pb-20">
                  <Bell size={32} className="mb-2" />
                  <p className="text-sm font-medium">Live Preview</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
