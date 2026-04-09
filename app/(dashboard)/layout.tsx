"use client";

import React, { useEffect, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebaseConfig';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for demo mode first
    const isDemo = sessionStorage.getItem('qpick_demo_mode') === 'true';
    
    const unsub = onAuthStateChanged(auth, (user) => {
      if (!user && !isDemo) {
        router.push('/login');
      } else {
        setLoading(false);
      }
    });

    return () => unsub();
  }, [router]);

  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-[#0a0f18] text-white">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-slate-400 font-bold tracking-widest text-xs uppercase animate-pulse">Initializing Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#f8fafc] overflow-hidden">
      <Sidebar />
      <div className="flex-1 ml-64 overflow-y-auto w-full">
        <main className="min-h-full">
          {children}
        </main>
      </div>
    </div>
  );
}
