"use client";

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { collection, query, getDocs, orderBy, limit } from 'firebase/firestore';
import { MapPin, Navigation, Calendar, User, Clock, CheckCircle2, TrendingUp } from 'lucide-react';

interface Trip {
  id: string;
  customerName: string;
  driverName?: string;
  pickupLocation: { address: string };
  dropoffLocation: { address: string };
  fare: number;
  status: string;
  createdAt: any;
}

export default function TripsPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, "trips"), orderBy("createdAt", "desc"), limit(50));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Trip[];
      setTrips(data);
    } catch (error) {
      console.error("Error fetching trips:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Trip Management</h1>
          <p className="text-slate-500 mt-1">Real-time monitoring of all active and completed journeys</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-blue-50 px-6 py-3 rounded-[5px] flex items-center gap-3">
             <TrendingUp className="text-blue-600" size={20} />
             <div>
               <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest leading-none">Total Revenue</p>
               <p className="text-lg font-bold text-blue-700 leading-none mt-1">LKR 45,280</p>
             </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[5px] border border-slate-200 shadow-xl shadow-slate-200/40 overflow-hidden">
        {loading ? (
          <div className="p-20 text-center text-slate-500">Loading trip logs...</div>
        ) : trips.length === 0 ? (
          <div className="p-20 text-center">
            <div className="bg-slate-100 w-16 h-16 rounded-[5px] flex items-center justify-center text-slate-400 mx-auto mb-4">
              <Navigation size={32} />
            </div>
            <p className="text-slate-500 font-medium">No trips recorded yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="p-6 font-bold text-slate-400 text-xs uppercase tracking-widest">Route</th>
                  <th className="p-6 font-bold text-slate-400 text-xs uppercase tracking-widest">Participants</th>
                  <th className="p-6 font-bold text-slate-400 text-xs uppercase tracking-widest">Fare & Time</th>
                  <th className="p-6 font-bold text-slate-400 text-xs uppercase tracking-widest">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {trips.map((trip) => (
                  <tr key={trip.id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="p-6 max-w-xs">
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
                          <div className="w-2 h-2 rounded-[5px] bg-green-500" />
                          <span className="truncate">{trip.pickupLocation?.address}</span>
                        </div>
                        <div className="w-0.5 h-3 bg-slate-200 ml-0.75" />
                        <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
                          <div className="w-2 h-2 rounded-[5px] bg-red-500" />
                          <span className="truncate">{trip.dropoffLocation?.address}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-6">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                          <User size={14} className="text-slate-300" />
                          <span className="text-slate-400 uppercase mr-1">Customer:</span> {trip.customerName}
                        </div>
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                          <User size={14} className="text-slate-300" />
                          <span className="text-slate-400 uppercase mr-1">Driver:</span> {trip.driverName || 'Searching...'}
                        </div>
                      </div>
                    </td>
                    <td className="p-6">
                      <div className="space-y-1">
                        <p className="text-lg font-bold text-slate-900">LKR {trip.fare}</p>
                        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                          <Calendar size={12} />
                          {trip.createdAt?.toDate ? trip.createdAt.toDate().toLocaleDateString() : 'Today'}
                        </div>
                      </div>
                    </td>
                    <td className="p-6">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[5px] text-[10px] font-bold uppercase tracking-wider ${
                        trip.status === 'completed' ? 'bg-green-100 text-green-700' : 
                        trip.status === 'cancelled' ? 'bg-red-100 text-red-700' : 
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {trip.status === 'completed' && <CheckCircle2 size={12} />}
                        {trip.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
