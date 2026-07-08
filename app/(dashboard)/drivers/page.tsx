"use client";

import React, { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { collection, query, where, getDocs, limit, orderBy, startAfter, getCountFromServer } from 'firebase/firestore';
import { Star, Eye, Edit, Trash2, Plus, Key, MessageCircle, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import DataTable from '@/components/DataTable';
import PasswordResetModal from '@/components/modals/PasswordResetModal';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';

export default function DriversList() {
  const { user } = useAuth();
  const { success, error, info } = useToast();
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [auditing, setAuditing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [totalItems, setTotalItems] = useState(0);
  const [lastVisibleDocs, setLastVisibleDocs] = useState<any[]>([]); // To track cursors for pagination
  const [resetUser, setResetUser] = useState<any>(null); // For PasswordResetModal
  const [driverToDelete, setDriverToDelete] = useState<any>(null); // For Delete Modal
  const [deleteLoading, setDeleteLoading] = useState(false);
  
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});

  const filtersConfig = [
    {
      key: 'status',
      label: 'Status',
      options: [
        { label: 'Approved', value: 'approved' },
        { label: 'Pending', value: 'pending_verification' },
        { label: 'Suspended', value: 'suspended' },
        { label: 'Rejected', value: 'rejected' }
      ]
    },
    {
      key: 'isOnline',
      label: 'Online Status',
      options: [
        { label: 'Online', value: 'true' },
        { label: 'Offline', value: 'false' }
      ]
    }
  ];

  const fetchDrivers = async (currentPage: number, currentSearch: string, currentFilters: Record<string, string>) => {
    setLoading(true);
    try {
      let qBase = collection(db, 'users');
      let constraints: any[] = [where('role', '==', 'driver')];

      if (currentFilters.status) {
        constraints.push(where('status', '==', currentFilters.status));
      }
      if (currentFilters.isOnline) {
        constraints.push(where('isOnline', '==', currentFilters.isOnline === 'true'));
      }

      // If search is active, we might need to filter locally if it's complex, 
      // but for now we'll fetch ordered by createdAt and filter locally if searching
      // since Firestore doesn't support full-text search natively without extensions.
      // A premium solution is to use Algolia, but here we will fetch recent ones and filter.
      // To strictly follow "use getDocs with limit/startAfter":
      constraints.push(orderBy('createdAt', 'desc'));

      // If we are searching, we have to fetch more to find matches (or rely on a backend search API). 
      // For this demo, we'll fetch normal limits. Note: searching might only search within the fetched page.
      // In production, an admin portal with search should hit an API or Algolia.

      // Get Total Count
      try {
        const countSnap = await getCountFromServer(query(qBase, ...constraints));
        setTotalItems(countSnap.data().count);
      } catch (e) {
        console.warn("Count query failed (needs index):", e);
      }

      let finalConstraints = [...constraints];
      
      // Pagination cursor
      if (currentPage > 1 && lastVisibleDocs[currentPage - 2]) {
        finalConstraints.push(startAfter(lastVisibleDocs[currentPage - 2]));
      }
      
      finalConstraints.push(limit(pageSize));

      const q = query(qBase, ...finalConstraints);
      const snapshot = await getDocs(q);
      
      const docsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() as any }));
      
      // Update cursor array
      if (snapshot.docs.length > 0) {
        const newCursors = [...lastVisibleDocs];
        newCursors[currentPage - 1] = snapshot.docs[snapshot.docs.length - 1];
        setLastVisibleDocs(newCursors);
      }

      // Local search filtering if needed (only filters the fetched chunk, ideally search is a backend query)
      const filteredData = currentSearch 
        ? docsData.filter(d => 
            d.personalInfo?.fullName?.toLowerCase().includes(currentSearch.toLowerCase()) ||
            d.personalInfo?.phone?.includes(currentSearch) ||
            d.id.includes(currentSearch)
          )
        : docsData;

      setDrivers(filteredData);
    } catch (error: any) {
      console.error("Failed to fetch drivers:", error);
      // Fallback if index missing
      alert("Failed to load drivers. " + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDrivers(page, searchTerm, activeFilters);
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

  const handleAudit = async () => {
    if (!window.confirm("Run a comprehensive data audit on all drivers? This will update completion statuses.")) return;
    setAuditing(true);
    info('Audit Started', 'Auditing all drivers in the background...');
    try {
      const res = await fetch('/api/drivers/audit-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminId: user?.uid, adminName: user?.displayName })
      });
      const data = await res.json();
      if (res.ok) {
        success('Audit Complete', `Scanned ${data.totalDrivers} drivers. Found ${data.incompleteCount} incomplete profiles.`);
        fetchDrivers(page, searchTerm, activeFilters); // refresh list
      } else {
        error('Audit Failed', data.error || 'Unknown error');
      }
    } catch (err) {
      error('Error', 'Network error during audit');
    } finally {
      setAuditing(false);
    }
  };

  const columns = [
    {
      key: 'driver',
      header: 'Driver',
      render: (driver: any) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden flex-shrink-0">
            <img src={driver.personalInfo?.profileImage || `https://ui-avatars.com/api/?name=${driver.personalInfo?.fullName || 'Driver'}&background=e2e8f0`} alt="Avatar" className="w-full h-full object-cover" />
          </div>
          <div>
            <p className="font-bold text-slate-800">{driver.personalInfo?.fullName || 'Pending Name'}</p>
            <p className="text-xs text-slate-500 font-mono">#{driver.id.substring(0, 8)}</p>
          </div>
        </div>
      )
    },
    {
      key: 'phone',
      header: 'Contact',
      render: (driver: any) => (
        <div className="flex flex-col gap-1">
          <span className="font-medium text-slate-700">{driver.personalInfo?.phone || driver.personalInfo?.mobile || 'N/A'}</span>
          {(driver.personalInfo?.whatsapp || driver.whatsapp || driver.personalInfo?.whatsappNumber || driver.personalInfo?.whatsappNum || driver.whatsappNumber) && (
            <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 w-max px-1.5 py-0.5 rounded">
              <MessageCircle size={10} /> {driver.personalInfo?.whatsapp || driver.whatsapp || driver.personalInfo?.whatsappNumber || driver.personalInfo?.whatsappNum || driver.whatsappNumber}
            </span>
          )}
        </div>
      )
    },
    {
      key: 'vehicle',
      header: 'Vehicle',
      render: (driver: any) => (
        <div className="text-slate-600">
          {driver.vehicleDetails?.vehicleModel || 'N/A'}
          <p className="text-[10px] uppercase font-bold text-slate-400 mt-0.5">{driver.vehicleDetails?.vehicleNumber || 'N/A'}</p>
        </div>
      )
    },
    {
      key: 'rating',
      header: 'Rating',
      render: (driver: any) => (
        <div className="flex items-center gap-1 font-bold text-slate-700">
          <Star size={14} className="text-yellow-500 fill-yellow-500" />
          {driver.stats?.rating?.toFixed(1) || '0.0'}
        </div>
      )
    },
    {
      key: 'status',
      header: 'Status',
      render: (driver: any) => (
        <div className="flex flex-col gap-1 items-start">
          {driver.status === 'approved' ? (
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-bold uppercase tracking-wider border border-emerald-100">Approved</span>
          ) : driver.status === 'pending_verification' ? (
            <span className="px-2.5 py-1 rounded-full bg-orange-50 text-orange-600 text-[10px] font-bold uppercase tracking-wider border border-orange-100">Pending</span>
          ) : driver.status === 'suspended' ? (
            <span className="px-2.5 py-1 rounded-full bg-red-50 text-red-600 text-[10px] font-bold uppercase tracking-wider border border-red-100">Suspended</span>
          ) : (
            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 text-[10px] font-bold uppercase tracking-wider border border-slate-200">{driver.status || 'Unknown'}</span>
          )}
          {driver.status === 'approved' && (
            driver.isOnline ? 
              <span className="text-[10px] font-bold text-blue-500 flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div> Online</span> : 
              <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-slate-400"></div> Offline</span>
          )}
        </div>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (driver: any) => (
        <div className="flex justify-center items-center gap-2">
          <button onClick={() => setResetUser(driver)} className="p-1.5 text-orange-400 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-colors" title="Reset Password">
            <Key size={18} />
          </button>
          <Link href={`/drivers/${driver.id}`} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="View Details">
            <Eye size={18} />
          </Link>
          <button className="p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 rounded-lg transition-colors" title="Edit">
            <Edit size={18} />
          </button>
          <button onClick={() => setDriverToDelete(driver)} className="p-1.5 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors" title="Delete Driver">
            <Trash2 size={18} />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="max-w-[1600px] mx-auto pb-12">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Drivers Management</h1>
          <p className="text-slate-500 text-sm">Manage and monitor all registered platform drivers.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleAudit} 
            disabled={auditing}
            className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-sm font-bold hover:bg-slate-200 transition-colors border border-slate-200 disabled:opacity-50"
          >
            <ShieldAlert size={16} /> {auditing ? 'Auditing...' : 'Run Data Audit'}
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors">
            <Plus size={16} /> Add New Driver
          </button>
        </div>
      </div>

      <DataTable 
        columns={columns}
        data={drivers}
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
        emptyStateTitle="No Drivers Found"
        emptyStateDesc="There are no drivers matching your search or filter criteria. Try adjusting your filters or add a new driver."
        emptyStateAction="Add Driver"
        onExport={() => alert("Exporting to CSV...")}
      />

      <PasswordResetModal 
        isOpen={!!resetUser}
        user={resetUser}
        onClose={() => setResetUser(null)}
        onSuccess={() => {
          alert('Password reset successfully! An email has been sent to the driver.');
        }}
      />

      {driverToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 text-center">
              <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShieldAlert size={32} className="text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800">Delete Driver?</h3>
              <p className="text-slate-500 text-sm mt-2">Are you sure you want to completely remove <strong>{driverToDelete.personalInfo?.fullName || 'this driver'}</strong>? This action is permanent and cannot be undone.</p>
            </div>
            <div className="p-4 bg-slate-50 flex gap-3 justify-center">
              <button 
                onClick={() => !deleteLoading && setDriverToDelete(null)} 
                disabled={deleteLoading}
                className="px-5 py-2.5 flex-1 text-slate-600 font-bold hover:bg-slate-200 rounded-xl transition border border-transparent disabled:opacity-50"
              >
                Cancel
              </button>
              <button 
                onClick={async () => {
                  setDeleteLoading(true);
                  try {
                    const { deleteDoc, doc } = await import('firebase/firestore');
                    await deleteDoc(doc(db, 'users', driverToDelete.id));
                    success('Deleted', 'Driver has been deleted successfully.');
                    setDrivers(prev => prev.filter(d => d.id !== driverToDelete.id));
                    setDriverToDelete(null);
                  } catch (err: any) {
                    console.error(err);
                    error('Error', 'Failed to delete driver.');
                  } finally {
                    setDeleteLoading(false);
                  }
                }} 
                disabled={deleteLoading}
                className="px-5 py-2.5 flex-1 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition shadow-sm disabled:opacity-70 flex justify-center items-center gap-2"
              >
                {deleteLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Deleting...
                  </>
                ) : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
