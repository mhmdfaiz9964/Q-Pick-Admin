"use client";

import React, { useEffect, useState } from 'react';
import { db, auth } from '@/lib/firebaseConfig';
import { collection, query, onSnapshot, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Search, Plus, Edit, Trash2, Box } from 'lucide-react';
import VehicleModal from '@/components/modals/VehicleModal';
import ConfirmationModal from '@/components/modals/ConfirmationModal';

export default function VehiclesList() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modals state
  const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<any>(null);
  
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [vehicleToDelete, setVehicleToDelete] = useState<any>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    // Listen to all vehicles
    const unsub = onSnapshot(collection(db, 'vehicle_types'), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() as any }));
      // Sort to show active first, then inactive
      data.sort((a, b) => (a.status === 'inactive' ? 1 : -1));
      setVehicles(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const filteredVehicles = vehicles.filter(v => 
    v.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddClick = () => {
    setSelectedVehicle(null);
    setIsVehicleModalOpen(true);
  };

  const handleEditClick = (vehicle: any) => {
    setSelectedVehicle(vehicle);
    setIsVehicleModalOpen(true);
  };

  const handleDeleteClick = (vehicle: any) => {
    setVehicleToDelete(vehicle);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!vehicleToDelete) return;
    setIsDeleting(true);

    try {
      const currentAdminUid = auth.currentUser?.uid || 'UNKNOWN_ADMIN';
      
      const docRef = doc(db, 'vehicle_types', vehicleToDelete.id);
      await updateDoc(docRef, {
        status: 'inactive',
        deletedAt: serverTimestamp(),
        deletedBy: currentAdminUid
      });
      
      alert('Vehicle deactivated successfully!');
    } catch (error: any) {
      console.error("Error deactivating vehicle:", error);
      alert('Failed to deactivate vehicle: ' + error.message);
    } finally {
      setIsDeleting(false);
      setIsDeleteModalOpen(false);
      setVehicleToDelete(null);
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto pb-10">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Vehicle Management</h1>
          <p className="text-slate-500 text-sm">Manage ride categories, pricing models, and assets.</p>
        </div>
        <button 
          onClick={handleAddClick}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus size={18} /> Add Vehicle
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-wrap gap-4 justify-between items-center bg-slate-50/50">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by name or category..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-500 font-black">
                <th className="py-4 px-6">Image</th>
                <th className="py-4 px-6">Name & Category</th>
                <th className="py-4 px-6">Capacity</th>
                <th className="py-4 px-6">Pricing (Base / Per KM / Min)</th>
                <th className="py-4 px-6">Commission</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <span className="inline-block w-6 h-6 border-2 border-slate-200 border-t-blue-600 rounded-full animate-spin"></span>
                    <p className="text-slate-400 font-bold mt-2">Loading vehicles...</p>
                  </td>
                </tr>
              ) : filteredVehicles.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-slate-400 font-medium">
                    <Box size={32} className="mx-auto mb-3 text-slate-300" />
                    No vehicle types found.
                  </td>
                </tr>
              ) : (
                filteredVehicles.map((vehicle) => {
                  const isInactive = vehicle.status === 'inactive';
                  const imgUrl = vehicle.imageUrl || vehicle.image_url;
                  
                  return (
                    <tr key={vehicle.id} className={`border-b border-slate-50 hover:bg-slate-50/80 transition-colors ${isInactive ? 'opacity-60 bg-slate-50' : ''}`}>
                      <td className="py-4 px-6">
                        <div className="w-20 h-12 bg-white rounded-lg border border-slate-200 flex items-center justify-center p-1 shadow-sm">
                          {imgUrl ? (
                            <img src={imgUrl} alt={vehicle.name} className="max-w-full max-h-full object-contain" />
                          ) : (
                            <span className="text-[10px] font-bold text-slate-300">NO IMG</span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="font-black text-slate-800 text-base">{vehicle.name}</div>
                        <div className="text-xs font-bold text-blue-600 mt-0.5 uppercase tracking-wide">{vehicle.category}</div>
                      </td>
                      <td className="py-4 px-6 font-bold text-slate-600">{vehicle.capacity} Pax</td>
                      <td className="py-4 px-6 text-slate-600">
                        <div className="font-bold text-slate-800">Rs. {vehicle.baseFare ?? vehicle.base_fare ?? 0} <span className="text-slate-400 font-medium text-xs">Base</span></div>
                        <div className="text-xs font-medium mt-1">Rs. {vehicle.pricePerKm ?? vehicle.per_km ?? 0} / KM</div>
                        <div className="text-xs font-medium text-slate-400">Min: Rs. {vehicle.minimumFare ?? 0}</div>
                      </td>
                      <td className="py-4 px-6 text-slate-600 font-bold">
                        {vehicle.commissionType === 'fixed' ? 'Rs. ' : ''}
                        {vehicle.commissionValue ?? 0}
                        {vehicle.commissionType === 'percentage' ? '%' : ''}
                      </td>
                      <td className="py-4 px-6">
                        <span className={`px-3 py-1 rounded-full text-[11px] font-black tracking-wider uppercase ${isInactive ? 'bg-slate-200 text-slate-600' : 'bg-emerald-100 text-emerald-700'}`}>
                          {vehicle.status || 'active'}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex justify-center items-center gap-2">
                          <button 
                            onClick={() => handleEditClick(vehicle)}
                            className="p-2 text-slate-400 hover:bg-white hover:text-blue-600 rounded-lg hover:shadow-sm border border-transparent hover:border-slate-200 transition-all" 
                            title="Edit"
                          >
                            <Edit size={18} />
                          </button>
                          
                          {!isInactive && (
                            <button 
                              onClick={() => handleDeleteClick(vehicle)}
                              className="p-2 text-slate-400 hover:bg-white hover:text-red-600 rounded-lg hover:shadow-sm border border-transparent hover:border-slate-200 transition-all" 
                              title="Deactivate"
                            >
                              <Trash2 size={18} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <VehicleModal 
        isOpen={isVehicleModalOpen}
        onClose={() => setIsVehicleModalOpen(false)}
        vehicle={selectedVehicle}
      />

      <ConfirmationModal 
        isOpen={isDeleteModalOpen}
        title="Deactivate Vehicle?"
        message={`Are you sure you want to deactivate ${vehicleToDelete?.name}? This will hide the vehicle from customer trip selections and new driver registrations. This is a soft-delete and can be undone later by editing the vehicle.`}
        confirmText="Yes, Deactivate"
        onConfirm={confirmDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
        isLoading={isDeleting}
        type="danger"
      />
    </div>
  );
}
