"use client";

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { doc, onSnapshot, updateDoc, serverTimestamp } from 'firebase/firestore';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, User, Car, MapPin, Clock, DollarSign, AlertCircle, Ban } from 'lucide-react';
import Link from 'next/link';

export default function TripDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [trip, setTrip] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const unsubscribe = onSnapshot(doc(db, 'trips', id as string), (docSnap) => {
      if (docSnap.exists()) {
        setTrip({ id: docSnap.id, ...docSnap.data() });
      } else {
        setTrip(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [id]);

  const handleCancelTrip = async () => {
    if (!window.confirm("Are you sure you want to cancel this trip manually?")) return;
    
    try {
      await updateDoc(doc(db, 'trips', trip.id), {
        status: 'cancelled',
        cancelReason: 'admin_cancelled',
        cancelledAt: serverTimestamp()
      });
      
      // If there's an assigned driver, free them
      if (trip.driverId) {
        await updateDoc(doc(db, 'users', trip.driverId), {
          isAvailable: true,
          currentTripId: null
        });
      }
    } catch (error) {
      console.error('Failed to cancel trip:', error);
      alert('Failed to cancel trip.');
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Loading trip details...</div>;
  }

  if (!trip) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-2xl font-bold text-slate-800">Trip Not Found</h2>
        <button onClick={() => router.back()} className="mt-4 text-blue-600 underline">Go Back</button>
      </div>
    );
  }

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'N/A';
    if (timestamp.toDate) return timestamp.toDate().toLocaleString();
    if (timestamp.seconds) return new Date(timestamp.seconds * 1000).toLocaleString();
    if (timestamp instanceof Date) return timestamp.toLocaleString();
    return String(timestamp);
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <Link href="/trips" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-6 font-bold text-sm">
        <ArrowLeft size={16} /> Back to Trips
      </Link>

      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Trip Details</h1>
          <p className="text-slate-500 mt-1 font-mono text-sm">ID: {trip.id}</p>
        </div>
        <div className={`px-4 py-2 rounded-full text-sm font-bold uppercase tracking-widest ${
          trip.status === 'completed' ? 'bg-green-100 text-green-700' :
          trip.status === 'cancelled' ? 'bg-red-100 text-red-700' :
          'bg-blue-100 text-blue-700'
        }`}>
          {trip.status}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        {/* Customer Details */}
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
              <User size={24} />
            </div>
            <h2 className="text-lg font-bold text-slate-800">Customer Details</h2>
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Name</p>
              <p className="font-medium text-slate-800">{trip.customerName || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Phone</p>
              <p className="font-medium text-slate-800">{trip.customerPhone || 'N/A'}</p>
            </div>
          </div>
        </div>

        {/* Driver Details */}
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <Car size={24} />
            </div>
            <h2 className="text-lg font-bold text-slate-800">Driver Details</h2>
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Name</p>
              <p className="font-medium text-slate-800">{trip.driverName || 'Searching / Unassigned'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Vehicle</p>
              <p className="font-medium text-slate-800">{trip.driverVehicle || trip.vehicleName || 'N/A'}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm mb-8">
        <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
          <MapPin size={20} className="text-slate-400" /> Route Information
        </h2>
        
        <div className="relative pl-8 pb-8">
          <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-slate-200"></div>
          
          <div className="relative mb-8">
            <div className="absolute -left-[30px] top-1 w-4 h-4 rounded-full bg-green-500 border-4 border-white shadow-sm"></div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Pickup Location</p>
            <p className="font-medium text-slate-800 mt-1">{trip.pickupLocation?.address}</p>
          </div>
          
          <div className="relative">
            <div className="absolute -left-[30px] top-1 w-4 h-4 rounded-full bg-red-500 border-4 border-white shadow-sm"></div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Dropoff Location</p>
            <p className="font-medium text-slate-800 mt-1">{trip.dropoffLocation?.address}</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4 pt-6 border-t border-slate-100">
          <div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Distance</p>
            <p className="font-medium text-slate-800">{trip.distance || 'N/A'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Est. Duration</p>
            <p className="font-medium text-slate-800">{trip.duration || 'N/A'}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        {/* Fare Breakdown */}
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <DollarSign size={20} className="text-slate-400" /> Fare Breakdown
          </h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Base Fare</span>
              <span className="font-medium">LKR {trip.baseFare || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Ride Fare</span>
              <span className="font-medium">LKR {trip.rideFare || 0}</span>
            </div>
            <div className="flex justify-between text-red-500">
              <span>Commission</span>
              <span className="font-medium">- LKR {trip.commissionAmount || 0}</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-slate-100 font-bold text-lg">
              <span>Total Amount</span>
              <span className="text-blue-600">LKR {trip.totalAmount || 0}</span>
            </div>
            <div className="flex justify-between mt-2 pt-2 border-t border-slate-100">
              <span className="text-slate-500">Payment Status</span>
              <span className={`font-bold ${trip.paymentStatus === 'paid' ? 'text-green-600' : 'text-orange-500'}`}>
                {trip.paymentMethod?.toUpperCase()} - {(trip.paymentStatus || 'Pending').toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Clock size={20} className="text-slate-400" /> Timeline
          </h2>
          <div className="space-y-4 text-sm">
            {trip.createdAt && (
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Created</span>
                <span>{formatDate(trip.createdAt)}</span>
              </div>
            )}
            {trip.acceptedAt && (
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Accepted</span>
                <span>{formatDate(trip.acceptedAt)}</span>
              </div>
            )}
            {trip.arrivedAt && (
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Arrived</span>
                <span>{formatDate(trip.arrivedAt)}</span>
              </div>
            )}
            {trip.startedAt && (
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Started</span>
                <span>{formatDate(trip.startedAt)}</span>
              </div>
            )}
            {trip.completedAt && (
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Completed</span>
                <span>{formatDate(trip.completedAt)}</span>
              </div>
            )}
            {trip.cancelledAt && (
              <div className="flex justify-between text-red-500">
                <span className="font-medium">Cancelled ({trip.cancelReason || 'Unknown'})</span>
                <span>{formatDate(trip.cancelledAt)}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Admin Actions */}
      {trip.status !== 'completed' && trip.status !== 'cancelled' && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h3 className="text-red-800 font-bold flex items-center gap-2 mb-4">
            <AlertCircle size={20} /> Admin Actions
          </h3>
          <p className="text-red-600 text-sm mb-4">
            Use this action if the trip is stuck or if a user requested manual cancellation.
          </p>
          <button 
            onClick={handleCancelTrip}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded font-bold text-sm transition-colors"
          >
            <Ban size={16} /> Force Cancel Trip
          </button>
        </div>
      )}
    </div>
  );
}
