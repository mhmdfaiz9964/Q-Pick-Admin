"use client";

import React, { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { Eye, Phone, MessageSquare, Calendar, User, CalendarCheck } from 'lucide-react';
import Link from 'next/link';
import DataTable from '@/components/DataTable';

export default function ActivityBookingsList() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});

  const filtersConfig = [
    {
      key: 'status',
      label: 'Booking Status',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Confirmed', value: 'confirmed' },
        { label: 'Ongoing', value: 'ongoing' },
        { label: 'Completed', value: 'completed' },
        { label: 'Cancelled', value: 'cancelled' },
        { label: 'Rejected', value: 'rejected' },
      ]
    }
  ];

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, 'bookings'),
        where('bookingType', '==', 'activity'),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      const docsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setBookings(docsData);
    } catch (error: any) {
      console.error("Failed to fetch activity bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const filteredData = bookings.filter(b => {
    const matchesSearch = !searchTerm || 
      b.bookingNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.mobile?.includes(searchTerm) ||
      b.packageTitle?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !activeFilters.status || b.status === activeFilters.status;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    const s = (status || 'pending').toLowerCase();
    let bg = 'bg-amber-50 text-amber-600 border-amber-200';
    if (s === 'confirmed') bg = 'bg-blue-50 text-blue-600 border-blue-200';
    if (s === 'ongoing') bg = 'bg-indigo-50 text-indigo-600 border-indigo-200';
    if (s === 'completed') bg = 'bg-emerald-50 text-emerald-600 border-emerald-200';
    if (s === 'cancelled' || s === 'rejected') bg = 'bg-red-50 text-red-600 border-red-200';

    return (
      <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase border ${bg}`}>
        {s}
      </span>
    );
  };

  const columns = [
    {
      key: 'bookingNo',
      header: 'Booking ID',
      render: (b: any) => (
        <div>
          <span className="font-mono font-black text-blue-600 text-sm">{b.bookingNo || b.id}</span>
          <p className="text-[11px] text-slate-400">{b.createdAt?.seconds ? new Date(b.createdAt.seconds * 1000).toLocaleDateString() : 'N/A'}</p>
        </div>
      )
    },
    {
      key: 'customer',
      header: 'Customer Info',
      render: (b: any) => (
        <div>
          <p className="font-bold text-slate-800 flex items-center gap-1.5">
            <User size={14} className="text-slate-400" /> {b.customerName || 'Customer'}
          </p>
          <p className="text-xs text-slate-500 font-mono">{b.mobile || 'N/A'}</p>
        </div>
      )
    },
    {
      key: 'package',
      header: 'Activity Excursion',
      render: (b: any) => (
        <span className="font-bold text-slate-800 line-clamp-1">{b.packageTitle || b.title || 'Activity'}</span>
      )
    },
    {
      key: 'travelDate',
      header: 'Activity Date',
      render: (b: any) => (
        <span className="text-xs font-semibold text-slate-700 flex items-center gap-1">
          <Calendar size={14} className="text-amber-500" /> {b.travelDate || 'TBD'}
        </span>
      )
    },
    {
      key: 'people',
      header: 'Guests',
      render: (b: any) => (
        <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
          {b.adults || 1} Adults, {b.children || 0} Children
        </span>
      )
    },
    {
      key: 'status',
      header: 'Status',
      render: (b: any) => getStatusBadge(b.status)
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (b: any) => (
        <div className="flex justify-center items-center gap-2">
          {b.mobile ? (
            <>
              <a href={`tel:${b.mobile}`} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" title="Call Customer">
                <Phone size={16} />
              </a>
              <a href={`https://wa.me/${b.mobile.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors" title="WhatsApp Customer">
                <MessageSquare size={16} />
              </a>
            </>
          ) : null}
          <Link href={`/tours/bookings/${b.id}`} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="View Details">
            <Eye size={16} />
          </Link>
        </div>
      )
    }
  ];

  return (
    <div className="max-w-[1600px] mx-auto pb-12">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2">
            <CalendarCheck className="text-blue-600" /> Activity Booking Requests
          </h1>
          <p className="text-slate-500 text-sm">Monitor and manage customer activity bookings.</p>
        </div>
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
        searchPlaceholder="Search by customer name, mobile, booking ID..."
        filters={filtersConfig}
        activeFilters={activeFilters}
        onFilterChange={(k, v) => setActiveFilters(prev => ({ ...prev, [k]: v }))}
        isLoading={loading}
        emptyStateTitle="No Activity Bookings Found"
        emptyStateDesc="Customer booking requests for activities will appear here."
      />
    </div>
  );
}
