import React from 'react';
import { Map, Clock, Star, Activity } from 'lucide-react';

export default function TripsTab({ trips, loading }: any) {
  if (loading) {
    return <div className="p-12 text-center text-slate-500 flex flex-col items-center">
      <Activity className="animate-spin text-slate-300 mb-4" size={32} />
      Loading trips history...
    </div>;
  }

  if (!trips || trips.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-100 shadow-sm text-center min-h-[300px]">
        <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center mb-4">
          <Map size={32} className="text-slate-300" />
        </div>
        <h3 className="text-lg font-bold text-slate-800">No Trips Found</h3>
        <p className="text-slate-500 mt-2">This driver hasn't completed any trips yet.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-xs uppercase tracking-wider text-slate-500">
              <th className="p-4 font-bold">Trip ID</th>
              <th className="p-4 font-bold">Date & Time</th>
              <th className="p-4 font-bold">Status</th>
              <th className="p-4 font-bold">Customer</th>
              <th className="p-4 font-bold text-right">Fare (LKR)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {trips.map((trip: any) => (
              <tr key={trip.id} className="hover:bg-slate-50 transition-colors">
                <td className="p-4 text-sm font-bold text-slate-800 font-mono">#{trip.id.substring(0,8)}</td>
                <td className="p-4 text-sm text-slate-600">
                  {trip.createdAt?.toDate ? trip.createdAt.toDate().toLocaleString() : 'Recent'}
                </td>
                <td className="p-4">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                    trip.status === 'completed' ? 'bg-emerald-100 text-emerald-700' :
                    trip.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                    'bg-blue-100 text-blue-700'
                  }`}>
                    {trip.status}
                  </span>
                </td>
                <td className="p-4 text-sm text-slate-700 font-medium">
                  {trip.customerDetails?.name || trip.customerName || 'Unknown Customer'}
                </td>
                <td className="p-4 text-sm font-bold text-emerald-600 text-right">
                  {trip.fare ? parseFloat(trip.fare).toFixed(2) : '0.00'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
