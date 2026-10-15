"use client";

import React, { useEffect, useState, useMemo } from 'react';
import { db } from '@/lib/firebaseConfig';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { 
  Star, Eye, Edit, Trash2, Plus, Key, MessageCircle, ShieldAlert, 
  Calendar, Filter, RotateCcw, Check, Clock, X, Car as CarIcon 
} from 'lucide-react';
import Link from 'next/link';
import DataTable from '@/components/DataTable';
import PasswordResetModal from '@/components/modals/PasswordResetModal';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { 
  getDriverCreatedAtMillis, 
  formatDriverDateTime, 
  isDriverInDateRange, 
  getDatePresetRange,
  APPLICATION_TIMEZONE
} from '@/lib/dateUtils';

export default function DriversList() {
  const { user } = useAuth();
  const { success, error, info } = useToast();
  
  // All drivers fetched from Firestore
  const [allDrivers, setAllDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [auditing, setAuditing] = useState(false);
  
  // Search & Basic Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});
  
  // Date Filtering State
  const [datePreset, setDatePreset] = useState<'all' | 'today' | 'last7' | 'last30' | 'custom'>('all');
  const [startDateInput, setStartDateInput] = useState('');
  const [endDateInput, setEndDateInput] = useState('');
  const [appliedDateFilter, setAppliedDateFilter] = useState<{
    startDate: string;
    endDate: string;
    label: string;
  } | null>(null);

  // Pagination State
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  // Modals
  const [resetUser, setResetUser] = useState<any>(null);
  const [driverToDelete, setDriverToDelete] = useState<any>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Filter configuration for DataTable dropdowns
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

  // Real-time listener for drivers
  useEffect(() => {
    setLoading(true);
    setFetchError(null);

    const q = query(collection(db, 'users'), where('role', '==', 'driver'));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const docsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() as any }));
        setAllDrivers(docsData);
        setLoading(false);
      },
      (err) => {
        console.error("Failed to listen to drivers:", err);
        setFetchError(err.message || 'Failed to load drivers.');
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  // Multi-criteria filtering & Chronological sorting (newest first)
  const filteredAndSortedDrivers = useMemo(() => {
    let result = [...allDrivers];

    // 1. Default Sorting: Sort by createdAt in DESCENDING order (newest created drivers first).
    // Missing timestamps safely sink to the bottom.
    result.sort((a, b) => {
      const aMs = getDriverCreatedAtMillis(a.createdAt);
      const bMs = getDriverCreatedAtMillis(b.createdAt);
      if (aMs === null && bMs === null) return 0;
      if (aMs === null) return 1;
      if (bMs === null) return -1;
      return bMs - aMs;
    });

    // 2. Date Filtering (Inclusive of boundary dates)
    if (appliedDateFilter && (appliedDateFilter.startDate || appliedDateFilter.endDate)) {
      result = result.filter(d => 
        isDriverInDateRange(d.createdAt, appliedDateFilter.startDate, appliedDateFilter.endDate)
      );
    }

    // 3. Status Filter
    if (activeFilters.status) {
      result = result.filter(d => d.status === activeFilters.status);
    }

    // 4. Online Status Filter
    if (activeFilters.isOnline) {
      result = result.filter(d => Boolean(d.isOnline) === (activeFilters.isOnline === 'true'));
    }

    // 5. Search Filtering (Case-insensitive across name, phone, mobile, ID, vehicle number)
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim();
      result = result.filter(d => {
        const fullName = (d.personalInfo?.fullName || '').toLowerCase();
        const phone = (d.personalInfo?.phone || d.personalInfo?.mobile || '').toLowerCase();
        const id = (d.id || '').toLowerCase();
        const vehicleNo = (
          d.vehicleDetails?.vehicleNo || 
          d.vehicleDetails?.registrationNumber || 
          d.vehicleDetails?.vehicleNumber || 
          ''
        ).toLowerCase();
        return fullName.includes(q) || phone.includes(q) || id.includes(q) || vehicleNo.includes(q);
      });
    }

    return result;
  }, [allDrivers, appliedDateFilter, activeFilters, searchTerm]);

  // Paginated driver rows for the current page
  const paginatedDrivers = useMemo(() => {
    const startIndex = (page - 1) * pageSize;
    return filteredAndSortedDrivers.slice(startIndex, startIndex + pageSize);
  }, [filteredAndSortedDrivers, page, pageSize]);

  // Search handler
  const handleSearch = (queryStr: string) => {
    setSearchTerm(queryStr);
    setPage(1);
  };

  // Status / Online filter handler
  const handleFilterChange = (key: string, value: string) => {
    setActiveFilters(prev => ({ ...prev, [key]: value }));
    setPage(1);
  };

  // Date Preset Selection
  const handleSelectPreset = (preset: 'all' | 'today' | 'last7' | 'last30') => {
    setDatePreset(preset);
    setPage(1);

    if (preset === 'all') {
      setStartDateInput('');
      setEndDateInput('');
      setAppliedDateFilter(null);
      return;
    }

    const { startDate, endDate } = getDatePresetRange(preset);
    setStartDateInput(startDate);
    setEndDateInput(endDate);

    const labels: Record<string, string> = {
      today: 'Today',
      last7: 'Last 7 Days',
      last30: 'Last 30 Days'
    };

    setAppliedDateFilter({
      startDate,
      endDate,
      label: labels[preset] || 'Date Range'
    });
  };

  // Apply Custom Date Filter
  const handleApplyCustomDateFilter = () => {
    if (!startDateInput && !endDateInput) {
      setAppliedDateFilter(null);
      setDatePreset('all');
      return;
    }

    // Validate if both are provided that start <= end
    if (startDateInput && endDateInput && startDateInput > endDateInput) {
      error('Invalid Date Range', 'Start date cannot be after end date.');
      return;
    }

    setDatePreset('custom');
    setPage(1);
    setAppliedDateFilter({
      startDate: startDateInput,
      endDate: endDateInput,
      label: startDateInput && endDateInput 
        ? `${startDateInput} to ${endDateInput}` 
        : startDateInput 
          ? `From ${startDateInput}` 
          : `Until ${endDateInput}`
    });
  };

  // Clear Date Filter
  const handleClearDateFilter = () => {
    setDatePreset('all');
    setStartDateInput('');
    setEndDateInput('');
    setAppliedDateFilter(null);
    setPage(1);
  };

  // Comprehensive Data Audit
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
      } else {
        error('Audit Failed', data.error || 'Unknown error');
      }
    } catch (err) {
      error('Error', 'Network error during audit');
    } finally {
      setAuditing(false);
    }
  };

  // Table Columns
  const columns = [
    {
      key: 'driver',
      header: 'Driver',
      render: (driver: any) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden flex-shrink-0">
            <img 
              src={driver.profilePhotoUrl || driver.personalInfo?.profileImage || `https://ui-avatars.com/api/?name=${driver.personalInfo?.fullName || 'Driver'}&background=e2e8f0`} 
              alt="Avatar" 
              className="w-full h-full object-cover" 
            />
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
          <span className="font-medium text-slate-700">{driver.personalInfo?.mobile || driver.personalInfo?.phone || 'N/A'}</span>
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
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-semibold text-slate-800">{driver.vehicleDetails?.vehicleModel || driver.vehicleModel || 'N/A'}</span>
            {(driver.vehicleDetails?.vehicleTypeName || driver.vehicleDetails?.vehicleType || driver.vehicleType) && (
              <span className="text-[10px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-bold border border-blue-100 flex items-center gap-1">
                <CarIcon size={10} />
                {driver.vehicleDetails?.vehicleTypeName || driver.vehicleDetails?.vehicleType || driver.vehicleType}
              </span>
            )}
          </div>
          <p className="text-[11px] uppercase font-bold text-slate-400 mt-0.5 font-mono">
            {driver.vehicleDetails?.vehicleNo || driver.vehicleDetails?.registrationNumber || driver.vehicleDetails?.vehicleNumber || 'No Plate'}
          </p>
        </div>
      )
    },
    {
      key: 'createdAt',
      header: 'Created At',
      render: (driver: any) => {
        const formatted = formatDriverDateTime(driver.createdAt);
        if (!formatted) {
          return (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-medium bg-slate-100 text-slate-400">
              N/A
            </span>
          );
        }
        return (
          <div className="flex flex-col">
            <span className="font-semibold text-slate-700 text-xs flex items-center gap-1.5">
              <Calendar size={12} className="text-slate-400" />
              {formatted.dateStr}
            </span>
            <span className="text-[11px] text-slate-400 font-mono ml-4 flex items-center gap-1">
              <Clock size={10} />
              {formatted.timeStr}
            </span>
          </div>
        );
      }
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
          <button onClick={() => setDriverToDelete(driver)} className="p-1.5 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors" title="Delete Driver">
            <Trash2 size={18} />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="max-w-[1600px] mx-auto pb-12">
      {/* Page Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Drivers Management</h1>
          <p className="text-slate-500 text-sm">Manage, sort, and filter all registered platform drivers.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleAudit} 
            disabled={auditing}
            className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-sm font-bold hover:bg-slate-200 transition-colors border border-slate-200 disabled:opacity-50"
          >
            <ShieldAlert size={16} /> {auditing ? 'Auditing...' : 'Run Data Audit'}
          </button>
        </div>
      </div>

      {fetchError && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-center gap-2">
          <ShieldAlert size={18} />
          <span>{fetchError}</span>
        </div>
      )}

      {/* Date Filter Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 mb-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          {/* Presets and Title */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5 mr-2">
              <Calendar size={14} className="text-blue-600" />
              Created Date:
            </span>
            <button
              onClick={() => handleSelectPreset('all')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                datePreset === 'all'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Time
            </button>
            <button
              onClick={() => handleSelectPreset('today')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                datePreset === 'today'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Today
            </button>
            <button
              onClick={() => handleSelectPreset('last7')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                datePreset === 'last7'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Last 7 Days
            </button>
            <button
              onClick={() => handleSelectPreset('last30')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                datePreset === 'last30'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Last 30 Days
            </button>
          </div>

          {/* Custom Date Range Inputs and Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label htmlFor="start-date-input" className="text-xs font-semibold text-slate-500">From:</label>
              <input
                id="start-date-input"
                type="date"
                value={startDateInput}
                onChange={(e) => {
                  setStartDateInput(e.target.value);
                  setDatePreset('custom');
                }}
                className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-slate-700"
              />
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="end-date-input" className="text-xs font-semibold text-slate-500">To:</label>
              <input
                id="end-date-input"
                type="date"
                value={endDateInput}
                onChange={(e) => {
                  setEndDateInput(e.target.value);
                  setDatePreset('custom');
                }}
                className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-slate-700"
              />
            </div>

            <button
              onClick={handleApplyCustomDateFilter}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition-colors shadow-sm"
            >
              <Filter size={13} />
              Apply Filter
            </button>

            {(appliedDateFilter || startDateInput || endDateInput || datePreset !== 'all') && (
              <button
                onClick={handleClearDateFilter}
                className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold rounded-lg transition-colors"
                title="Clear date filter"
              >
                <RotateCcw size={12} />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Active Filter Indicator */}
        {appliedDateFilter && (
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between flex-wrap gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-500 font-medium">Active filter:</span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold border border-blue-200">
                <Calendar size={11} />
                {appliedDateFilter.label}
                <button 
                  onClick={handleClearDateFilter} 
                  className="hover:text-blue-900 ml-0.5"
                  title="Remove date filter"
                >
                  <X size={12} />
                </button>
              </span>
            </div>
            <span className="text-slate-500">
              Found <strong>{filteredAndSortedDrivers.length}</strong> matching driver{filteredAndSortedDrivers.length === 1 ? '' : 's'}
            </span>
          </div>
        )}
      </div>

      {/* Main Drivers Data Table */}
      <DataTable 
        columns={columns}
        data={paginatedDrivers}
        totalItems={filteredAndSortedDrivers.length}
        page={page}
        limit={pageSize}
        onPageChange={setPage}
        onLimitChange={(l) => { setPageSize(l); setPage(1); }}
        onSearch={handleSearch}
        searchPlaceholder="Search by name, phone, plate, or ID..."
        filters={filtersConfig}
        activeFilters={activeFilters}
        onFilterChange={handleFilterChange}
        isLoading={loading}
        emptyStateTitle="No Drivers Found"
        emptyStateDesc="There are no drivers matching your search or filter criteria. Try adjusting your date or status filters."
        onExport={() => alert("Exporting to CSV...")}
      />

      {/* Password Reset Modal */}
      <PasswordResetModal 
        isOpen={!!resetUser}
        user={resetUser}
        onClose={() => setResetUser(null)}
        onSuccess={() => {
          alert('Password reset successfully! An email has been sent to the driver.');
        }}
      />

      {/* Delete Driver Confirmation Modal */}
      {driverToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 text-center">
              <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShieldAlert size={32} className="text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800">Delete Driver?</h3>
              <p className="text-slate-500 text-sm mt-2">
                Are you sure you want to completely remove <strong>{driverToDelete.personalInfo?.fullName || 'this driver'}</strong>? This action is permanent and cannot be undone.
              </p>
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
