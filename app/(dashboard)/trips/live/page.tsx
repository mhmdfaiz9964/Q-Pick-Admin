"use client";

import React, { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { Search, MapPin, Navigation, Map } from 'lucide-react';
import Link from 'next/link';
import { GoogleMap, useJsApiLoader, Marker, Polyline } from '@react-google-maps/api';

const containerStyle = {
  width: '100%',
  height: '100%'
};

export default function LiveTrips() {
  const [activeTrips, setActiveTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTrip, setSelectedTrip] = useState<any>(null);

  const { isLoaded } = useJsApiLoader({
    id: 'qpick-google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''
  });

  useEffect(() => {
    // Listen for trips that are in searching, accepted, arrived, or started state
    const q = query(collection(db, 'trips'), where('status', 'in', ['searching', 'accepted', 'arrived', 'started']));
    const unsub = onSnapshot(q, (snapshot) => {
      const tripsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() as any }));
      setActiveTrips(tripsData);
      
      // Update selected trip if it's in the new snapshot
      if (selectedTrip) {
        const updatedSelected = tripsData.find(t => t.id === selectedTrip.id);
        if (updatedSelected) {
          setSelectedTrip(updatedSelected);
        } else {
          setSelectedTrip(null);
        }
      }
      
      setLoading(false);
    });
    return () => unsub();
  }, [selectedTrip]);

  return (
    <div className="max-w-[1600px] mx-auto h-[calc(100vh-120px)] flex flex-col">
      <div className="flex justify-between items-center mb-6 shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            Live Trips 
            <span className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-50 rounded-full border border-emerald-100 mt-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
              <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Live Monitoring</span>
            </span>
          </h1>
          <p className="text-slate-500 text-sm">Monitor ongoing trips in real-time across the network.</p>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col md:flex-row">
        {/* Left Side: Trip List */}
        <div className="w-full md:w-1/3 border-r border-slate-200 flex flex-col bg-slate-50">
          <div className="p-4 border-b border-slate-200 bg-white">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                type="text" 
                placeholder="Search trip ID or driver..." 
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
            {loading ? (
              <p className="text-center text-slate-500 p-4">Loading active trips...</p>
            ) : activeTrips.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-center">
                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-3">
                  <Navigation size={20} />
                </div>
                <p className="font-bold text-slate-700">No Active Trips</p>
                <p className="text-xs text-slate-500">There are currently no ongoing rides.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {activeTrips.map(trip => (
                  <div 
                    key={trip.id}
                    onClick={() => setSelectedTrip(trip)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      selectedTrip?.id === trip.id 
                        ? 'bg-blue-50 border-blue-200 shadow-sm ring-1 ring-blue-500/20' 
                        : 'bg-white border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-mono text-xs font-bold text-slate-500">#{trip.id.substring(0, 8)}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        trip.status === 'searching' ? 'bg-orange-100 text-orange-700' :
                        trip.status === 'accepted' ? 'bg-blue-100 text-blue-700' :
                        trip.status === 'arrived' ? 'bg-purple-100 text-purple-700' :
                        'bg-emerald-100 text-emerald-700'
                      }`}>
                        {trip.status}
                      </span>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                          <MapPin size={10} className="text-blue-600" />
                        </div>
                        <p className="text-xs text-slate-700 truncate font-medium">{trip.pickupLocation?.address || 'Pickup'}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                          <MapPin size={10} className="text-orange-600" />
                        </div>
                        <p className="text-xs text-slate-700 truncate font-medium">{trip.dropoffLocation?.address || 'Dropoff'}</p>
                      </div>
                    </div>
                    
                    <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between items-center text-xs">
                      <div className="flex items-center gap-1.5 font-medium text-slate-600">
                        <img src={`https://ui-avatars.com/api/?name=${trip.driverName || 'D'}&background=e2e8f0`} className="w-4 h-4 rounded-full" />
                        {trip.driverName || 'Finding Driver...'}
                      </div>
                      <span className="font-bold text-emerald-600">Rs. {trip.totalAmount || 0}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Map & Details */}
        <div className="flex-1 flex flex-col relative bg-slate-100">
          {selectedTrip ? (
            <>
              {isLoaded ? (
                <GoogleMap
                  mapContainerStyle={containerStyle}
                  center={{
                    lat: selectedTrip.driverLocation?.latitude || selectedTrip.pickupLocation?.latitude || 6.9271,
                    lng: selectedTrip.driverLocation?.longitude || selectedTrip.pickupLocation?.longitude || 79.8612
                  }}
                  zoom={14}
                  options={{
                    disableDefaultUI: true,
                    zoomControl: true,
                  }}
                >
                  {/* Driver Marker */}
                  {selectedTrip.driverLocation && (
                    <Marker
                      position={{
                        lat: selectedTrip.driverLocation.latitude,
                        lng: selectedTrip.driverLocation.longitude
                      }}
                      icon={{
                        path: google.maps.SymbolPath.CIRCLE,
                        scale: 8,
                        fillColor: '#2563EB',
                        fillOpacity: 1,
                        strokeWeight: 3,
                        strokeColor: '#ffffff',
                      }}
                    />
                  )}
                  {/* Pickup Marker */}
                  {selectedTrip.pickupLocation && (
                    <Marker
                      position={{
                        lat: selectedTrip.pickupLocation.latitude,
                        lng: selectedTrip.pickupLocation.longitude
                      }}
                      icon={{
                        path: google.maps.SymbolPath.CIRCLE,
                        scale: 6,
                        fillColor: '#10B981',
                        fillOpacity: 1,
                        strokeWeight: 2,
                        strokeColor: '#ffffff',
                      }}
                    />
                  )}
                  {/* Dropoff Marker */}
                  {selectedTrip.dropoffLocation && (
                    <Marker
                      position={{
                        lat: selectedTrip.dropoffLocation.latitude,
                        lng: selectedTrip.dropoffLocation.longitude
                      }}
                      icon={{
                        path: google.maps.SymbolPath.CIRCLE,
                        scale: 6,
                        fillColor: '#F59E0B',
                        fillOpacity: 1,
                        strokeWeight: 2,
                        strokeColor: '#ffffff',
                      }}
                    />
                  )}
                  {/* Polyline (if we had the encoded route, we'd draw it here) */}
                </GoogleMap>
              ) : (
                <div className="w-full h-full flex items-center justify-center animate-pulse">
                  <p className="text-slate-400 font-bold">Loading Map...</p>
                </div>
              )}
              
              {/* Trip Overlay Info */}
              <div className="absolute top-4 left-4 right-4 bg-white/90 backdrop-blur-md border border-white/20 p-4 rounded-xl shadow-lg flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-slate-800">Trip Info</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Customer: {selectedTrip.customerName || 'Anonymous'}</p>
                </div>
                <div className="text-right">
                  <span className="px-3 py-1 bg-slate-900 text-white rounded-lg font-bold text-sm">
                    {selectedTrip.distance || '0'} km
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <div className="w-16 h-16 bg-white border-4 border-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-4 shadow-sm">
                <Map size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-700">Select a Trip</h3>
              <p className="text-slate-500 mt-2 max-w-sm">Click on any active trip from the list to view its real-time location and details on the map.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
