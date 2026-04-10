"use client";

import { useEffect, useState } from 'react';
import { db, rtdb } from '@/lib/firebaseConfig';
import { collection, onSnapshot, query, orderBy, getDocs } from 'firebase/firestore';
import { ref, onValue } from 'firebase/database';
import { MessageSquare, User, Car, Calendar, Search } from 'lucide-react';

interface ChatSession {
  tripId: string;
  customerName: string;
  driverName: string;
  lastMessage: string;
  lastTimestamp: number;
}

export default function AdminChatsPage() {
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    // 1. Fetch active/recent trips to identify chat rooms
    const q = query(collection(db, 'trips'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const tripList = snapshot.docs.map(doc => ({
        id: doc.id,
        customerName: doc.data().customerName,
        driverName: doc.data().driverName,
      }));

      // 2. Listen to RTDB for each trip's chat activity (or just use trip list as index)
      // For performance in dash, we just list trips that might have chats
      const activeChats = tripList.map(trip => ({
        tripId: trip.id,
        customerName: trip.customerName || 'Customer',
        driverName: trip.driverName || 'Driver',
        lastMessage: 'Click to view conversation',
        lastTimestamp: Date.now()
      }));
      
      setChats(activeChats);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!selectedChat) return;

    const chatRef = ref(rtdb, `chats/${selectedChat}`);
    const unsubscribe = onValue(chatRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const msgList = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        })).sort((a, b) => a.timestamp - b.timestamp);
        setMessages(msgList);
      } else {
        setMessages([]);
      }
    });

    return () => unsubscribe();
  }, [selectedChat]);

  const filteredChats = chats.filter(c => 
    c.customerName.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.driverName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.tripId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-8 h-screen flex flex-col bg-slate-50">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Conversation Monitor</h1>
        <p className="text-slate-500 mt-1">Review live chat logs between customers and drivers</p>
      </div>

      <div className="flex-1 flex gap-6 overflow-hidden">
        {/* Chat List */}
        <div className="w-1/3 bg-white rounded-[5px] border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
              <input 
                type="text" 
                placeholder="Search by name or trip ID..." 
                className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-[5px] text-sm outline-none focus:border-blue-500 transition-all font-medium"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {loading ? (
              <div className="p-8 text-center text-slate-400 text-sm">Loading sessions...</div>
            ) : filteredChats.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm">No chat sessions found</div>
            ) : (
              filteredChats.map(chat => (
                <button 
                  key={chat.tripId}
                  onClick={() => setSelectedChat(chat.tripId)}
                  className={`w-full p-4 text-left hover:bg-slate-50 transition-colors flex flex-col gap-2 ${selectedChat === chat.tripId ? 'bg-blue-50 border-r-4 border-blue-600' : ''}`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <User size={14} className="text-blue-600" />
                        <span className="text-sm font-bold text-slate-900">{chat.customerName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Car size={14} className="text-slate-400" />
                        <span className="text-xs font-semibold text-slate-500">{chat.driverName}</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-[3px] uppercase tracking-wider">
                      Trip #{chat.tripId.slice(0,6)}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate mt-1 italic">{chat.lastMessage}</p>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat Log */}
        <div className="flex-1 bg-white rounded-[5px] border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          {selectedChat ? (
            <>
              <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                <div>
                  <h2 className="font-bold text-slate-900">Conversation Log</h2>
                  <p className="text-xs text-slate-500">Trip Reference: #{selectedChat}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Live Monitoring</span>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/30">
                {messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-3">
                    <MessageSquare size={48} className="opacity-20" />
                    <p className="text-sm font-medium">No messages in this conversation yet</p>
                  </div>
                ) : (
                  messages.map(msg => (
                    <div key={msg.id} className={`flex flex-col ${msg.senderRole === 'customer' ? 'items-start' : 'items-end'}`}>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[9px] font-black uppercase tracking-widest ${msg.senderRole === 'customer' ? 'text-blue-600' : 'text-slate-500'}`}>
                          {msg.senderRole}
                        </span>
                        <span className="text-[9px] text-slate-400">
                          {new Date(msg.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <div className={`p-4 rounded-[5px] max-w-[70%] shadow-sm ${
                        msg.senderRole === 'customer' 
                          ? 'bg-blue-600 text-white rounded-bl-none' 
                          : 'bg-white text-slate-800 border border-slate-200 rounded-br-none'
                      }`}>
                        <p className="text-sm font-medium leading-relaxed">{msg.text}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-300 gap-4">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center border border-slate-100">
                <MessageSquare size={32} className="opacity-20" />
              </div>
              <div className="text-center">
                <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Select a session</p>
                <p className="text-xs text-slate-300 mt-1">Select a trip from the left to view the conversation</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
