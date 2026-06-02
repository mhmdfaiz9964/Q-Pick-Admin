import React from 'react';
import { Search, Bell, Settings, Maximize } from 'lucide-react';

export default function Header() {
  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-20">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-bold text-slate-800">Dashboard</h1>
        <span className="text-sm text-slate-500">Welcome back, Admin! 👋</span>
      </div>

      <div className="flex items-center gap-6">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text" 
            placeholder="Search anything..." 
            className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm w-64 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1">
            <kbd className="px-1.5 py-0.5 bg-slate-200 text-slate-500 rounded text-[10px] font-mono font-bold">Ctrl</kbd>
            <kbd className="px-1.5 py-0.5 bg-slate-200 text-slate-500 rounded text-[10px] font-mono font-bold">K</kbd>
          </div>
        </div>

        <div className="flex items-center gap-3 border-r border-slate-200 pr-6">
          <button className="relative w-9 h-9 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500 transition-colors">
            <Bell size={20} />
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full"></span>
          </button>
          <button className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500 transition-colors">
            <Maximize size={18} />
          </button>
        </div>

        {/* Profile */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center overflow-hidden border border-slate-200 shadow-sm">
            <img src="https://i.pravatar.cc/150?img=11" alt="Admin" className="w-full h-full object-cover" />
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-bold text-slate-800 leading-tight">Admin User</p>
            <p className="text-[11px] text-slate-500">Super Admin</p>
          </div>
        </div>
      </div>
    </header>
  );
}
