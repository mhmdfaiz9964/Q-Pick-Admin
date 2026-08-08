"use client";

import React, { useEffect, useState, use } from 'react';
import { db } from '@/lib/firebaseConfig';
import { doc, getDoc } from 'firebase/firestore';
import TourForm from '@/components/tours/TourForm';

export default function EditTourPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const tourId = resolvedParams.id;

  const [tourData, setTourData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTour = async () => {
      try {
        const snap = await getDoc(doc(db, 'tours', tourId));
        if (snap.exists()) {
          setTourData({ id: snap.id, ...snap.data() });
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchTour();
  }, [tourId]);

  if (loading) {
    return <div className="p-8 text-center text-slate-500 font-bold">Loading tour data...</div>;
  }

  if (!tourData) {
    return <div className="p-8 text-center text-red-500 font-bold">Tour not found.</div>;
  }

  return <TourForm initialData={tourData} tourIdParam={tourId} />;
}
