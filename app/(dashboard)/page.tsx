"use client";

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { collection, query, onSnapshot, limit, orderBy } from 'firebase/firestore';
import { 
  Users, 
  Car, 
  MapPin, 
  TrendingUp, 
  DollarSign, 
  Clock, 
  AlertCircle 
} from 'lucide-react';

export default function Dashboard() {
  const [counts, setCounts] = useState({
    drivers: 0,
    customers: 0,
    trips: 0,
    revenue: 0
  });
  const [recentTrips, setRecentTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Real-time Drivers Count
    const unsubDrivers = onSnapshot(query(collection(db, "users")), (snapshot) => {
      const drivers = snapshot.docs.filter(doc => doc.data().role === 'driver').length;
      const customers = snapshot.docs.filter(doc => doc.data().role === 'customer').length;
      setCounts(prev => ({ ...prev, drivers, customers }));
    });

    // 2. Real-time Trips count and revenue
    const unsubTrips = onSnapshot(collection(db, "trips"), (snapshot) => {
      const trips = snapshot.docs.length;
      const revenue = snapshot.docs.reduce((acc, doc) => acc + (Number(doc.data().fare) || 0), 0);
      setCounts(prev => ({ ...prev, trips, revenue }));
      
      // Get recent trips
      const sorted = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .sort((a: any, b: any) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
        .slice(0, 5);
      setRecentTrips(sorted);
      setLoading(false);
    });

    return () => {
      unsubDrivers();
      unsubTrips();
    };
  }, []);

  return (
    <div className="p-8">
      <div className="mb-10 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Executive Overview</h1>
          <p className="text-slate-500 mt-1">Real-time platform activity from Firebase</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-600 rounded-[5px] border border-green-100">
           <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping" />
           <span className="text-[10px] font-bold uppercase tracking-widest">Live Sync</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {[
          { label: 'Active Drivers', value: counts.drivers, icon: Car, color: 'bg-blue-600' },
          { label: 'Total Customers', value: counts.customers, icon: Users, color: 'bg-purple-600' },
          { label: 'Total Trips', value: counts.trips, icon: MapPin, color: 'bg-orange-500' },
          { label: 'Total Revenue', value: `LKR ${counts.revenue.toLocaleString()}`, icon: DollarSign, color: 'bg-green-600' }
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-[5px] border border-slate-200 shadow-sm transition-all hover:border-blue-200">
            <div className="flex justify-between items-start mb-4">
              <div className={`${stat.color} p-3 rounded-[5px] text-white shadow-lg`}>
                <stat.icon size={20} />
              </div>
            </div>
            <div>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em]">{stat.label}</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">{loading ? '...' : stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-[5px] border border-slate-200 shadow-sm">
          <div className="p-6 border-b border-slate-100">
            <h2 className="font-bold text-slate-800 flex items-center gap-2">
               <Clock size={18} className="text-blue-600" /> Recent Trip Activity
            </h2>
          </div>
          <div className="divide-y divide-slate-50">
            {recentTrips.length === 0 ? (
              <div className="p-20 text-center text-slate-400 text-sm italic">Waiting for new trips...</div>
            ) : (
              recentTrips.map((trip) => (
                <div key={trip.id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-[5px] flex items-center justify-center">
                      <MapPin size={18} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{trip.customerName || 'Anonymous'}</p>
                      <p className="text-xs text-slate-500 truncate max-w-[200px]">{trip.pickupLocation?.address || 'Trip in progress'}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-900 text-sm">LKR {trip.fare || 0}</p>
                    <span className={`text-[10px] font-bold uppercase ${trip.status === 'completed' ? 'text-green-600' : 'text-blue-600'}`}>
                      {trip.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-[5px] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50">
            <h2 className="font-bold text-slate-800 flex items-center gap-2">
               <AlertCircle size={18} className="text-orange-500" /> Platform Insights
            </h2>
          </div>
          <div className="p-6 flex-1">
             <div className="space-y-6">
                <div className="p-4 bg-blue-50 border border-blue-100 rounded-[5px]">
                   <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mb-1">Live Status</p>
                   <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-blue-900">Cloud Sync</span>
                      <span className="text-xs font-bold text-blue-600">ACTIVE</span>
                   </div>
                </div>

                <div>
                   <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Service Connectivity</h3>
                   <div className="space-y-3">
                      <div className="flex justify-between items-center text-xs">
                         <span className="text-slate-500">Firestore Read</span>
                         <span className="text-green-600 font-bold">STABLE</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                         <span className="text-slate-500">Authentication</span>
                         <span className="text-green-600 font-bold">READY</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                         <span className="text-slate-500">Storage API</span>
                         <span className="text-green-600 font-bold">READY</span>
                      </div>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
