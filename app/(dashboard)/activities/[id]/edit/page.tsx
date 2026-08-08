"use client";

import React, { useEffect, useState, use } from 'react';
import { db } from '@/lib/firebaseConfig';
import { doc, getDoc } from 'firebase/firestore';
import ActivityForm from '@/components/activities/ActivityForm';

export default function EditActivityPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const activityId = resolvedParams.id;

  const [activityData, setActivityData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivity = async () => {
      try {
        const snap = await getDoc(doc(db, 'activities', activityId));
        if (snap.exists()) {
          setActivityData({ id: snap.id, ...snap.data() });
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchActivity();
  }, [activityId]);

  if (loading) {
    return <div className="p-8 text-center text-slate-500 font-bold">Loading activity data...</div>;
  }

  if (!activityData) {
    return <div className="p-8 text-center text-red-500 font-bold">Activity not found.</div>;
  }

  return <ActivityForm initialData={activityData} activityIdParam={activityId} />;
}
