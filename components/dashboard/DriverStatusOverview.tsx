"use client";

import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

const COLORS = {
  Online: '#10B981',    // Emerald
  Busy: '#F59E0B',      // Amber
  Offline: '#94A3B8',   // Slate
  Pending: '#3B82F6',   // Blue
  Suspended: '#EF4444'  // Red
};

export default function DriverStatusOverview({ data, loading }: { data: any, loading: boolean }) {
  const driverStatusData = [
    { name: 'Online', value: data.onlineDrivers || 0 },
    { name: 'Busy', value: data.activeTrips || 0 },
    { name: 'Offline', value: Math.max((data.totalDrivers || 0) - (data.onlineDrivers || 0), 0) },
    { name: 'Pending', value: data.pendingApprovals || 0 },
    { name: 'Suspended', value: 0 },
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-6 w-full">
      <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Driver Status Overview</h2>
          <p className="text-sm text-slate-500 mt-1">Real-time breakdown of your fleet's current status.</p>
        </div>
        <Link 
          href="/drivers" 
          className="flex items-center gap-1 text-sm font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-lg transition-colors"
        >
          View All Drivers <ChevronRight size={16} />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6">
        
        {/* Left Side: Status Cards */}
        <div className="col-span-1 md:col-span-2 grid grid-cols-2 lg:grid-cols-3 gap-4">
          {driverStatusData.map((status) => (
            <Link 
              key={status.name}
              href={`/drivers?status=${status.name.toLowerCase()}`}
              className="p-4 rounded-xl border border-slate-100 bg-slate-50 hover:bg-white hover:border-slate-300 hover:shadow-sm transition-all flex flex-col"
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[status.name as keyof typeof COLORS] }}></span>
                <span className="text-sm font-bold text-slate-600 uppercase tracking-widest">{status.name}</span>
              </div>
              <span className="text-3xl font-black text-slate-800">{status.value}</span>
            </Link>
          ))}
        </div>

        {/* Right Side: Chart */}
        <div className="col-span-1 h-64 border border-slate-100 rounded-xl flex items-center justify-center relative p-4">
          {loading ? (
            <p className="text-slate-400 font-bold animate-pulse">Loading Chart...</p>
          ) : (
            <>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-3xl font-black text-slate-800">{data.totalDrivers || 0}</span>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total</span>
              </div>
              <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
                <PieChart>
                  <Pie
                    data={driverStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={75}
                    outerRadius={95}
                    paddingAngle={3}
                    dataKey="value"
                    stroke="none"
                  >
                    {driverStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[entry.name as keyof typeof COLORS]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ fontWeight: 'bold' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </>
          )}
        </div>
        
      </div>
    </div>
  );
}
