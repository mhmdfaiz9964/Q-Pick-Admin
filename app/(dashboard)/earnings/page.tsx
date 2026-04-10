"use client";

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { BarChart3, TrendingUp, DollarSign, MapPin, Calendar, Filter } from 'lucide-react';

export default function EarningsPage() {
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'trips'), (snapshot) => {
      const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setTrips(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredTrips = trips.filter(t => {
    if (!dateFrom && !dateTo) return true;
    const tripDate = t.createdAt?.split('T')[0] || '';
    if (dateFrom && tripDate < dateFrom) return false;
    if (dateTo && tripDate > dateTo) return false;
    return true;
  });

  const completedTrips = filteredTrips.filter(t => t.status === 'completed');
  const totalRevenue = completedTrips.reduce((sum, t) => sum + (Number(t.totalAmount) || Number(t.fare) || 0), 0);
  const totalCommission = completedTrips.reduce((sum, t) => sum + (Number(t.adminCommission) || 0), 0);
  const totalTax = completedTrips.reduce((sum, t) => sum + (Number(t.tax) || 0), 0);
  const totalAppFees = completedTrips.reduce((sum, t) => sum + (Number(t.appFees) || 0), 0);
  const adminEarnings = totalCommission + totalTax + totalAppFees;

  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Earnings & Analytics</h1>
          <p className="text-slate-500 mt-1">Platform revenue and commission breakdown</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-[5px] px-3 py-2">
            <Calendar size={16} className="text-slate-400" />
            <input type="date" className="outline-none text-sm" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
            <span className="text-slate-300">—</span>
            <input type="date" className="outline-none text-sm" value={dateTo} onChange={e => setDateTo(e.target.value)} />
          </div>
          {(dateFrom || dateTo) && (
            <button onClick={() => { setDateFrom(''); setDateTo(''); }} className="text-xs text-red-500 font-bold hover:underline">Clear</button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {[
          { label: 'Total Trips', value: filteredTrips.length, sub: `${completedTrips.length} completed`, icon: MapPin, color: 'bg-blue-600' },
          { label: 'Total Revenue', value: `LKR ${totalRevenue.toLocaleString()}`, sub: 'All completed trips', icon: DollarSign, color: 'bg-green-600' },
          { label: 'Admin Earnings', value: `LKR ${adminEarnings.toLocaleString()}`, sub: 'Commission + Tax + Fees', icon: TrendingUp, color: 'bg-purple-600' },
          { label: 'Avg Trip Value', value: `LKR ${completedTrips.length ? Math.round(totalRevenue / completedTrips.length).toLocaleString() : 0}`, sub: 'Per completed trip', icon: BarChart3, color: 'bg-orange-500' }
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-[5px] border border-slate-200 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className={`${stat.color} p-3 rounded-[5px] text-white shadow-lg`}>
                <stat.icon size={20} />
              </div>
            </div>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em]">{stat.label}</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{loading ? '...' : stat.value}</h3>
            <p className="text-xs text-slate-400 mt-1">{stat.sub}</p>
          </div>
        ))}
      </div>

      {/* Breakdown Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-[5px] border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100">
            <h2 className="font-bold text-slate-800">Commission Breakdown</h2>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex justify-between items-center py-3 border-b border-slate-50">
              <span className="text-sm text-slate-500">Total Commission Earned</span>
              <span className="font-bold text-blue-600">LKR {totalCommission.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-slate-50">
              <span className="text-sm text-slate-500">Total Tax Collected</span>
              <span className="font-bold text-amber-600">LKR {totalTax.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-slate-50">
              <span className="text-sm text-slate-500">App Service Fees</span>
              <span className="font-bold text-purple-600">LKR {totalAppFees.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center py-3 bg-slate-900 text-white -mx-6 px-6 rounded-[5px]">
              <span className="font-bold">Net Admin Revenue</span>
              <span className="font-bold text-lg">LKR {adminEarnings.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Recent Completed Trips */}
        <div className="bg-white rounded-[5px] border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100">
            <h2 className="font-bold text-slate-800">Recent Completed Trips</h2>
          </div>
          <div className="divide-y divide-slate-50 max-h-[400px] overflow-y-auto">
            {completedTrips.length === 0 ? (
              <div className="p-10 text-center text-slate-400 text-sm">No completed trips found</div>
            ) : (
              completedTrips.slice(0, 10).map((trip) => (
                <div key={trip.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{trip.customerName || 'Customer'}</p>
                    <p className="text-xs text-slate-400">{trip.createdAt?.split('T')[0] || 'N/A'}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-900 text-sm">LKR {trip.totalAmount || trip.fare || 0}</p>
                    <p className="text-[10px] text-green-600 font-bold">COMPLETED</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
