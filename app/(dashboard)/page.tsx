"use client";

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { Users, UserSquare2, Car, MapPin } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState({
    drivers: 0,
    customers: 0,
    onlineDrivers: 0,
    vehicles: 0,
    trips: 0
  });

  useEffect(() => {
    // In a real app, you would listen with onSnapshot for realtime updates, 
    // or use count() queries if Firestore billing is a concern.
    const fetchStats = async () => {
      try {
        const usersSnap = await getDocs(collection(db, "users"));
        let driversCount = 0;
        let customersCount = 0;
        
        usersSnap.forEach((doc) => {
          const data = doc.data();
          if (data.role === 'driver') driversCount++;
          if (data.role === 'customer') customersCount++;
        });

        // Placeholder for vehicles, trips, etc.
        setStats({
          drivers: driversCount,
          customers: customersCount,
          onlineDrivers: Math.floor(driversCount * 0.4), // mock
          vehicles: driversCount,
          trips: 156 // mock
        });
      } catch (e) {
        console.error("Error fetching stats:", e);
      }
    };
    fetchStats();
  }, []);

  const statCards = [
    { label: "Total Drivers", value: stats.drivers, icon: UserSquare2, color: "bg-blue-500/10 text-blue-600" },
    { label: "Total Customers", value: stats.customers, icon: Users, color: "bg-green-500/10 text-green-600" },
    { label: "Online Drivers", value: stats.onlineDrivers, icon: UserSquare2, color: "bg-emerald-500/10 text-emerald-600" },
    { label: "Active Vehicles", value: stats.vehicles, icon: Car, color: "bg-orange-500/10 text-orange-600" },
    { label: "Recent Trips", value: stats.trips, icon: MapPin, color: "bg-purple-500/10 text-purple-600" },
  ];

  return (
    <div className="p-10 space-y-8">
      <div>
        <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">Admin Dashboard</h1>
        <p className="text-slate-500 mt-2 text-lg">System analytics and real-time operations.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {statCards.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-[5px] shadow-sm border border-slate-100 flex items-center justify-between hover:shadow-md transition-shadow">
            <div>
              <p className="text-slate-500 text-sm font-medium mb-1">{stat.label}</p>
              <h3 className="text-3xl font-bold text-slate-800">{stat.value}</h3>
            </div>
            <div className={`p-4 rounded-[5px] ${stat.color}`}>
              <stat.icon size={28} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-10">
        <div className="bg-white p-8 rounded-[5px] shadow-sm border border-slate-100">
          <h2 className="text-xl font-bold text-slate-800 mb-6">Recent Registrations</h2>
          <div className="flex items-center justify-center h-48 bg-slate-50 rounded-[5px] border border-dashed border-slate-200">
             <p className="text-slate-400">List of recent verifications...</p>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[5px] shadow-sm border border-slate-100">
          <h2 className="text-xl font-bold text-slate-800 mb-6">Trip Activity (7 Days)</h2>
          <div className="flex items-center justify-center h-48 bg-slate-50 rounded-[5px] border border-dashed border-slate-200">
             <p className="text-slate-400">Chart visualization goes here</p>
          </div>
        </div>
      </div>
    </div>
  );
}
