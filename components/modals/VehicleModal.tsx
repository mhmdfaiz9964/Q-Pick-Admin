"use client";

import React, { useState, useEffect } from 'react';
import { X, Upload, Save, Image as ImageIcon, Box } from 'lucide-react';
import { db, storage } from '@/lib/firebaseConfig';
import { collection, doc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

interface VehicleModalProps {
  isOpen: boolean;
  onClose: () => void;
  vehicle?: any;
  onSuccess?: () => void;
}

export default function VehicleModal({ isOpen, onClose, vehicle, onSuccess }: VehicleModalProps) {
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingMarker, setUploadingMarker] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    capacity: 1,
    baseFare: 0,
    pricePerKm: 0,
    extraKmPrice: 0,
    minimumFare: 0,
    commissionType: 'percentage',
    commissionValue: 0,
    status: 'active',
    imageUrl: '',
    marker3dUrl: ''
  });

  useEffect(() => {
    if (vehicle) {
      setFormData({
        name: vehicle.name || '',
        category: vehicle.category || '',
        capacity: vehicle.capacity || 1,
        baseFare: vehicle.baseFare || 0,
        pricePerKm: vehicle.pricePerKm || 0,
        extraKmPrice: vehicle.extraKmPrice || 0,
        minimumFare: vehicle.minimumFare || 0,
        commissionType: vehicle.commissionType || 'percentage',
        commissionValue: vehicle.commissionValue || 0,
        status: vehicle.status || 'active',
        imageUrl: vehicle.imageUrl || vehicle.image_url || '',
        marker3dUrl: vehicle.marker3dUrl || vehicle.marker_3d_url || ''
      });
    } else {
      setFormData({
        name: '',
        category: '',
        capacity: 1,
        baseFare: 0,
        pricePerKm: 0,
        extraKmPrice: 0,
        minimumFare: 0,
        commissionType: 'percentage',
        commissionValue: 0,
        status: 'active',
        imageUrl: '',
        marker3dUrl: ''
      });
    }
  }, [vehicle, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    // Parse numbers automatically for numeric fields
    const numericFields = ['capacity', 'baseFare', 'pricePerKm', 'extraKmPrice', 'minimumFare', 'commissionValue'];
    
    setFormData(prev => ({
      ...prev,
      [name]: numericFields.includes(name) ? (value === '' ? '' : Number(value)) : value
    }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, fieldName: 'imageUrl' | 'marker3dUrl') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const setUploadingState = fieldName === 'imageUrl' ? setUploadingImage : setUploadingMarker;
    setUploadingState(true);

    try {
      const fileRef = ref(storage, `vehicles/${Date.now()}_${file.name}`);
      await uploadBytes(fileRef, file);
      const url = await getDownloadURL(fileRef);
      setFormData(prev => ({ ...prev, [fieldName]: url }));
    } catch (error: any) {
      console.error(`Error uploading ${fieldName}:`, error);
      if (error?.code === 'storage/quota-exceeded') {
        alert('Firebase Storage quota exceeded. You can host the image elsewhere and paste the direct URL above instead of uploading.');
      } else {
        alert('Failed to upload file. Please try again.');
      }
    } finally {
      setUploadingState(false);
    }
  };

  const validateForm = () => {
    if (!formData.name.trim()) return "Vehicle Name is required.";
    if (!formData.category.trim()) return "Category is required.";
    if (Number(formData.capacity) <= 0) return "Capacity must be greater than 0.";
    if (Number(formData.baseFare) < 0) return "Base Fare cannot be negative.";
    if (Number(formData.pricePerKm) < 0) return "Price Per KM cannot be negative.";
    if (Number(formData.minimumFare) < 0) return "Minimum Fare cannot be negative.";
    if (Number(formData.commissionValue) < 0) return "Commission Value cannot be negative.";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const errorMsg = validateForm();
    if (errorMsg) {
      alert(errorMsg);
      return;
    }

    setLoading(true);

    try {
      if (vehicle?.id) {
        // Update existing
        const docRef = doc(db, 'vehicle_types', vehicle.id);
        await updateDoc(docRef, {
          ...formData,
          updatedAt: serverTimestamp()
        });
        // Simple toast representation (we will use window.alert for now since a toast library wasn't explicitly provided, but ideally we'd use sonner/hot-toast)
        alert('Vehicle updated successfully!');
      } else {
        // Create new
        const newRef = doc(collection(db, 'vehicle_types'));
        await setDoc(newRef, {
          ...formData,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        alert('Vehicle created successfully!');
      }

      if (onSuccess) onSuccess();
      onClose();
    } catch (error: any) {
      console.error("Error saving vehicle:", error);
      alert("Failed to save vehicle: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto">
      <div 
        className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl my-8 overflow-hidden transform transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 sticky top-0 z-10">
          <div>
            <h2 className="text-xl font-bold text-slate-800">{vehicle ? 'Edit Vehicle Type' : 'Add New Vehicle Type'}</h2>
            <p className="text-slate-500 text-sm mt-1">{vehicle ? 'Update pricing and rules.' : 'Configure a new ride category.'}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-lg text-slate-500 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* General Info */}
            <div className="space-y-4">
              <h3 className="font-bold text-slate-800 border-b pb-2">General Info</h3>
              
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Vehicle Name *</label>
                <input 
                  required
                  type="text" 
                  name="name"
                  value={formData.name} 
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" 
                  placeholder="e.g. Q-Pick Mini" 
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Category *</label>
                <input 
                  required
                  type="text" 
                  name="category"
                  value={formData.category} 
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" 
                  placeholder="e.g. mini, tuk, sedan" 
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Passenger Capacity *</label>
                <input 
                  required
                  type="number" 
                  min="1"
                  name="capacity"
                  value={formData.capacity} 
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" 
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Status</label>
                <select 
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 bg-white"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            {/* Pricing Config */}
            <div className="space-y-4">
              <h3 className="font-bold text-slate-800 border-b pb-2">Pricing & Commission</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Base Fare *</label>
                  <input required type="number" min="0" step="0.01" name="baseFare" value={formData.baseFare} onChange={handleChange} className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Minimum Fare *</label>
                  <input required type="number" min="0" step="0.01" name="minimumFare" value={formData.minimumFare} onChange={handleChange} className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Price Per KM *</label>
                  <input required type="number" min="0" step="0.01" name="pricePerKm" value={formData.pricePerKm} onChange={handleChange} className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Extra KM Price</label>
                  <input type="number" min="0" step="0.01" name="extraKmPrice" value={formData.extraKmPrice} onChange={handleChange} className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Commission Type</label>
                  <select name="commissionType" value={formData.commissionType} onChange={handleChange} className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 bg-white">
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Commission Value *</label>
                  <input required type="number" min="0" step="0.01" name="commissionValue" value={formData.commissionValue} onChange={handleChange} className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500" />
                </div>
              </div>
            </div>

            {/* Media Uploads */}
            <div className="col-span-1 md:col-span-2 space-y-4 pt-4 border-t">
              <h3 className="font-bold text-slate-800">Media Assets</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Vehicle Image */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col gap-3">
                  <div className="flex items-center gap-2 text-slate-700 font-bold text-sm">
                    <ImageIcon size={18} className="text-blue-500"/> Vehicle Image URL
                  </div>
                  <input type="text" name="imageUrl" value={formData.imageUrl} onChange={handleChange} placeholder="https://..." className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm" />
                  <div className="relative">
                    <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'imageUrl')} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                    <button type="button" disabled={uploadingImage} className="w-full py-2 bg-blue-100 text-blue-700 font-bold rounded-lg text-sm flex items-center justify-center gap-2 hover:bg-blue-200 transition-colors disabled:opacity-50">
                      {uploadingImage ? 'Uploading...' : <><Upload size={16}/> Or Upload File</>}
                    </button>
                  </div>
                  {formData.imageUrl && (
                    <div className="mt-2 h-20 w-full bg-white rounded border border-slate-200 p-1 flex justify-center">
                      <img src={formData.imageUrl} alt="Vehicle preview" className="max-h-full object-contain" />
                    </div>
                  )}
                </div>

                {/* 3D Marker */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col gap-3">
                  <div className="flex items-center gap-2 text-slate-700 font-bold text-sm">
                    <Box size={18} className="text-emerald-500"/> 3D Marker URL
                  </div>
                  <input type="text" name="marker3dUrl" value={formData.marker3dUrl} onChange={handleChange} placeholder="https://..." className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm" />
                  <div className="relative">
                    <input type="file" accept="image/*,.glb,.gltf" onChange={(e) => handleFileUpload(e, 'marker3dUrl')} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                    <button type="button" disabled={uploadingMarker} className="w-full py-2 bg-emerald-100 text-emerald-700 font-bold rounded-lg text-sm flex items-center justify-center gap-2 hover:bg-emerald-200 transition-colors disabled:opacity-50">
                      {uploadingMarker ? 'Uploading...' : <><Upload size={16}/> Or Upload File</>}
                    </button>
                  </div>
                  {formData.marker3dUrl && formData.marker3dUrl.match(/\.(jpeg|jpg|gif|png)$/i) && (
                    <div className="mt-2 h-20 w-full bg-white rounded border border-slate-200 p-1 flex justify-center">
                      <img src={formData.marker3dUrl} alt="Marker preview" className="max-h-full object-contain" />
                    </div>
                  )}
                </div>
                
              </div>
            </div>

          </div>

          <div className="mt-8 flex justify-end gap-3 pt-6 border-t border-slate-100">
            <button type="button" onClick={onClose} disabled={loading} className="px-6 py-2.5 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-50">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="px-8 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50">
              {loading ? 'Saving...' : <><Save size={18} /> Save Vehicle</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
