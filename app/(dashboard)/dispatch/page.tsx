"use client";

import React, { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { Search, MapPin, Navigation, Map, ShieldAlert, CheckCircle } from 'lucide-react';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';

const containerStyle = {
  width: '100%',
  height: '100%'
};

export default function DispatchCenter() {
  const [unassignedTrips, setUnassignedTrips] = useState<any[]>([]);
  const [availableDrivers, setAvailableDrivers] = useState<any[]>([]);
  const [selectedTrip, setSelectedTrip] = useState<any>(null);
  const [selectedDriver, setSelectedDriver] = useState<any>(null);
  const [assigning, setAssigning] = useState(false);

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: apiKey
  });

  useEffect(() => {
    // Listen for unassigned trips
    const qTrips = query(collection(db, 'trips'), where('status', '==', 'searching'));
    const unsubTrips = onSnapshot(qTrips, (snapshot) => {
      setUnassignedTrips(snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as any) })));
    });

    // Listen for available drivers
    const qDrivers = query(collection(db, 'users'), where('role', '==', 'driver'), where('isOnline', '==', true), where('isAvailable', '==', true));
    const unsubDrivers = onSnapshot(qDrivers, (snapshot) => {
      setAvailableDrivers(snapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as any) })));
    });

    return () => {
      unsubTrips();
      unsubDrivers();
    };
  }, []);

  const handleManualAssign = async () => {
    if (!selectedTrip || !selectedDriver) return;
    setAssigning(true);
    
    try {
      const res = await fetch('/api/dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tripId: selectedTrip.id,
          driverId: selectedDriver.id
        })
      });
      
      const data = await res.json();
      if (res.ok) {
        alert("Trip assigned successfully!");
        setSelectedTrip(null);
        setSelectedDriver(null);
      } else {
        alert("Error: " + data.error);
      }
    } catch (err) {
      console.error(err);
      alert("Network error during assignment.");
    } finally {
      setAssigning(false);
    }
  };

  return (
    <div className="max-w-[1600px] mx-auto h-[calc(100vh-120px)] flex flex-col">
      <div className="flex justify-between items-center mb-6 shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            Dispatch Center
          </h1>
          <p className="text-slate-500 text-sm">Manually assign drivers to pending trip requests.</p>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col xl:flex-row">
        
        {/* Left Column: Pending Trips */}
        <div className="w-full xl:w-1/4 border-r border-slate-200 flex flex-col bg-slate-50">
          <div className="p-4 border-b border-slate-200 bg-white">
            <h3 className="font-bold text-slate-800 flex justify-between items-center">
              Pending Requests
              <span className="bg-red-100 text-red-600 px-2 py-0.5 rounded-full text-xs">{unassignedTrips.length}</span>
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-3">
            {unassignedTrips.length === 0 ? (
              <p className="text-center text-slate-500 text-sm mt-10">No pending requests.</p>
            ) : (
              unassignedTrips.map(trip => (
                <div 
                  key={trip.id}
                  onClick={() => setSelectedTrip(trip)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    selectedTrip?.id === trip.id 
                      ? 'bg-blue-50 border-blue-300 shadow-sm ring-1 ring-blue-500/20' 
                      : 'bg-white border-slate-200 hover:border-blue-200'
                  }`}
                >
                  <p className="text-xs font-bold font-mono text-slate-500 mb-2">#{trip.id.substring(0,8)}</p>
                  <p className="text-sm font-bold text-slate-800">{trip.customerName}</p>
                  <p className="text-xs text-slate-500 mt-1 truncate flex items-center gap-1"><MapPin size={10}/> {trip.pickupLocation?.address}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Middle Column: Map */}
        <div className="flex-1 border-r border-slate-200 relative bg-slate-100 min-h-[400px]">
          {!apiKey ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
              <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mb-4 text-slate-400">
                <Map size={32} />
              </div>
              <p className="text-slate-600 font-bold">Google Maps API Key Missing</p>
              <p className="text-slate-400 text-sm mt-2 max-w-xs">Please configure <code className="bg-slate-200 px-1 py-0.5 rounded text-xs text-red-500">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> in your .env.local file to view the dispatch map.</p>
            </div>
          ) : (
            <MapRenderer apiKey={apiKey} selectedTrip={selectedTrip} availableDrivers={availableDrivers} setSelectedDriver={setSelectedDriver} />
          )}
        </div>

        {/* Right Column: Available Drivers & Action */}
        <div className="w-full xl:w-1/4 flex flex-col bg-slate-50">
          <div className="p-4 border-b border-slate-200 bg-white">
            <h3 className="font-bold text-slate-800 flex justify-between items-center">
              Available Drivers
              <span className="bg-emerald-100 text-emerald-600 px-2 py-0.5 rounded-full text-xs">{availableDrivers.length}</span>
            </h3>
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-3">
            {availableDrivers.map(driver => (
              <div 
                key={driver.id}
                onClick={() => setSelectedDriver(driver)}
                className={`p-3 rounded-lg border cursor-pointer transition-all flex items-center gap-3 ${
                  selectedDriver?.id === driver.id 
                    ? 'bg-blue-50 border-blue-300 shadow-sm ring-1 ring-blue-500/20' 
                    : 'bg-white border-slate-200 hover:border-blue-200'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden flex-shrink-0">
                  <img src={driver.personalInfo?.profileImage || `https://ui-avatars.com/api/?name=${driver.personalInfo?.fullName}&background=random`} />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">{driver.personalInfo?.fullName}</p>
                  <p className="text-xs text-slate-500">{driver.vehicleTypeName || 'N/A'}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 bg-white border-t border-slate-200 shadow-[0_-4px_6px_-1px_rgb(0,0,0,0.05)]">
            <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><ShieldAlert size={16} className="text-blue-600" /> Manual Assignment</h4>
            
            <div className="space-y-2 mb-4 text-sm">
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-500">Selected Trip:</span>
                <span className="font-bold text-slate-800 truncate max-w-[120px]">{selectedTrip ? `#${selectedTrip.id.substring(0,8)}` : 'None'}</span>
              </div>
              <div className="flex justify-between pb-2">
                <span className="text-slate-500">Selected Driver:</span>
                <span className="font-bold text-slate-800 truncate max-w-[120px]">{selectedDriver?.personalInfo?.fullName || 'None'}</span>
              </div>
            </div>

            <button 
              onClick={handleManualAssign}
              disabled={!selectedTrip || !selectedDriver || assigning}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {assigning ? 'Assigning...' : (
                <><CheckCircle size={18} /> Confirm Assignment</>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

function MapRenderer({ apiKey, selectedTrip, availableDrivers, setSelectedDriver }: { apiKey: string, selectedTrip: any, availableDrivers: any[], setSelectedDriver: (driver: any) => void }) {
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'qpick-google-map-script',
    googleMapsApiKey: apiKey
  });

  const [map, setMap] = useState<google.maps.Map | null>(null);

  const onLoad = React.useCallback((mapInstance: google.maps.Map) => {
    setMap(mapInstance);
  }, []);

  const onUnmount = React.useCallback(() => {
    setMap(null);
  }, []);

  React.useEffect(() => {
    if (map && (selectedTrip || availableDrivers.length > 0)) {
      const bounds = new window.google.maps.LatLngBounds();
      let hasValidPoints = false;

      if (selectedTrip) {
        const lat = selectedTrip.pickupLocation?.latitude ?? selectedTrip.pickupLocation?.lat;
        const lng = selectedTrip.pickupLocation?.longitude ?? selectedTrip.pickupLocation?.lng;
        if (lat !== undefined && lng !== undefined) {
          bounds.extend({ lat: Number(lat), lng: Number(lng) });
          hasValidPoints = true;
        }
      }

      availableDrivers.forEach(driver => {
        const lat = driver.lastLocation?.latitude ?? driver.lastLocation?.lat;
        const lng = driver.lastLocation?.longitude ?? driver.lastLocation?.lng;
        if (lat !== undefined && lng !== undefined) {
          bounds.extend({ lat: Number(lat), lng: Number(lng) });
          hasValidPoints = true;
        }
      });

      if (hasValidPoints) {
        map.fitBounds(bounds);
        const listener = window.google.maps.event.addListener(map, "idle", () => {
          if (map.getZoom()! > 16) map.setZoom(16);
          window.google.maps.event.removeListener(listener);
        });
      }
    } else if (map) {
      map.setCenter({ lat: 7.8731, lng: 80.7718 });
      map.setZoom(8);
    }
  }, [map, selectedTrip, availableDrivers]);

  if (loadError) {
    return <div className="w-full h-full flex items-center justify-center bg-red-50"><p className="text-red-500 font-bold">Map failed to load.</p></div>;
  }

  if (!isLoaded) {
    return <div className="w-full h-full flex items-center justify-center animate-pulse"><p className="text-slate-400 font-bold">Loading Map...</p></div>;
  }

  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={{ lat: 7.8731, lng: 80.7718 }} // Sri Lanka
      zoom={8}
      onLoad={onLoad}
      onUnmount={onUnmount}
      options={{ disableDefaultUI: true, zoomControl: true }}
    >
      {selectedTrip && (
        <Marker
          position={{ 
            lat: Number(selectedTrip.pickupLocation?.latitude ?? selectedTrip.pickupLocation?.lat ?? 7.8731), 
            lng: Number(selectedTrip.pickupLocation?.longitude ?? selectedTrip.pickupLocation?.lng ?? 80.7718) 
          }}
          icon={{ path: window.google.maps.SymbolPath.CIRCLE, scale: 8, fillColor: '#10B981', fillOpacity: 1, strokeWeight: 2, strokeColor: '#fff' }}
        />
      )}
      {availableDrivers.map(driver => {
        const lat = driver.lastLocation?.latitude ?? driver.lastLocation?.lat;
        const lng = driver.lastLocation?.longitude ?? driver.lastLocation?.lng;
        if (lat === undefined || lng === undefined) return null;

        return (
          <Marker
            key={driver.id}
            position={{ lat: Number(lat), lng: Number(lng) }}
            icon={{ path: window.google.maps.SymbolPath.CIRCLE, scale: 6, fillColor: '#2563EB', fillOpacity: 1, strokeWeight: 2, strokeColor: '#fff' }}
            onClick={() => setSelectedDriver(driver)}
          />
        );
      })}
    </GoogleMap>
  );
}
