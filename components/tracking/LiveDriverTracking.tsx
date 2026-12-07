"use client";

import { db } from '@/lib/firebaseConfig';
import { GoogleMap, HeatmapLayer, OverlayView, Polygon, useJsApiLoader } from '@react-google-maps/api';
import clsx from 'clsx';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { Activity, Car, CheckCircle, ChevronRight, Clock, Layers, MapPin, Moon, Navigation, Phone, Sun, User, Users, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

const LIBRARIES: ("visualization" | "places" | "geometry")[] = ["visualization", "geometry"];

const DEFAULT_CENTER = { lat: 7.8731, lng: 80.7718 }; // Sri Lanka center
const COLOMBO_ZONE = [
  { lat: 6.980, lng: 79.850 },
  { lat: 6.980, lng: 79.900 },
  { lat: 6.880, lng: 79.900 },
  { lat: 6.880, lng: 79.850 }
];

export default function LiveDriverTracking() {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';

  const [libs] = useState<("visualization" | "places" | "geometry")[]>(["visualization", "geometry"]);

  const { isLoaded, loadError } = useJsApiLoader({
    id: 'qpick-advanced-map',
    googleMapsApiKey: apiKey,
    libraries: libs
  });

  const [map, setMap] = useState<google.maps.Map | null>(null);

  // Data State
  const [drivers, setDrivers] = useState<any[]>([]);
  const [rides, setRides] = useState<any[]>([]);
  const [serviceZones, setServiceZones] = useState<any[]>([]);

  // UI State
  const [selectedDriver, setSelectedDriver] = useState<any>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Layers State
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [showDriverDensity, setShowDriverDensity] = useState(false);
  const [showZones, setShowZones] = useState(true);
  const [showClusters, setShowClusters] = useState(true);

  // Fetch Drivers
  useEffect(() => {
    const q = query(collection(db, 'users'), where('role', '==', 'driver'));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setDrivers(data);
      },
      (err) => {
        console.error('Failed to listen to drivers:', err);
      }
    );
    return () => unsub();
  }, []);

  // Fetch Trips (for Heatmap & Live Stats)
  useEffect(() => {
    const q = query(collection(db, 'trips'));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setRides(data);
      },
      (err) => {
        console.error('Failed to listen to trips:', err);
      }
    );
    return () => unsub();
  }, []);

  // Fetch Service Zones
  useEffect(() => {
    const q = collection(db, 'service_zones');
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        let data: any[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        if (data.length === 0) {
          // Fallback to Colombo
          data = [{ id: 'fallback', name: 'Colombo Central (Sample)', coordinates: COLOMBO_ZONE, color: '#2563EB', enabled: true }];
        }
        setServiceZones(data);
      },
      (err) => {
        console.error('Failed to listen to service zones:', err);
      }
    );
    return () => unsub();
  }, []);

  const onLoad = useCallback((mapInstance: google.maps.Map) => {
    setMap(mapInstance);
  }, []);

  const onUnmount = useCallback(() => {
    setMap(null);
  }, []);

  // Prepare Heatmap Data
  const heatmapData = useMemo(() => {
    if (!isLoaded || !window.google) return [];
    
    if (showHeatmap) {
      // Customer Demand (Rides)
      return rides.reduce((acc: google.maps.LatLng[], r) => {
        const lat = r.pickupLocation?.latitude || r.pickupLocation?.lat;
        const lng = r.pickupLocation?.longitude || r.pickupLocation?.lng;
        const latNum = Number(lat);
        const lngNum = Number(lng);
        if (!isNaN(latNum) && !isNaN(lngNum) && latNum !== 0 && lngNum !== 0) {
          acc.push(new window.google.maps.LatLng(latNum, lngNum));
        }
        return acc;
      }, []);
    }
    
    if (showDriverDensity) {
      // Driver Density
      return drivers.reduce((acc: google.maps.LatLng[], d) => {
        const lat = d.lastLocation?.latitude || d.lastLocation?.lat;
        const lng = d.lastLocation?.longitude || d.lastLocation?.lng;
        const latNum = Number(lat);
        const lngNum = Number(lng);
        if (!isNaN(latNum) && !isNaN(lngNum) && latNum !== 0 && lngNum !== 0) {
          acc.push(new window.google.maps.LatLng(latNum, lngNum));
        }
        return acc;
      }, []);
    }

    return [];
  }, [rides, drivers, showHeatmap, showDriverDensity, isLoaded]);

  // Calculate Stats
  const stats = useMemo(() => {
    const online = drivers.filter(d => d.isOnline && !d.currentTripId).length;
    const busy = drivers.filter(d => d.currentTripId).length;
    const offline = drivers.filter(d => !d.isOnline && !d.currentTripId).length;

    const activeTrips = rides.filter(r => ['accepted', 'arrived', 'started', 'driver_assigned', 'trip_started'].includes(r.status?.toLowerCase())).length;
    const pending = rides.filter(r => ['searching', 'pending', 'searching_driver'].includes(r.status?.toLowerCase())).length;

    const today = new Date().toISOString().split('T')[0];
    const todayCompleted = rides.filter(r => {
      if (r.status?.toLowerCase() !== 'completed') return false;
      if (typeof r.createdAt === 'string') return r.createdAt.startsWith(today);
      if (typeof r.createdAt?.toDate === 'function') return r.createdAt.toDate().toISOString().startsWith(today);
      if (typeof r.createdAt?.seconds === 'number') return new Date(r.createdAt.seconds * 1000).toISOString().startsWith(today);
      return false;
    });
    const revenue = todayCompleted.reduce((sum, r) => sum + (parseFloat(r.totalAmount ?? r.estimatedFare) || 0), 0);

    return { online, busy, offline, activeTrips, pending, completed: todayCompleted.length, revenue };
  }, [drivers, rides]);

  if (loadError) return <div className="p-8 text-red-500 font-bold">Failed to load Google Maps. Please check your API key.</div>;
  if (!isLoaded) return <div className="p-8 font-bold animate-pulse text-slate-500">Initializing Live Tracking Map...</div>;

  const mapStyle = isDarkMode ? [
    { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
    { featureType: "road", elementType: "geometry", stylers: [{ color: "#38414e" }] },
    { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#212a37" }] },
    { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#746855" }] },
    { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#1f2835" }] },
  ] : [];

  return (
    <div className="w-full h-[calc(100vh-64px)] relative flex bg-slate-900 overflow-hidden">

      {/* TOP STATS BAR */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex gap-3 px-4">
        <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-2xl shadow-lg border border-slate-200/50 flex flex-col items-center">
          <p className="text-[10px] font-black text-slate-400 uppercase">Online</p>
          <p className="text-lg font-black text-emerald-600">{stats.online}</p>
        </div>
        <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-2xl shadow-lg border border-slate-200/50 flex flex-col items-center">
          <p className="text-[10px] font-black text-slate-400 uppercase">Busy</p>
          <p className="text-lg font-black text-blue-600">{stats.busy}</p>
        </div>
        <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-2xl shadow-lg border border-slate-200/50 flex flex-col items-center">
          <p className="text-[10px] font-black text-slate-400 uppercase">Active Trips</p>
          <p className="text-lg font-black text-purple-600">{stats.activeTrips}</p>
        </div>
        <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-2xl shadow-lg border border-slate-200/50 flex flex-col items-center">
          <p className="text-[10px] font-black text-slate-400 uppercase">Pending</p>
          <p className="text-lg font-black text-orange-500">{stats.pending}</p>
        </div>
        <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-2xl shadow-lg border border-slate-200/50 flex flex-col items-center">
          <p className="text-[10px] font-black text-slate-400 uppercase">Revenue (Today)</p>
          <p className="text-lg font-black text-slate-800">Rs {stats.revenue}</p>
        </div>
      </div>

      {/* MAP FULLSCREEN */}
      <div className="flex-1 relative">
        <GoogleMap
          mapContainerStyle={{ width: '100%', height: '100%' }}
          center={DEFAULT_CENTER}
          zoom={10}
          onLoad={onLoad}
          onUnmount={onUnmount}
          options={{
            disableDefaultUI: true,
            zoomControl: true,
            styles: mapStyle
          }}
        >
          {/* SERVICE ZONES */}
          {showZones && serviceZones.filter(z => z.enabled).map(zone => (
            <Polygon
              key={zone.id}
              paths={zone.coordinates}
              options={{
                fillColor: zone.color || '#3b82f6',
                fillOpacity: 0.15,
                strokeColor: zone.color || '#2563eb',
                strokeOpacity: 0.8,
                strokeWeight: 2,
              }}
            />
          ))}

          {/* HEATMAP LAYER */}
          {(showHeatmap || showDriverDensity) && heatmapData.length > 0 && (
            <HeatmapLayer
              data={heatmapData}
              options={{
                radius: 40,
                opacity: 0.6,
                gradient: showHeatmap
                  ? ['rgba(0, 255, 255, 0)', 'rgba(0, 255, 255, 1)', 'rgba(0, 191, 255, 1)', 'rgba(0, 127, 255, 1)', 'rgba(0, 63, 255, 1)', 'rgba(0, 0, 255, 1)', 'rgba(0, 0, 223, 1)', 'rgba(0, 0, 191, 1)', 'rgba(0, 0, 159, 1)', 'rgba(0, 0, 127, 1)', 'rgba(63, 0, 91, 1)', 'rgba(127, 0, 63, 1)', 'rgba(191, 0, 31, 1)', 'rgba(255, 0, 0, 1)']
                  : undefined // Default Google gradient for drivers
              }}
            />
          )}

          {/* DRIVER MARKERS */}
          {drivers.map(driver => {
            const lat = driver.lastLocation?.latitude || driver.lastLocation?.lat;
            const lng = driver.lastLocation?.longitude || driver.lastLocation?.lng;
            if (!lat || !lng) return null;

            // Status Colors
            let statusColor = '#9CA3AF'; // Offline Gray
            if (driver.currentTripId) statusColor = '#3B82F6'; // Blue
            else if (driver.isOnline) statusColor = '#10B981'; // Green

            return (
              <OverlayView
                key={driver.id}
                position={{ lat: Number(lat), lng: Number(lng) }}
                mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
              >
                <div
                  className="group relative cursor-pointer flex justify-center items-center"
                  onClick={() => setSelectedDriver(driver)}
                  style={{ transform: 'translate(-50%, -100%)' }} // Anchor bottom center
                >
                  {/* Default Marker (3D Pin with Profile Pic) */}
                  <div className={clsx(
                    "relative flex items-center justify-center p-1 rounded-full bg-white shadow-[0_8px_16px_rgba(0,0,0,0.15)] border-2 transition-all duration-300 group-hover:scale-110",
                    selectedDriver?.id === driver.id ? "scale-110 border-blue-500 z-50" : "border-slate-200"
                  )}>
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-100">
                      <img src={driver.profilePhotoUrl || 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?auto=format&fit=crop&q=80&w=100'} alt="Profile" className="w-full h-full object-cover" />
                    </div>
                    {/* Status Dot */}
                    <div className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm" style={{ backgroundColor: statusColor }} />
                    {/* Pin Pointer */}
                    <div className="absolute -bottom-2 w-4 h-4 bg-white border-b-2 border-r-2 border-slate-200 transform rotate-45 -z-10" />
                  </div>

                  {/* Hover Card (Profile Info) */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 pointer-events-none z-50 w-max">
                    <div className="bg-slate-800 text-white p-2.5 rounded-xl shadow-xl flex flex-col items-center gap-1 border border-slate-700">
                       <span className="text-sm font-bold leading-tight">{driver.personalInfo?.fullName || 'Driver'}</span>
                       {driver.vehicleDetails?.vehicleNo && (
                         <span className="text-[10px] font-black uppercase tracking-wider text-slate-300 bg-slate-700/50 px-2 py-0.5 rounded-lg border border-slate-600">
                           {driver.vehicleDetails.vehicleNo}
                         </span>
                       )}
                       {/* Tooltip triangle */}
                       <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-slate-800 border-b border-r border-slate-700 transform rotate-45" />
                    </div>
                  </div>
                </div>
              </OverlayView>
            );
          })}
        </GoogleMap>

        {/* FLOATING CONTROLS MENU */}
        <div className="absolute top-6 left-6 flex flex-col gap-3 z-10">
          <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-slate-200/50 w-64">
            <h3 className="font-black text-slate-800 flex items-center gap-2 mb-4"><Layers size={20} className="text-blue-600" /> Map Layers</h3>

            <label className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 cursor-pointer transition">
              <span className="flex items-center gap-2 text-sm font-bold text-slate-700"><Activity size={16} className="text-orange-500" /> Customer Demand</span>
              <input type="checkbox" checked={showHeatmap} onChange={() => { setShowHeatmap(!showHeatmap); setShowDriverDensity(false); }} className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500" />
            </label>

            <label className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 cursor-pointer transition">
              <span className="flex items-center gap-2 text-sm font-bold text-slate-700"><Users size={16} className="text-emerald-500" /> Driver Density</span>
              <input type="checkbox" checked={showDriverDensity} onChange={() => { setShowDriverDensity(!showDriverDensity); setShowHeatmap(false); }} className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500" />
            </label>

            <label className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 cursor-pointer transition">
              <span className="flex items-center gap-2 text-sm font-bold text-slate-700"><MapPin size={16} className="text-purple-500" /> Service Zones</span>
              <input type="checkbox" checked={showZones} onChange={() => setShowZones(!showZones)} className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500" />
            </label>
          </div>

          <div className="bg-white/90 backdrop-blur-md p-2 rounded-2xl shadow-xl border border-slate-200/50 flex flex-col gap-2 w-14">
            <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-3 rounded-xl hover:bg-slate-100 flex justify-center text-slate-600 transition">
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </div>

        {/* STATUS LEGEND */}
        <div className="absolute bottom-6 left-6 bg-white/90 backdrop-blur-md px-4 py-3 rounded-2xl shadow-xl border border-slate-200/50 flex gap-4 z-10">
          <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-emerald-500"></span><span className="text-xs font-bold text-slate-700">Online</span></div>
          <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-blue-500"></span><span className="text-xs font-bold text-slate-700">On Trip</span></div>
          <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-slate-400"></span><span className="text-xs font-bold text-slate-700">Offline</span></div>
        </div>
      </div>

      {/* DRIVER DETAILS SIDE DRAWER */}
      <div className={clsx(
        "bg-white w-96 shadow-2xl border-l border-slate-200 h-full flex flex-col transition-all duration-300 absolute right-0 top-0 z-50",
        selectedDriver ? "translate-x-0" : "translate-x-full"
      )}>
        {selectedDriver && (
          <>
            <div className="p-6 border-b border-slate-100 flex items-start justify-between bg-slate-50 relative overflow-hidden">
              <div className="absolute -top-12 -right-12 w-32 h-32 bg-blue-100 rounded-full opacity-50 blur-2xl"></div>

              <div className="flex gap-4 relative z-10">
                <div className="w-16 h-16 rounded-full bg-white border-2 border-white shadow-md overflow-hidden shrink-0">
                  <img src={selectedDriver.profilePhotoUrl || 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?auto=format&fit=crop&q=80&w=100'} alt="Profile" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h2 className="font-black text-xl text-slate-800 leading-tight">{selectedDriver.personalInfo?.fullName || 'Driver Name'}</h2>
                  <div className="flex items-center gap-1 text-slate-500 text-sm mt-1">
                    <Phone size={14} /> {selectedDriver.personalInfo?.mobile || 'No mobile'}
                  </div>
                  <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                    <CheckCircle size={14} /> {selectedDriver.isOnline ? 'Online' : 'Offline'}
                  </div>
                </div>
              </div>
              <button onClick={() => setSelectedDriver(null)} className="relative z-20 p-2 rounded-full hover:bg-slate-200 text-slate-800 transition">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-white">

              {/* Vehicle Card */}
              <div>
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3">Vehicle Information</h3>
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center gap-4">
                  <div className="w-14 h-14 bg-white rounded-xl border border-slate-200 overflow-hidden shrink-0">
                    {selectedDriver.kycDetails?.vehiclePhoto?.url ? (
                      <img src={selectedDriver.kycDetails.vehiclePhoto.url} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-300"><Car size={24} /></div>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-slate-800">{selectedDriver.vehicleDetails?.vehicleModel || 'Model N/A'}</p>
                    <p className="text-xs font-bold text-slate-500 bg-white inline-block px-2 py-0.5 rounded border border-slate-200 mt-1">{selectedDriver.vehicleDetails?.vehicleNo || 'XXX-XXXX'}</p>
                  </div>
                </div>
              </div>

              {/* Live Stats */}
              <div>
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3">Live Telemetry</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-blue-50 p-3 rounded-xl border border-blue-100">
                    <p className="text-xs font-semibold text-blue-600 mb-1">Current Speed</p>
                    <p className="text-lg font-black text-blue-900">0 <span className="text-xs font-bold">km/h</span></p>
                  </div>
                  <div className="bg-purple-50 p-3 rounded-xl border border-purple-100">
                    <p className="text-xs font-semibold text-purple-600 mb-1">Last Updated</p>
                    <p className="text-sm font-black text-purple-900 flex items-center gap-1"><Clock size={14} /> Just now</p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div>
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3">Quick Actions</h3>
                <div className="space-y-2">
                  <button className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 p-3 rounded-xl flex items-center justify-between transition group">
                    <div className="flex items-center gap-3 text-sm font-bold text-slate-700">
                      <div className="p-2 bg-white rounded-lg shadow-sm group-hover:text-blue-600"><User size={18} /></div> View Full Profile
                    </div>
                    <ChevronRight size={18} className="text-slate-400 group-hover:translate-x-1 transition" />
                  </button>
                  <button className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 p-3 rounded-xl flex items-center justify-between transition group">
                    <div className="flex items-center gap-3 text-sm font-bold text-slate-700">
                      <div className="p-2 bg-white rounded-lg shadow-sm group-hover:text-blue-600"><Navigation size={18} /></div> Live Route & History
                    </div>
                    <ChevronRight size={18} className="text-slate-400 group-hover:translate-x-1 transition" />
                  </button>
                </div>
              </div>

            </div>
          </>
        )}
      </div>

    </div>
  );
}
