"use client";

import React, { useMemo, useCallback, useState } from 'react';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';

const containerStyle = {
  width: '100%',
  height: '100%'
};

// Default center: Sri Lanka
const defaultCenter = {
  lat: 7.8731,
  lng: 80.7718
};

export default function LiveMapOverview({ drivers = [], customers = [] }: { drivers: any[], customers: any[] }) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';

  if (!apiKey) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-6 flex flex-col">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <h2 className="font-bold text-slate-800">Live Map Overview</h2>
          </div>
        </div>
        <div className="w-full h-[520px] bg-slate-100 flex flex-col items-center justify-center p-6 text-center">
          <div className="w-12 h-12 bg-red-100 text-red-500 rounded-full flex items-center justify-center mb-3">!</div>
          <h3 className="font-bold text-slate-800">Google Maps API Key Missing</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-md">Please add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to your .env.local file to enable live tracking.</p>
        </div>
      </div>
    );
  }

  return <MapRenderer apiKey={apiKey} drivers={drivers} customers={customers} />;
}

function MapRenderer({ apiKey, drivers, customers }: { apiKey: string, drivers: any[], customers: any[] }) {
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'qpick-google-map-script',
    googleMapsApiKey: apiKey
  });

  const [map, setMap] = useState<google.maps.Map | null>(null);

  const activeDrivers = useMemo(() => drivers.filter(d => d.lastLocation && (d.isOnline || d.currentTripId)), [drivers]);
  const activeCustomers = useMemo(() => customers.filter(c => c.lastLocation && c.currentTripId), [customers]);

  const onLoad = useCallback((mapInstance: google.maps.Map) => {
    setMap(mapInstance);
  }, []);

  const onUnmount = useCallback(() => {
    setMap(null);
  }, []);

  // Fit bounds when map or markers change
  React.useEffect(() => {
    if (map && (activeDrivers.length > 0 || activeCustomers.length > 0)) {
      const bounds = new window.google.maps.LatLngBounds();
      let hasValidPoints = false;
      
      activeDrivers.forEach(driver => {
        const lat = driver.lastLocation?.latitude ?? driver.lastLocation?.lat;
        const lng = driver.lastLocation?.longitude ?? driver.lastLocation?.lng;
        if (lat !== undefined && lng !== undefined) {
          bounds.extend({ lat: Number(lat), lng: Number(lng) });
          hasValidPoints = true;
        }
      });

      activeCustomers.forEach(customer => {
        const lat = customer.lastLocation?.latitude ?? customer.lastLocation?.lat;
        const lng = customer.lastLocation?.longitude ?? customer.lastLocation?.lng;
        if (lat !== undefined && lng !== undefined) {
          bounds.extend({ lat: Number(lat), lng: Number(lng) });
          hasValidPoints = true;
        }
      });

      if (hasValidPoints) {
        map.fitBounds(bounds);
        // Ensure it doesn't zoom in too close on a single marker
        const listener = window.google.maps.event.addListener(map, "idle", () => {
          if (map.getZoom()! > 16) map.setZoom(16);
          window.google.maps.event.removeListener(listener);
        });
      }
    } else if (map) {
      map.setCenter(defaultCenter);
      map.setZoom(8);
    }
  }, [map, activeDrivers, activeCustomers]);

  if (loadError) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-6 flex flex-col">
        <div className="w-full h-[520px] bg-red-50 flex items-center justify-center">
          <p className="text-red-500 font-bold">Map failed to load.</p>
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-6 flex flex-col">
        <div className="w-full h-[520px] bg-slate-100 animate-pulse flex items-center justify-center">
          <p className="text-slate-400 font-bold">Loading map...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-6 flex flex-col">
      <div className="p-4 border-b border-slate-100 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <h2 className="font-bold text-slate-800">Live Map Overview</h2>
          <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-50 rounded-full border border-emerald-100">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
            <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Live</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4 text-xs font-medium text-slate-600 hidden md:flex">
          <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Available</div>
          <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span> Busy</div>
          <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-500"></span> Offline</div>
          <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span> Customer</div>
        </div>
      </div>
      
      <div className="w-full h-[520px] relative">
        {(activeDrivers.length === 0 && activeCustomers.length === 0) && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-md border border-slate-100">
            <p className="text-sm font-bold text-slate-600">No live drivers available</p>
          </div>
        )}
        
        <GoogleMap
          mapContainerStyle={containerStyle}
          center={defaultCenter}
          zoom={8}
          onLoad={onLoad}
          onUnmount={onUnmount}
          options={{
            disableDefaultUI: true,
            zoomControl: true,
            styles: [
              { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
              { featureType: 'transit', elementType: 'labels', stylers: [{ visibility: 'off' }] }
            ]
          }}
        >
          {activeDrivers.map((driver) => {
            const lat = driver.lastLocation?.latitude ?? driver.lastLocation?.lat;
            const lng = driver.lastLocation?.longitude ?? driver.lastLocation?.lng;
            if (lat === undefined || lng === undefined) return null;

            const color = driver.currentTripId ? 'orange' : (driver.isOnline ? 'green' : 'red');
            return (
              <Marker
                key={driver.id}
                position={{ lat: Number(lat), lng: Number(lng) }}
                icon={{
                  path: google.maps.SymbolPath.CIRCLE,
                  scale: 8,
                  fillColor: color === 'green' ? '#10B981' : color === 'orange' ? '#F59E0B' : '#EF4444',
                  fillOpacity: 1,
                  strokeWeight: 2,
                  strokeColor: '#ffffff',
                }}
              />
            );
          })}
          
          {activeCustomers.map((customer) => {
            const lat = customer.lastLocation?.latitude ?? customer.lastLocation?.lat;
            const lng = customer.lastLocation?.longitude ?? customer.lastLocation?.lng;
            if (lat === undefined || lng === undefined) return null;

            return (
              <Marker
                key={customer.id}
                position={{ lat: Number(lat), lng: Number(lng) }}
                icon={{
                  path: google.maps.SymbolPath.CIRCLE,
                  scale: 6,
                  fillColor: '#2563EB',
                  fillOpacity: 1,
                  strokeWeight: 2,
                  strokeColor: '#ffffff',
                }}
              />
            );
          })}
        </GoogleMap>
      </div>
    </div>
  );
}
