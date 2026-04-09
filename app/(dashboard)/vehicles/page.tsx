"use client";

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { collection, query, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { Car, MoreVertical, Plus, Edit, Trash2, Search, Filter } from 'lucide-react';

interface Vehicle {
  id: string;
  name: string;
  type: string;
  plateNumber: string;
  status: string;
  driverId?: string;
}

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, "vehicles"));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Vehicle[];
      setVehicles(data);
    } catch (error) {
      console.error("Error fetching vehicles:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredVehicles = vehicles.filter(v => 
    v.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.plateNumber?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Vehicle Management</h1>
          <p className="text-slate-500 mt-1">Manage platform vehicles and their active statuses</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text"
              placeholder="Search vehicles..."
              className="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-[5px] outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all w-64 text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-[5px] font-semibold transition-all flex items-center gap-2 shadow-lg shadow-blue-500/20 active:scale-95">
            <Plus size={18} /> Add Vehicle
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-20 text-center text-slate-500">Loading vehicles...</div>
        ) : filteredVehicles.length === 0 ? (
          <div className="col-span-full py-20 text-center bg-white rounded-[5px] border border-slate-200">
            <Car size={48} className="mx-auto text-slate-200 mb-4" />
            <p className="text-slate-500">No vehicles found in the system</p>
          </div>
        ) : (
          filteredVehicles.map((vehicle) => (
            <div key={vehicle.id} className="bg-white p-6 rounded-[5px] border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group">
              <div className="flex justify-between items-start mb-4">
                <div className="bg-blue-50 p-3 rounded-[5px] text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <Car size={24} />
                </div>
                <div className={`px-3 py-1 rounded-[5px] text-[10px] font-bold uppercase tracking-wider ${
                  vehicle.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'
                }`}>
                  {vehicle.status || 'Active'}
                </div>
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800">{vehicle.name}</h3>
                <p className="text-slate-500 text-sm font-medium mb-4">{vehicle.type}</p>
                <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{vehicle.plateNumber}</span>
                  <div className="flex gap-2">
                    <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
                      <Edit size={16} />
                    </button>
                    <button className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
