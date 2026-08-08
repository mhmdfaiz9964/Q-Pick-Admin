"use client";

import React, { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { collection, query, getDocs, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { Plus, Edit, Trash2, MapPin, Calendar, Activity as ActivityIcon } from 'lucide-react';
import Link from 'next/link';
import DataTable from '@/components/DataTable';

export default function ActivitiesList() {
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});

  const filtersConfig = [
    {
      key: 'status',
      label: 'Status',
      options: [
        { label: 'Active', value: 'Active' },
        { label: 'Draft', value: 'Draft' },
        { label: 'Hidden', value: 'Hidden' }
      ]
    }
  ];

  const fetchActivities = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'activities'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const docsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setActivities(docsData);
    } catch (error: any) {
      console.error("Failed to fetch activities:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  const handleDelete = async (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete activity "${title}"?`)) {
      try {
        await deleteDoc(doc(db, 'activities', id));
        setActivities(prev => prev.filter(a => a.id !== id));
      } catch (e: any) {
        alert("Failed to delete activity: " + e.message);
      }
    }
  };

  const filteredData = activities.filter(act => {
    const matchesSearch = !searchTerm || 
      act.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      act.activityId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      act.city?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !activeFilters.status || act.status === activeFilters.status;
    return matchesSearch && matchesStatus;
  });

  const columns = [
    {
      key: 'activity',
      header: 'Activity Details',
      render: (act: any) => (
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden flex-shrink-0">
            <img 
              src={act.coverImage || act.cover_image || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=300&auto=format&fit=crop'} 
              alt={act.title}
              className="w-full h-full object-cover" 
            />
          </div>
          <div>
            <p className="font-bold text-slate-800 line-clamp-1">{act.title || 'Untitled Activity'}</p>
            <p className="text-xs text-blue-600 font-mono font-bold">{act.activityId || act.id}</p>
          </div>
        </div>
      )
    },
    {
      key: 'location',
      header: 'Location',
      render: (act: any) => (
        <div className="flex items-center gap-1.5 text-slate-700 font-medium">
          <MapPin size={14} className="text-red-500 flex-shrink-0" />
          <span className="line-clamp-1">{act.location || act.city || 'Sri Lanka'}</span>
        </div>
      )
    },
    {
      key: 'availability',
      header: 'Available Dates',
      render: (act: any) => (
        <div className="flex items-center gap-1 text-slate-600 text-xs font-semibold">
          <Calendar size={14} className="text-amber-500" />
          <span>{act.availableFrom || 'Always'} to {act.availableUntil || 'Onwards'}</span>
        </div>
      )
    },
    {
      key: 'pricing',
      header: 'Adult Price',
      render: (act: any) => (
        <div>
          <p className="font-black text-emerald-600">LKR {Number(act.adultPrice || act.price || 0).toLocaleString()}</p>
          {act.childPrice ? <p className="text-[11px] text-slate-400">Child: LKR {Number(act.childPrice).toLocaleString()}</p> : null}
        </div>
      )
    },
    {
      key: 'status',
      header: 'Status',
      render: (act: any) => {
        const s = act.status || 'Active';
        const color = s === 'Active' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' :
                      s === 'Draft' ? 'bg-amber-50 text-amber-600 border-amber-200' : 'bg-slate-100 text-slate-500 border-slate-200';
        return (
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border ${color}`}>
            {s}
          </span>
        );
      }
    },
    {
      key: 'bookings',
      header: 'Total Bookings',
      render: (act: any) => (
        <span className="font-bold text-slate-700 px-3 py-1 bg-slate-100 rounded-lg text-xs">
          {act.totalBookings || 0} Bookings
        </span>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (act: any) => (
        <div className="flex justify-center items-center gap-2">
          <Link href={`/activities/${act.id}/edit`} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit Activity">
            <Edit size={16} />
          </Link>
          <button onClick={() => handleDelete(act.id, act.title)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Delete Activity">
            <Trash2 size={16} />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="max-w-[1600px] mx-auto pb-12">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2">
            <ActivityIcon className="text-blue-600" /> Activities Management
          </h1>
          <p className="text-slate-500 text-sm">Create and manage exciting Sri Lankan outdoor activities & excursions.</p>
        </div>
        <Link href="/activities/create" className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-black hover:bg-blue-700 shadow-md transition-all">
          <Plus size={18} /> Create New Activity
        </Link>
      </div>

      <DataTable 
        columns={columns}
        data={filteredData}
        totalItems={filteredData.length}
        page={page}
        limit={pageSize}
        onPageChange={setPage}
        onLimitChange={setPageSize}
        onSearch={setSearchTerm}
        searchPlaceholder="Search activities by title, ID, or location..."
        filters={filtersConfig}
        activeFilters={activeFilters}
        onFilterChange={(k, v) => setActiveFilters(prev => ({ ...prev, [k]: v }))}
        isLoading={loading}
        emptyStateTitle="No Activities Found"
        emptyStateDesc="Create your first activity excursion to start accepting customer bookings."
      />
    </div>
  );
}
