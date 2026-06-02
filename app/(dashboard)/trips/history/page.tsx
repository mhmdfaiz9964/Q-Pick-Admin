"use client";

import React, { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { collection, query, getDocs, limit, orderBy, startAfter, getCountFromServer, where } from 'firebase/firestore';
import { Eye, Navigation, CheckCircle2, FileText, Calendar, User, Car } from 'lucide-react';
import Link from 'next/link';
import DataTable from '@/components/DataTable';

export default function TripsHistoryList() {
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [totalItems, setTotalItems] = useState(0);
  const [lastVisibleDocs, setLastVisibleDocs] = useState<any[]>([]); 
  
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});

  const filtersConfig = [
    {
      key: 'status',
      label: 'Status',
      options: [
        { label: 'Completed', value: 'completed' },
        { label: 'Cancelled', value: 'cancelled' },
        { label: 'Started', value: 'started' },
        { label: 'Accepted', value: 'accepted' },
        { label: 'Searching', value: 'searching' }
      ]
    }
  ];

  const fetchTrips = async (currentPage: number, currentSearch: string, currentFilters: Record<string, string>) => {
    setLoading(true);
    try {
      let qBase = collection(db, 'trips');
      let constraints: any[] = [];

      if (currentFilters.status) {
        constraints.push(where('status', '==', currentFilters.status));
      }

      constraints.push(orderBy('createdAt', 'desc'));

      try {
        const countSnap = await getCountFromServer(query(qBase, ...constraints));
        setTotalItems(countSnap.data().count);
      } catch (e) {
        console.warn("Count query failed (needs index):", e);
      }

      let finalConstraints = [...constraints];
      
      if (currentPage > 1 && lastVisibleDocs[currentPage - 2]) {
        finalConstraints.push(startAfter(lastVisibleDocs[currentPage - 2]));
      }
      
      finalConstraints.push(limit(pageSize));

      const q = query(qBase, ...finalConstraints);
      const snapshot = await getDocs(q);
      
      const docsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() as any }));
      
      if (snapshot.docs.length > 0) {
        const newCursors = [...lastVisibleDocs];
        newCursors[currentPage - 1] = snapshot.docs[snapshot.docs.length - 1];
        setLastVisibleDocs(newCursors);
      }

      const filteredData = currentSearch 
        ? docsData.filter(d => 
            d.id.includes(currentSearch) ||
            d.customerName?.toLowerCase().includes(currentSearch.toLowerCase()) ||
            d.driverName?.toLowerCase().includes(currentSearch.toLowerCase()) ||
            d.pickupLocation?.address?.toLowerCase().includes(currentSearch.toLowerCase())
          )
        : docsData;

      setTrips(filteredData);
    } catch (error: any) {
      console.error("Failed to fetch trips:", error);
      alert("Failed to load trips. " + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips(page, searchTerm, activeFilters);
  }, [page, pageSize, activeFilters, searchTerm]);

  const handleSearch = (query: string) => {
    setSearchTerm(query);
    setPage(1);
    setLastVisibleDocs([]);
  };

  const handleFilterChange = (key: string, value: string) => {
    setActiveFilters(prev => ({ ...prev, [key]: value }));
    setPage(1);
    setLastVisibleDocs([]);
  };

  const columns = [
    {
      key: 'route',
      header: 'Route',
      render: (trip: any) => (
        <div className="flex flex-col gap-2 max-w-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <div className="w-2 h-2 rounded-[5px] bg-green-500 flex-shrink-0" />
            <span className="truncate">{trip.pickupLocation?.address || 'N/A'}</span>
          </div>
          <div className="w-0.5 h-3 bg-slate-200 ml-0.75" />
          <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <div className="w-2 h-2 rounded-[5px] bg-red-500 flex-shrink-0" />
            <span className="truncate">{trip.dropoffLocation?.address || 'N/A'}</span>
          </div>
        </div>
      )
    },
    {
      key: 'participants',
      header: 'Participants',
      render: (trip: any) => (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
            <User size={14} className="text-slate-300" />
            <span className="text-slate-400 uppercase mr-1">Customer:</span> {trip.customerName || 'N/A'}
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
            <Car size={14} className="text-slate-300" />
            <span className="text-slate-400 uppercase mr-1">Driver:</span> {trip.driverName || 'Searching...'}
          </div>
        </div>
      )
    },
    {
      key: 'fare',
      header: 'Fare & Time',
      render: (trip: any) => (
        <div className="space-y-1">
          <p className="text-lg font-bold text-slate-900">LKR {trip.totalAmount || 0}</p>
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
            <Calendar size={12} />
            {trip.createdAt?.toDate ? trip.createdAt.toDate().toLocaleDateString() : 'Today'}
          </div>
        </div>
      )
    },
    {
      key: 'status',
      header: 'Status',
      render: (trip: any) => (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[5px] text-[10px] font-bold uppercase tracking-wider ${
          trip.status === 'completed' ? 'bg-green-100 text-green-700' : 
          trip.status === 'cancelled' ? 'bg-red-100 text-red-700' : 
          trip.status === 'searching' ? 'bg-orange-100 text-orange-700' :
          'bg-blue-100 text-blue-700'
        }`}>
          {trip.status === 'completed' && <CheckCircle2 size={12} />}
          {trip.status}
        </span>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (trip: any) => (
        <div className="flex justify-center items-center gap-2">
          <Link href={`/trips/${trip.id}`} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="View Details">
            <Eye size={18} />
          </Link>
        </div>
      )
    }
  ];

  return (
    <div className="max-w-[1600px] mx-auto pb-12">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Trip History</h1>
          <p className="text-slate-500 text-sm">View and filter past trips.</p>
        </div>
      </div>

      <DataTable 
        columns={columns}
        data={trips}
        totalItems={totalItems}
        page={page}
        limit={pageSize}
        onPageChange={setPage}
        onLimitChange={(l) => { setPageSize(l); setPage(1); setLastVisibleDocs([]); }}
        onSearch={handleSearch}
        searchPlaceholder="Search by ID, customer, driver, or location..."
        filters={filtersConfig}
        activeFilters={activeFilters}
        onFilterChange={handleFilterChange}
        isLoading={loading}
        emptyStateTitle="No Trips Found"
        emptyStateDesc="There are no trips matching your search or filter criteria."
        onExport={() => alert("Exporting to CSV...")}
      />
    </div>
  );
}
