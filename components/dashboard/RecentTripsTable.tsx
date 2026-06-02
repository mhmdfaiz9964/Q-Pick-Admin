import React from 'react';
import { Eye, MapPin } from 'lucide-react';

export default function RecentTripsTable({ trips, loading }: { trips: any[], loading: boolean }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-6">
      <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white">
        <h2 className="font-bold text-slate-800">Recent Trips</h2>
        <button className="text-xs text-blue-600 font-medium border border-blue-200 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors">
          View All
        </button>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-500 font-bold">
              <th className="py-3 px-6">Trip ID</th>
              <th className="py-3 px-6">Customer</th>
              <th className="py-3 px-6">Driver</th>
              <th className="py-3 px-6">Vehicle</th>
              <th className="py-3 px-6">Distance</th>
              <th className="py-3 px-6">Amount</th>
              <th className="py-3 px-6">Payment</th>
              <th className="py-3 px-6">Status</th>
              <th className="py-3 px-6">Time</th>
              <th className="py-3 px-6 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {loading ? (
              <tr>
                <td colSpan={10} className="py-12 text-center text-slate-400">Loading trips...</td>
              </tr>
            ) : trips.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-12 text-center text-slate-400">No recent trips found.</td>
              </tr>
            ) : (
              trips.map((trip) => (
                <tr key={trip.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-6">
                    <span className="font-mono text-blue-600 font-medium">{trip.id.substring(0, 9).toUpperCase()}</span>
                  </td>
                  <td className="py-4 px-6 font-medium text-slate-800">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-slate-200 overflow-hidden">
                        <img src={`https://ui-avatars.com/api/?name=${trip.customerName || 'C'}&background=random`} alt="Avatar" />
                      </div>
                      {trip.customerName || 'Anonymous'}
                    </div>
                  </td>
                  <td className="py-4 px-6 font-medium text-slate-800">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-slate-200 overflow-hidden">
                        <img src={`https://ui-avatars.com/api/?name=${trip.driverName || 'D'}&background=random`} alt="Avatar" />
                      </div>
                      {trip.driverName || 'Pending'}
                    </div>
                  </td>
                  <td className="py-4 px-6 text-slate-600 flex items-center gap-2">
                    <MapPin size={14} className="text-slate-400" />
                    {trip.vehicleType || 'Tuk Tuk'}
                  </td>
                  <td className="py-4 px-6 text-slate-600">{trip.distance || '0'} km</td>
                  <td className="py-4 px-6 font-medium text-slate-800">Rs. {trip.totalAmount || 0}</td>
                  <td className="py-4 px-6">
                    <span className="px-2 py-1 rounded bg-blue-50 text-blue-600 text-[10px] font-bold uppercase tracking-wide">
                      {trip.paymentMethod || 'Cash'}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                      trip.status === 'completed' ? 'bg-emerald-50 text-emerald-600' :
                      trip.status === 'cancelled' ? 'bg-red-50 text-red-600' :
                      trip.status === 'searching' ? 'bg-orange-50 text-orange-600' :
                      'bg-blue-50 text-blue-600'
                    }`}>
                      {trip.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-slate-500 text-xs">
                    {trip.createdAt?.seconds 
                      ? new Date(trip.createdAt.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
                      : 'Just now'}
                  </td>
                  <td className="py-4 px-6 text-center">
                    <button className="text-slate-400 hover:text-blue-600 transition-colors p-1 rounded hover:bg-blue-50">
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="p-4 border-t border-slate-100 bg-slate-50 text-xs text-slate-500 flex justify-between items-center">
        <span>Showing {Math.min(trips.length, 5)} of {trips.length} trips</span>
        <div className="flex gap-1">
          <button className="w-6 h-6 rounded bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-slate-50">&lt;</button>
          <button className="w-6 h-6 rounded bg-blue-600 text-white flex items-center justify-center font-bold">1</button>
          <button className="w-6 h-6 rounded bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50">2</button>
          <button className="w-6 h-6 rounded bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50">3</button>
          <button className="w-6 h-6 rounded bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-slate-50">&gt;</button>
        </div>
      </div>
    </div>
  );
}
