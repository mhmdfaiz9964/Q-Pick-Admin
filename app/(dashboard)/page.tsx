"use client";

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { collection, query, onSnapshot, orderBy, limit } from 'firebase/firestore';
import KPICards from '@/components/dashboard/KPICards';
import DashboardCharts from '@/components/dashboard/DashboardCharts';
import LiveMapOverview from '@/components/dashboard/LiveMapOverview';
import RecentTripsTable from '@/components/dashboard/RecentTripsTable';

import FloatingQuickActionBar from '@/components/dashboard/FloatingQuickActionBar';
import DriverStatusOverview from '@/components/dashboard/DriverStatusOverview';
import EarningsOverview from '@/components/dashboard/EarningsOverview';

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [recentTrips, setRecentTrips] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  
  const [stats, setStats] = useState({
    onlineDrivers: 0,
    availableDrivers: 0,
    totalDrivers: 0,
    activeTrips: 0,
    searchingTrips: 0,
    completedToday: 0,
    cancelledToday: 0,
    revenueToday: 0,
    commissionToday: 0,
    totalCustomers: 0,
    newRegistrations: 0,
    pendingApprovals: 0,
    averageRating: 4.6
  });

  useEffect(() => {
    // 1. Listen to Users (Drivers & Customers)
    const unsubUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
      const allUsers = snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as any) }));
      
      const allDrivers = allUsers.filter((u: any) => u.role === 'driver');
      const allCustomers = allUsers.filter((u: any) => u.role === 'customer');
      
      setDrivers(allDrivers);
      setCustomers(allCustomers);

      setStats(prev => ({
        ...prev,
        totalDrivers: allDrivers.length,
        totalCustomers: allCustomers.length,
        onlineDrivers: allDrivers.filter(d => d.isOnline).length,
        availableDrivers: allDrivers.filter(d => d.isOnline && d.isAvailable).length,
        pendingApprovals: allDrivers.filter(d => d.status === 'pending').length,
        newRegistrations: allUsers.filter(u => {
          if (!u.createdAt) return false;
          const createdDate = new Date(u.createdAt.seconds * 1000);
          const today = new Date();
          return createdDate.toDateString() === today.toDateString();
        }).length
      }));
    });

    // 2. Listen to Trips
    const qTrips = query(collection(db, 'trips'), orderBy('createdAt', 'desc'), limit(50));
    const unsubTrips = onSnapshot(qTrips, (snapshot) => {
      const tripsData = snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as any) }));
      setRecentTrips(tripsData.slice(0, 5));

      let active = 0;
      let searching = 0;
      let completed = 0;
      let cancelled = 0;
      let revenue = 0;
      let commission = 0;

      const today = new Date().toDateString();

      tripsData.forEach((t: any) => {
        if (t.status === 'searching') searching++;
        if (t.status === 'accepted' || t.status === 'arrived' || t.status === 'started') active++;
        
        if (t.createdAt) {
          const tripDate = new Date(t.createdAt.seconds * 1000).toDateString();
          if (tripDate === today) {
            if (t.status === 'completed') {
              completed++;
              revenue += Number(t.totalAmount || 0);
              commission += Number(t.commissionAmount || 0);
            }
            if (t.status === 'cancelled') cancelled++;
          }
        }
      });

      setStats(prev => ({
        ...prev,
        activeTrips: active,
        searchingTrips: searching,
        completedToday: completed,
        cancelledToday: cancelled,
        revenueToday: revenue,
        commissionToday: commission
      }));
      
      setLoading(false);
    });

    return () => {
      unsubUsers();
      unsubTrips();
    };
  }, []);

  return (
    <div className="max-w-[1600px] mx-auto pb-20 md:pb-0 relative">
      <KPICards data={stats} loading={loading} />
      
      <div className="flex flex-col gap-6 mb-6">
        {/* Full-width Live Map */}
        <LiveMapOverview drivers={drivers} customers={customers} />
        
        {/* Full-width Driver Status Overview */}
        <DriverStatusOverview data={stats} loading={loading} />

        {/* Full-width Earnings Overview */}
        <EarningsOverview data={stats} loading={loading} />
      </div>
      
      <RecentTripsTable trips={recentTrips} loading={loading} />

      <FloatingQuickActionBar />
    </div>
  );
}
