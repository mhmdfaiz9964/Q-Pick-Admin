"use client";

import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebaseConfig';
import { Search, Filter, RefreshCw, Eye, X, MapPin, Navigation, Map, Clock, CheckCircle, AlertCircle, Search as SearchIcon, Car, CreditCard } from 'lucide-react';
import clsx from 'clsx';
import RideDetailsModal from './RideDetailsModal';

export default function RideRequestsTable() {
  const [rides, setRides] = useState<any[]>([]);
  const [filteredRides, setFilteredRides] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  // Modal State
  const [selectedRide, setSelectedRide] = useState<any>(null);

  useEffect(() => {
    const q = query(collection(db, 'rides'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRides(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    let result = rides;
    
    if (statusFilter !== 'All') {
      result = result.filter(r => r.status?.toLowerCase() === statusFilter.toLowerCase());
    }
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(r => 
        r.id.toLowerCase().includes(term) ||
        r.customer?.name?.toLowerCase().includes(term) ||
        r.customer?.mobile?.toLowerCase().includes(term) ||
        r.driver?.name?.toLowerCase().includes(term)
      );
    }
    
    setFilteredRides(result);
  }, [rides, searchTerm, statusFilter]);

  const getStatusBadge = (status: string) => {
    const s = status?.toLowerCase() || 'pending';
    switch (s) {
      case 'pending': return <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold">Pending</span>;
      case 'searching_driver': return <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold flex items-center gap-1"><SearchIcon size={12}/> Searching Driver</span>;
      case 'driver_assigned': return <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-bold">Driver Assigned</span>;
      case 'arrived': return <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-bold">Arrived</span>;
      case 'trip_started': return <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">Trip Started</span>;
      case 'completed': return <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold flex items-center gap-1"><CheckCircle size={12}/> Completed</span>;
      case 'cancelled': return <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold flex items-center gap-1"><X size={12}/> Cancelled</span>;
      default: return <span className="px-2 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-bold">{status}</span>;
    }
  };

  const handleCancelRide = async (rideId: string) => {
    if (confirm('Are you sure you want to cancel this ride manually?')) {
      try {
        await updateDoc(doc(db, 'rides', rideId), {
          status: 'cancelled',
          cancelledBy: 'admin',
          cancelReason: 'Manually cancelled by admin'
        });
      } catch (e) {
        console.error(e);
        alert('Failed to cancel ride');
      }
    }
  };

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800">Ride Requests</h1>
          <p className="text-slate-500 font-medium">Monitor and manage all live and historical trips.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search ID, Name, Phone..." 
              className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 w-64 shadow-sm"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="relative">
            <select 
              className="appearance-none pl-4 pr-10 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm font-semibold text-slate-700"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="searching_driver">Searching Driver</option>
              <option value="driver_assigned">Driver Assigned</option>
              <option value="trip_started">Trip Started</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-black">
                <th className="p-4">Ride ID / Time</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Assigned Driver</th>
                <th className="p-4">Route</th>
                <th className="p-4">Est. Fare</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500 font-bold animate-pulse">Loading rides...</td>
                </tr>
              ) : filteredRides.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500 font-bold">No rides found matching your criteria.</td>
                </tr>
              ) : (
                filteredRides.map(ride => (
                  <tr key={ride.id} className="hover:bg-slate-50 transition cursor-pointer" onClick={() => setSelectedRide(ride)}>
                    <td className="p-4">
                      <p className="font-bold text-slate-800 text-sm">{ride.id.substring(0, 8).toUpperCase()}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{ride.createdAt ? new Date(ride.createdAt).toLocaleString() : 'N/A'}</p>
                    </td>
                    <td className="p-4">
                      <p className="font-bold text-slate-700 text-sm">{ride.customer?.name || 'Unknown Customer'}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{ride.customer?.mobile || 'No Phone'}</p>
                    </td>
                    <td className="p-4">
                      {ride.driver ? (
                        <>
                          <p className="font-bold text-slate-700 text-sm">{ride.driver?.name || 'Assigned Driver'}</p>
                          <p className="text-xs text-slate-500 mt-0.5">{ride.driver?.vehicleNo || ''}</p>
                        </>
                      ) : (
                        <span className="text-xs text-slate-400 font-semibold italic">Unassigned</span>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col gap-1.5 max-w-[200px]">
                        <div className="flex items-center gap-1.5 text-xs text-slate-600 truncate">
                          <MapPin size={12} className="text-emerald-500 shrink-0" />
                          <span className="truncate">{ride.pickupAddress || 'Unknown Pickup'}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-slate-600 truncate">
                          <Navigation size={12} className="text-red-500 shrink-0" />
                          <span className="truncate">{ride.dropoffAddress || 'Unknown Dropoff'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <p className="font-bold text-slate-800 text-sm">LKR {ride.estimatedFare || '0.00'}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{ride.estimatedDistance || '0'} km</p>
                    </td>
                    <td className="p-4">
                      {getStatusBadge(ride.status)}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={(e) => { e.stopPropagation(); setSelectedRide(ride); }}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="View Details"
                        >
                          <Eye size={18} />
                        </button>
                        {['pending', 'searching_driver'].includes(ride.status?.toLowerCase()) && (
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleCancelRide(ride.id); }}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition"
                            title="Cancel Ride"
                          >
                            <X size={18} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedRide && (
         <RideDetailsModal ride={selectedRide} onClose={() => setSelectedRide(null)} getStatusBadge={getStatusBadge} />
      )}
    </div>
  );
}
