"use client";

import React from 'react';
import { X, MapPin, Navigation, User, Car, Phone, Clock, CreditCard, Receipt } from 'lucide-react';
import { updateDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebaseConfig';

export default function RideDetailsModal({ ride, onClose, getStatusBadge }: { ride: any, onClose: () => void, getStatusBadge: (status: string) => React.ReactNode }) {
  
  const handleCancelRide = async () => {
    if (confirm('Are you sure you want to cancel this ride manually?')) {
      try {
        await updateDoc(doc(db, 'rides', ride.id), {
          status: 'cancelled',
          cancelledBy: 'admin',
          cancelReason: 'Manually cancelled by admin'
        });
        onClose();
      } catch (e) {
        console.error(e);
        alert('Failed to cancel ride');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* HEADER */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-black text-slate-800">Ride #{ride.id.substring(0, 8).toUpperCase()}</h2>
              {getStatusBadge(ride.status)}
            </div>
            <p className="text-sm font-medium text-slate-500 mt-1 flex items-center gap-1">
              <Clock size={14} /> {ride.createdAt ? new Date(ride.createdAt).toLocaleString() : 'N/A'}
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-200 text-slate-400 transition bg-white shadow-sm">
            <X size={20} />
          </button>
        </div>

        {/* BODY */}
        <div className="p-6 overflow-y-auto flex-1 bg-slate-50/50 space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* CUSTOMER INFO */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2"><User size={14}/> Customer Details</h3>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 font-bold text-lg shrink-0">
                  {ride.customer?.name ? ride.customer.name.charAt(0).toUpperCase() : 'C'}
                </div>
                <div>
                  <p className="font-bold text-slate-800">{ride.customer?.name || 'Unknown'}</p>
                  <p className="text-sm text-slate-500 flex items-center gap-1 mt-0.5"><Phone size={12}/> {ride.customer?.mobile || 'No phone provided'}</p>
                </div>
              </div>
            </div>

            {/* DRIVER INFO */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2"><Car size={14}/> Assigned Driver</h3>
              {ride.driver ? (
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 font-bold text-lg shrink-0 overflow-hidden">
                    {ride.driver?.photoUrl ? (
                      <img src={ride.driver.photoUrl} alt="Driver" className="w-full h-full object-cover" />
                    ) : 'D'}
                  </div>
                  <div>
                    <p className="font-bold text-slate-800">{ride.driver?.name || 'Unknown'}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">{ride.driver?.vehicleNo || 'No Vehicle'}</span>
                      <p className="text-sm text-slate-500 flex items-center gap-1"><Phone size={12}/> {ride.driver?.mobile || 'No phone'}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-12">
                  <p className="text-sm font-semibold text-slate-400 italic">No driver assigned yet.</p>
                </div>
              )}
            </div>
          </div>

          {/* ROUTE INFO */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2"><MapPin size={14}/> Route Information</h3>
            
            <div className="relative pl-6 space-y-6">
              {/* Vertical line connecting pickup and dropoff */}
              <div className="absolute left-[11px] top-4 bottom-4 w-0.5 bg-slate-200 border-l-2 border-dashed border-slate-200"></div>
              
              <div className="relative">
                <div className="absolute -left-6 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white shadow-sm ring-2 ring-emerald-500/20"></div>
                <p className="text-xs font-bold text-slate-400 mb-1">PICKUP</p>
                <p className="text-sm font-semibold text-slate-800">{ride.pickupAddress || 'Unknown Pickup Location'}</p>
              </div>
              
              <div className="relative">
                <div className="absolute -left-6 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-red-500 border-2 border-white shadow-sm ring-2 ring-red-500/20"></div>
                <p className="text-xs font-bold text-slate-400 mb-1">DROPOFF</p>
                <p className="text-sm font-semibold text-slate-800">{ride.dropoffAddress || 'Unknown Dropoff Location'}</p>
              </div>
            </div>
            
            <div className="mt-6 pt-4 border-t border-slate-100 grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <p className="text-xs font-semibold text-slate-500 mb-1">Estimated Distance</p>
                <p className="text-lg font-black text-slate-800">{ride.estimatedDistance || '0'} <span className="text-xs font-bold">km</span></p>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <p className="text-xs font-semibold text-slate-500 mb-1">Vehicle Category</p>
                <p className="text-lg font-black text-slate-800 capitalize">{ride.rideType || 'Standard'}</p>
              </div>
            </div>
          </div>

          {/* PAYMENT INFO */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
             <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2"><CreditCard size={14}/> Payment & Fare</h3>
             <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-1">Payment Method</p>
                  <div className="flex items-center gap-2">
                     <span className="px-2 py-1 bg-slate-100 text-slate-700 rounded text-xs font-bold capitalize">{ride.paymentMethod || 'Cash'}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-slate-500 mb-1">Estimated Fare</p>
                  <p className="text-2xl font-black text-slate-800">LKR {ride.estimatedFare || '0.00'}</p>
                </div>
             </div>
          </div>

          {ride.status === 'cancelled' && ride.cancelReason && (
            <div className="bg-red-50 p-5 rounded-2xl border border-red-100">
               <h3 className="text-xs font-black text-red-400 uppercase tracking-wider mb-2 flex items-center gap-2"><X size={14}/> Cancellation Reason</h3>
               <p className="text-sm font-semibold text-red-700">{ride.cancelReason}</p>
               {ride.cancelledBy && <p className="text-xs text-red-500 mt-1">Cancelled by: {ride.cancelledBy}</p>}
            </div>
          )}

        </div>

        {/* FOOTER ACTIONS */}
        <div className="p-4 border-t border-slate-100 bg-white flex justify-end gap-3">
          <button onClick={onClose} className="px-5 py-2.5 rounded-xl font-bold text-slate-600 hover:bg-slate-100 transition">
            Close
          </button>
          {['pending', 'searching_driver'].includes(ride.status?.toLowerCase()) && (
            <button 
              onClick={handleCancelRide}
              className="px-5 py-2.5 rounded-xl font-bold text-white bg-red-500 hover:bg-red-600 shadow-md shadow-red-500/20 transition flex items-center gap-2"
            >
              <X size={16} /> Cancel Ride
            </button>
          )}
        </div>
        
      </div>
    </div>
  );
}
