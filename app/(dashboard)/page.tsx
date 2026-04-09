"use client";

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { collection, query, getDocs, limit, orderBy } from 'firebase/firestore';
import { 
  Users, 
  Car, 
  MapPin, 
  TrendingUp, 
  DollarSign, 
  Star, 
  Clock, 
  AlertCircle 
} from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState({
    activeDrivers: 24,
    totalCustomers: 156,
    todayTrips: 42,
    todayRevenue: "LKR 124,500"
  });

  return (
    <div className="p-8">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Executive Overview</h1>
        <p className="text-slate-500 mt-1">Real-time platform performance and system health</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {[
          { label: 'Active Drivers', value: stats.activeDrivers, icon: Car, color: 'bg-blue-600', trend: '+12%' },
          { label: 'Total Customers', value: stats.totalCustomers, icon: Users, color: 'bg-purple-600', trend: '+8%' },
          { label: 'Today\'s Trips', value: stats.todayTrips, icon: MapPin, color: 'bg-orange-500', trend: '+24%' },
          { label: 'Today\'s Revenue', value: stats.todayRevenue, icon: DollarSign, color: 'bg-green-600', trend: '+15%' }
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-[5px] border border-slate-200 shadow-sm hover:shadow-md transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className={`${stat.color} p-3 rounded-[5px] text-white shadow-lg shadow-blue-500/10`}>
                <stat.icon size={24} />
              </div>
              <span className="text-green-600 text-xs font-bold bg-green-50 px-2 py-1 rounded-[5px]">
                {stat.trend}
              </span>
            </div>
            <div>
              <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">{stat.label}</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white rounded-[5px] border border-slate-200 shadow-sm">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h2 className="font-bold text-slate-800">Live Trip Logs</h2>
            <button className="text-blue-600 text-xs font-bold hover:underline">View All</button>
          </div>
          <div className="divide-y divide-slate-50">
            {[1, 2, 3, 4, 5].map((_, i) => (
              <div key={i} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-slate-100 rounded-[5px] flex items-center justify-center text-slate-400">
                    <Clock size={20} />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 text-sm">Trip #{1034 + i}</p>
                    <p className="text-xs text-slate-500">Pickup: Colombo 07 • 2 mins ago</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-900 text-sm">LKR 1,250</p>
                  <span className="text-[10px] font-bold text-blue-600 uppercase">On Route</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* System Alerts */}
        <div className="bg-white rounded-[5px] border border-slate-200 shadow-sm overflow-hidden text-[#0a0f18]">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50">
            <h2 className="font-bold text-slate-800">Priority Alerts</h2>
          </div>
          <div className="p-6 space-y-4">
             <div className="p-4 bg-amber-50 border border-amber-100 rounded-[5px] flex gap-3">
                <AlertCircle className="text-amber-600 shrink-0" size={20} />
                <div>
                   <p className="text-sm font-bold text-amber-900">Driver Verification Pending</p>
                   <p className="text-xs text-amber-700 mt-1">4 new drivers are waiting for KYC approval.</p>
                </div>
             </div>
             <div className="p-4 bg-blue-50 border border-blue-100 rounded-[5px] flex gap-3">
                <TrendingUp className="text-blue-600 shrink-0" size={20} />
                <div>
                   <p className="text-sm font-bold text-blue-900">Peak Demand Detected</p>
                   <p className="text-xs text-blue-700 mt-1">Increasing trip volume in Colombo City Center.</p>
                </div>
             </div>
             <div className="mt-8">
               <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Platform Stats</h3>
               <div className="space-y-4">
                 <div className="flex justify-between items-center text-sm font-medium">
                    <span className="text-slate-500">Server Status</span>
                    <span className="text-green-600 flex items-center gap-1"><div className="w-2 h-2 bg-green-500 rounded-full" /> Operational</span>
                 </div>
                 <div className="flex justify-between items-center text-sm font-medium">
                    <span className="text-slate-500">API Latency</span>
                    <span className="text-slate-800 font-bold">124ms</span>
                 </div>
               </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
