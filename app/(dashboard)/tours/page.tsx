"use client";

import React, { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { collection, query, getDocs, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { Plus, Eye, Edit, Trash2, MapPin, Clock, Users, Star, Compass } from 'lucide-react';
import Link from 'next/link';
import DataTable from '@/components/DataTable';

export default function ToursList() {
  const [tours, setTours] = useState<any[]>([]);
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

  const fetchTours = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'tours'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const docsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setTours(docsData);
    } catch (error: any) {
      console.error("Failed to fetch tours:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTours();
  }, []);

  const handleDelete = async (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete tour "${title}"?`)) {
      try {
        await deleteDoc(doc(db, 'tours', id));
        setTours(prev => prev.filter(t => t.id !== id));
      } catch (e: any) {
        alert("Failed to delete tour: " + e.message);
      }
    }
  };

  const filteredData = tours.filter(tour => {
    const matchesSearch = !searchTerm || 
      tour.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tour.tourId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tour.city?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !activeFilters.status || tour.status === activeFilters.status;
    return matchesSearch && matchesStatus;
  });

  const columns = [
    {
      key: 'tour',
      header: 'Tour Details',
      render: (tour: any) => (
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden flex-shrink-0">
            <img 
              src={tour.coverImage || tour.image || 'https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?q=80&w=300&auto=format&fit=crop'} 
              alt={tour.title}
              className="w-full h-full object-cover" 
            />
          </div>
          <div>
            <p className="font-bold text-slate-800 line-clamp-1">{tour.title || 'Untitled Tour'}</p>
            <p className="text-xs text-blue-600 font-mono font-bold">{tour.tourId || tour.id}</p>
          </div>
        </div>
      )
    },
    {
      key: 'destination',
      header: 'Destination',
      render: (tour: any) => (
        <div className="flex items-center gap-1.5 text-slate-700 font-medium">
          <MapPin size={14} className="text-red-500 flex-shrink-0" />
          <span className="line-clamp-1">{tour.location || tour.city || tour.country || 'Sri Lanka'}</span>
        </div>
      )
    },
    {
      key: 'duration',
      header: 'Duration',
      render: (tour: any) => (
        <div className="flex items-center gap-1 text-slate-600 text-xs font-semibold">
          <Clock size={14} className="text-blue-500" />
          <span>{tour.days || 1} Days / {tour.nights || 0} Nights</span>
        </div>
      )
    },
    {
      key: 'pricing',
      header: 'Adult Price',
      render: (tour: any) => (
        <div>
          <p className="font-black text-emerald-600">LKR {Number(tour.adultPrice || tour.price || 0).toLocaleString()}</p>
          {tour.childPrice ? <p className="text-[11px] text-slate-400">Child: LKR {Number(tour.childPrice).toLocaleString()}</p> : null}
        </div>
      )
    },
    {
      key: 'status',
      header: 'Status',
      render: (tour: any) => {
        const s = tour.status || 'Active';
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
      render: (tour: any) => (
        <span className="font-bold text-slate-700 px-3 py-1 bg-slate-100 rounded-lg text-xs">
          {tour.totalBookings || 0} Bookings
        </span>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (tour: any) => (
        <div className="flex justify-center items-center gap-2">
          <Link href={`/tours/${tour.id}/edit`} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit Tour">
            <Edit size={16} />
          </Link>
          <button onClick={() => handleDelete(tour.id, tour.title)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Delete Tour">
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
            <Compass className="text-blue-600" /> Tours Management
          </h1>
          <p className="text-slate-500 text-sm">Create and manage Sri Lanka tour packages for passengers.</p>
        </div>
        <Link href="/tours/create" className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-black hover:bg-blue-700 shadow-md transition-all">
          <Plus size={18} /> Create New Tour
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
        searchPlaceholder="Search tours by title, ID, or location..."
        filters={filtersConfig}
        activeFilters={activeFilters}
        onFilterChange={(k, v) => setActiveFilters(prev => ({ ...prev, [k]: v }))}
        isLoading={loading}
        emptyStateTitle="No Tours Found"
        emptyStateDesc="Create your first Sri Lanka tour package to start accepting customer bookings."
      />
    </div>
  );
}
