"use client";

import React, { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { collection, query, where, getDocs, limit, orderBy, startAfter, getCountFromServer } from 'firebase/firestore';
import { Eye, Edit, Navigation, Plus, Key } from 'lucide-react';
import Link from 'next/link';
import DataTable from '@/components/DataTable';
import PasswordResetModal from '@/components/modals/PasswordResetModal';

export default function CustomersList() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [totalItems, setTotalItems] = useState(0);
  const [lastVisibleDocs, setLastVisibleDocs] = useState<any[]>([]); 
  const [resetUser, setResetUser] = useState<any>(null); // For PasswordResetModal
  
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});

  const filtersConfig = [
    {
      key: 'status',
      label: 'Status',
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Suspended', value: 'suspended' }
      ]
    }
  ];

  const fetchCustomers = async (currentPage: number, currentSearch: string, currentFilters: Record<string, string>) => {
    setLoading(true);
    try {
      let qBase = collection(db, 'users');
      let constraints: any[] = [where('role', '==', 'customer')];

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
            d.fullName?.toLowerCase().includes(currentSearch.toLowerCase()) ||
            d.phone?.includes(currentSearch) ||
            d.id.includes(currentSearch)
          )
        : docsData;

      setCustomers(filteredData);
    } catch (error: any) {
      console.error("Failed to fetch customers:", error);
      alert("Failed to load customers. " + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers(page, searchTerm, activeFilters);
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
      key: 'customer',
      header: 'Customer',
      render: (customer: any) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden flex-shrink-0 border border-slate-200">
            <img src={customer.profileImage || `https://ui-avatars.com/api/?name=${customer.fullName || 'User'}&background=e2e8f0`} alt="Avatar" className="w-full h-full object-cover" />
          </div>
          <div>
            <p className="font-bold text-slate-800">{customer.fullName || 'Unknown User'}</p>
            <p className="text-xs text-slate-500 font-mono">#{customer.id.substring(0, 8)}</p>
          </div>
        </div>
      )
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (customer: any) => <span className="font-medium text-slate-700">{customer.phone || 'N/A'}</span>
    },
    {
      key: 'joinedDate',
      header: 'Joined Date',
      render: (customer: any) => <span className="text-slate-600">{customer.createdAt?.seconds ? new Date(customer.createdAt.seconds * 1000).toLocaleDateString() : 'N/A'}</span>
    },
    {
      key: 'totalTrips',
      header: 'Total Trips',
      render: (customer: any) => <span className="font-medium text-slate-700">{customer.stats?.totalTrips || 0}</span>
    },
    {
      key: 'totalSpent',
      header: 'Total Spent',
      render: (customer: any) => <span className="font-bold text-emerald-600">Rs. {customer.stats?.totalSpent || 0}</span>
    },
    {
      key: 'status',
      header: 'Status',
      render: (customer: any) => (
        <div>
          {customer.currentTripId ? (
            <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-600 text-[10px] font-bold uppercase tracking-wider border border-blue-100 flex items-center gap-1 w-max">
              <Navigation size={10} /> On Trip
            </span>
          ) : customer.status === 'suspended' ? (
            <span className="px-2.5 py-1 rounded-full bg-red-50 text-red-600 text-[10px] font-bold uppercase tracking-wider border border-red-100">Suspended</span>
          ) : (
            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 text-[10px] font-bold uppercase tracking-wider border border-slate-200">Inactive</span>
          )}
        </div>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (customer: any) => (
        <div className="flex justify-center items-center gap-2">
          <button onClick={() => setResetUser(customer)} className="p-1.5 text-orange-400 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-colors" title="Reset Password">
            <Key size={18} />
          </button>
          <Link href={`/customers/${customer.id}`} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="View Details">
            <Eye size={18} />
          </Link>
          <button className="p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 rounded-lg transition-colors" title="Edit">
            <Edit size={18} />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="max-w-[1600px] mx-auto pb-12">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Customers Management</h1>
          <p className="text-slate-500 text-sm">Manage and monitor all registered passengers.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors">
            <Plus size={16} /> Add New Customer
          </button>
        </div>
      </div>

      <DataTable 
        columns={columns}
        data={customers}
        totalItems={totalItems}
        page={page}
        limit={pageSize}
        onPageChange={setPage}
        onLimitChange={(l) => { setPageSize(l); setPage(1); setLastVisibleDocs([]); }}
        onSearch={handleSearch}
        searchPlaceholder="Search by name, phone, or ID..."
        filters={filtersConfig}
        activeFilters={activeFilters}
        onFilterChange={handleFilterChange}
        isLoading={loading}
        emptyStateTitle="No Customers Found"
        emptyStateDesc="There are no customers matching your search or filter criteria. Try adjusting your filters."
        emptyStateAction="Add Customer"
        onExport={() => alert("Exporting to CSV...")}
      />

      <PasswordResetModal 
        isOpen={!!resetUser}
        user={resetUser}
        onClose={() => setResetUser(null)}
        onSuccess={() => {
          alert('Password reset successfully! An email has been sent to the customer.');
        }}
      />
    </div>
  );
}
