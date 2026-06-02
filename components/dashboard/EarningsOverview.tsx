"use client";

import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { DollarSign, Wallet, TrendingUp, CheckCircle } from 'lucide-react';

const earningsData = [
  { name: 'Mon', revenue: 4000000 },
  { name: 'Tue', revenue: 5500000 },
  { name: 'Wed', revenue: 8765450 },
  { name: 'Thu', revenue: 7200000 },
  { name: 'Fri', revenue: 4100000 },
  { name: 'Sat', revenue: 6500000 },
  { name: 'Sun', revenue: 9800000 },
];

export default function EarningsOverview({ data, loading }: { data: any, loading: boolean }) {
  const [filter, setFilter] = useState('This Month');

  // In a real app, filtering logic would trigger an API call or recalculate stats based on dates.
  // We use mock static data for the chart, but inject real data for the cards.

  const metrics = [
    {
      title: 'Total Revenue',
      value: `LKR ${(data.revenueToday || 0).toLocaleString()}`,
      icon: <DollarSign size={24} />,
      color: 'blue'
    },
    {
      title: 'Total Commission',
      value: `LKR ${(data.commissionToday || 0).toLocaleString()}`,
      icon: <TrendingUp size={24} />,
      color: 'emerald'
    },
    {
      title: 'Driver Earnings',
      value: `LKR ${(Math.max(0, (data.revenueToday || 0) - (data.commissionToday || 0))).toLocaleString()}`,
      icon: <Wallet size={24} />,
      color: 'orange'
    },
    {
      title: 'Completed Trips',
      value: data.completedToday || 0,
      icon: <CheckCircle size={24} />,
      color: 'purple'
    }
  ];

  const getColorClasses = (color: string) => {
    switch (color) {
      case 'blue': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'emerald': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'orange': return 'bg-orange-50 text-orange-600 border-orange-100';
      case 'purple': return 'bg-purple-50 text-purple-600 border-purple-100';
      default: return 'bg-slate-50 text-slate-600 border-slate-100';
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-6 w-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between p-6 border-b border-slate-100 bg-slate-50 gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Earnings Overview</h2>
          <p className="text-sm text-slate-500 mt-1">Platform financial performance and driver payouts.</p>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-slate-500">Filter by:</span>
          <select 
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-700 outline-none focus:border-blue-500 transition-colors shadow-sm cursor-pointer"
          >
            <option>Today</option>
            <option>7 Days</option>
            <option>30 Days</option>
            <option>This Month</option>
            <option>This Year</option>
          </select>
        </div>
      </div>

      <div className="p-6">
        {/* Top Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {metrics.map((metric, idx) => (
            <div key={idx} className="p-5 border border-slate-100 rounded-xl flex items-start gap-4">
              <div className={`p-3 rounded-xl border ${getColorClasses(metric.color)}`}>
                {metric.icon}
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{metric.title}</p>
                <p className="text-2xl font-black text-slate-800 mt-1">{metric.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Large Chart */}
        <div className="h-[400px] w-full">
          {loading ? (
            <div className="w-full h-full flex items-center justify-center">
              <p className="text-slate-400 font-bold animate-pulse">Loading Financial Data...</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <LineChart data={earningsData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 13, fill: '#64748B', fontWeight: 600 }} 
                  dy={15} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 13, fill: '#64748B', fontWeight: 600 }} 
                  dx={-15} 
                  tickFormatter={(val) => `LKR ${val / 1000000}M`} 
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px 16px' }}
                  itemStyle={{ fontWeight: '900', fontSize: '16px' }}
                  labelStyle={{ color: '#64748B', fontWeight: '700', marginBottom: '4px' }}
                  formatter={(value: any) => [`LKR ${Number(value).toLocaleString()}`, 'Revenue']}
                />
                <Line 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#2563EB" 
                  strokeWidth={4} 
                  dot={{ r: 6, fill: '#fff', strokeWidth: 3, stroke: '#2563EB' }} 
                  activeDot={{ r: 8, strokeWidth: 0, fill: '#1D4ED8' }} 
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
