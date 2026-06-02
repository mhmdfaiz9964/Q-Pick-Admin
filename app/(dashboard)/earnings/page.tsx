"use client";

import React, { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { DollarSign, Download, Filter, TrendingUp, CreditCard, Wallet } from 'lucide-react';

export default function EarningsPage() {
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'users'), where('role', '==', 'driver'));
    const unsub = onSnapshot(q, (snapshot) => {
      setDrivers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() as any })));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const totalPlatformEarnings = drivers.reduce((acc, d) => acc + (d.walletBalance?.totalEarnings || 0), 0) * 0.15; // Assuming 15% average commission for display

  return (
    <div className="max-w-[1600px] mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Earnings & Wallets</h1>
          <p className="text-slate-500 text-sm">Monitor platform revenue and driver wallet balances.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-50">
            <Download size={16} /> Export Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-600 to-blue-800 p-6 rounded-xl shadow-lg text-white">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <TrendingUp size={24} className="text-white" />
            </div>
          </div>
          <p className="text-blue-100 text-sm font-medium mb-1">Estimated Platform Revenue</p>
          <h3 className="text-3xl font-bold">Rs. {totalPlatformEarnings.toLocaleString(undefined, { maximumFractionDigits: 0 })}</h3>
        </div>
        
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center border border-emerald-100">
              <CreditCard size={24} className="text-emerald-600" />
            </div>
          </div>
          <p className="text-slate-500 text-sm font-medium mb-1">Total Payouts Pending</p>
          <h3 className="text-3xl font-bold text-slate-800">Rs. 245,500</h3>
        </div>
        
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-purple-50 rounded-full flex items-center justify-center border border-purple-100">
              <Wallet size={24} className="text-purple-600" />
            </div>
          </div>
          <p className="text-slate-500 text-sm font-medium mb-1">Active Driver Wallets</p>
          <h3 className="text-3xl font-bold text-slate-800">{drivers.length}</h3>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <h3 className="font-bold text-slate-800">Driver Wallet Balances</h3>
          <button className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-50">
            <Filter size={14} /> Filter
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-white border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-500 font-bold">
                <th className="py-4 px-6">Driver</th>
                <th className="py-4 px-6">Total Earnings</th>
                <th className="py-4 px-6">Current Wallet Balance</th>
                <th className="py-4 px-6">Platform Commission Paid</th>
                <th className="py-4 px-6 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {loading ? (
                <tr><td colSpan={5} className="py-12 text-center text-slate-400">Loading wallets...</td></tr>
              ) : (
                drivers.map(driver => (
                  <tr key={driver.id} className="border-b border-slate-50 hover:bg-slate-50/80">
                    <td className="py-4 px-6 font-medium text-slate-800 flex items-center gap-3">
                      <img src={`https://ui-avatars.com/api/?name=${driver.personalInfo?.fullName || 'D'}&background=random`} className="w-8 h-8 rounded-full" />
                      {driver.personalInfo?.fullName || 'Unknown'}
                    </td>
                    <td className="py-4 px-6 text-slate-600">Rs. {driver.walletBalance?.totalEarnings || 0}</td>
                    <td className="py-4 px-6 font-bold text-emerald-600">Rs. {driver.walletBalance?.balance || 0}</td>
                    <td className="py-4 px-6 text-slate-600">Rs. {((driver.walletBalance?.totalEarnings || 0) * 0.15).toFixed(0)}</td>
                    <td className="py-4 px-6 text-center">
                      <button className="text-blue-600 hover:text-blue-800 font-bold text-xs bg-blue-50 px-3 py-1.5 rounded-lg">View History</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
