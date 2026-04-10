"use client";

import { useEffect, useState } from 'react';
import { db, storage } from '@/lib/firebaseConfig';
import { collection, query, onSnapshot, doc, setDoc, deleteDoc, addDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Car, Plus, Edit, Trash2, Search, X, Users, DollarSign, Gauge, Upload, Save } from 'lucide-react';

interface VehicleType {
  id: string;
  name: string;
  image: string;
  maxCapacity: number;
  pricePerKm: number;
  extraKmPrice: number;
  status: string;
}

const emptyForm = { name: '', image: '', maxCapacity: 4, pricePerKm: 0, extraKmPrice: 0, status: 'active' };

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState<VehicleType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'vehicle_types'), (snapshot) => {
      const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() })) as VehicleType[];
      setVehicles(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setUploading(true);
    try {
      const file = e.target.files[0];
      const storageRef = ref(storage, `vehicle_types/${Date.now()}_${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      setForm(prev => ({ ...prev, image: url }));
    } catch (err) {
      alert('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!form.name || form.pricePerKm <= 0) {
      alert('Please fill in vehicle name and price per KM');
      return;
    }
    setSaving(true);
    try {
      const data = {
        name: form.name,
        image: form.image,
        maxCapacity: Number(form.maxCapacity),
        pricePerKm: Number(form.pricePerKm),
        extraKmPrice: Number(form.extraKmPrice),
        status: form.status,
        updatedAt: new Date().toISOString()
      };

      if (editId) {
        await setDoc(doc(db, 'vehicle_types', editId), data, { merge: true });
      } else {
        await addDoc(collection(db, 'vehicle_types'), { ...data, createdAt: new Date().toISOString() });
      }
      resetForm();
    } catch (err) {
      alert('Failed to save vehicle type');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this vehicle type?')) return;
    try {
      await deleteDoc(doc(db, 'vehicle_types', id));
    } catch (err) {
      alert('Failed to delete');
    }
  };

  const handleEdit = (v: VehicleType) => {
    setEditId(v.id);
    setForm({ name: v.name, image: v.image, maxCapacity: v.maxCapacity, pricePerKm: v.pricePerKm, extraKmPrice: v.extraKmPrice, status: v.status });
    setShowForm(true);
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditId(null);
    setShowForm(false);
  };

  const filteredVehicles = vehicles.filter(v =>
    v.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Vehicle Types</h1>
          <p className="text-slate-500 mt-1">Configure ride categories with pricing for customer bookings</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search vehicles..."
              className="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-[5px] outline-none focus:border-blue-500 transition-all w-64 text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button onClick={() => { resetForm(); setShowForm(true); }} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-[5px] font-semibold transition-all flex items-center gap-2 shadow-lg shadow-blue-500/20 active:scale-95 text-sm">
            <Plus size={18} /> Add Vehicle Type
          </button>
        </div>
      </div>

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => resetForm()}>
          <div className="bg-white rounded-[5px] w-full max-w-lg shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-900">{editId ? 'Edit Vehicle Type' : 'Add New Vehicle Type'}</h2>
              <button onClick={resetForm} className="text-slate-400 hover:text-slate-900"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-5">
              {/* Image Upload */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Vehicle Image</label>
                <div className="flex items-center gap-4">
                  {form.image ? (
                    <img src={form.image} className="w-20 h-20 rounded-[5px] object-cover border border-slate-200" alt="Vehicle" />
                  ) : (
                    <div className="w-20 h-20 rounded-[5px] bg-slate-100 flex items-center justify-center text-slate-300 border border-dashed border-slate-200">
                      <Car size={32} />
                    </div>
                  )}
                  <label className="cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 py-2 rounded-[5px] text-sm font-medium transition-colors flex items-center gap-2">
                    <Upload size={16} /> {uploading ? 'Uploading...' : 'Upload Image'}
                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                  </label>
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Vehicle Type Name</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border border-slate-200 rounded-[5px] p-3 outline-none focus:border-blue-500 text-sm"
                  placeholder="e.g. Sedan, SUV, Three Wheeler"
                  value={form.name}
                  onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                {/* Max Capacity */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Max Capacity</label>
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                    <input
                      type="number"
                      className="w-full bg-slate-50 border border-slate-200 rounded-[5px] p-3 pl-9 outline-none focus:border-blue-500 text-sm"
                      value={form.maxCapacity}
                      onChange={(e) => setForm(prev => ({ ...prev, maxCapacity: Number(e.target.value) }))}
                    />
                  </div>
                </div>

                {/* Price Per KM */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Price/KM (LKR)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                    <input
                      type="number"
                      step="0.01"
                      className="w-full bg-slate-50 border border-slate-200 rounded-[5px] p-3 pl-9 outline-none focus:border-blue-500 text-sm"
                      value={form.pricePerKm}
                      onChange={(e) => setForm(prev => ({ ...prev, pricePerKm: Number(e.target.value) }))}
                    />
                  </div>
                </div>

                {/* Extra KM Price */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Extra KM (LKR)</label>
                  <div className="relative">
                    <Gauge className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                    <input
                      type="number"
                      step="0.01"
                      className="w-full bg-slate-50 border border-slate-200 rounded-[5px] p-3 pl-9 outline-none focus:border-blue-500 text-sm"
                      value={form.extraKmPrice}
                      onChange={(e) => setForm(prev => ({ ...prev, extraKmPrice: Number(e.target.value) }))}
                    />
                  </div>
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Status</label>
                <select
                  className="w-full bg-slate-50 border border-slate-200 rounded-[5px] p-3 outline-none focus:border-blue-500 text-sm"
                  value={form.status}
                  onChange={(e) => setForm(prev => ({ ...prev, status: e.target.value }))}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
            <div className="p-6 border-t border-slate-100 flex justify-end gap-3">
              <button onClick={resetForm} className="px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-[5px] transition-colors">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-[5px] font-semibold transition-all flex items-center gap-2 disabled:opacity-50 text-sm">
                <Save size={16} /> {saving ? 'Saving...' : editId ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Vehicle Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {loading ? (
          <div className="col-span-full py-20 text-center text-slate-400">Loading vehicle types...</div>
        ) : filteredVehicles.length === 0 ? (
          <div className="col-span-full py-20 text-center bg-white rounded-[5px] border border-slate-200">
            <Car size={48} className="mx-auto text-slate-200 mb-4" />
            <p className="text-slate-500 font-medium">No vehicle types configured</p>
            <p className="text-slate-400 text-sm mt-1">Add your first vehicle type to get started</p>
          </div>
        ) : (
          filteredVehicles.map((vehicle) => (
            <div key={vehicle.id} className="bg-white rounded-[5px] border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-all group">
              {/* Vehicle Image */}
              <div className="h-40 bg-slate-100 relative overflow-hidden">
                {vehicle.image ? (
                  <img src={vehicle.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={vehicle.name} />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300">
                    <Car size={64} />
                  </div>
                )}
                <div className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-[3px] text-[10px] font-bold uppercase ${
                  vehicle.status === 'active' ? 'bg-green-500 text-white' : 'bg-slate-500 text-white'
                }`}>
                  {vehicle.status}
                </div>
              </div>

              <div className="p-5">
                <h3 className="text-lg font-bold text-slate-900 mb-3">{vehicle.name}</h3>
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div className="text-center p-2 bg-blue-50 rounded-[5px]">
                    <p className="text-[9px] font-bold text-blue-400 uppercase">Capacity</p>
                    <p className="text-lg font-bold text-blue-700">{vehicle.maxCapacity}</p>
                  </div>
                  <div className="text-center p-2 bg-green-50 rounded-[5px]">
                    <p className="text-[9px] font-bold text-green-400 uppercase">Per KM</p>
                    <p className="text-lg font-bold text-green-700">{vehicle.pricePerKm}</p>
                  </div>
                  <div className="text-center p-2 bg-orange-50 rounded-[5px]">
                    <p className="text-[9px] font-bold text-orange-400 uppercase">Extra KM</p>
                    <p className="text-lg font-bold text-orange-700">{vehicle.extraKmPrice}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleEdit(vehicle)} className="flex-1 bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-600 py-2 rounded-[5px] text-xs font-bold transition-colors flex items-center justify-center gap-1">
                    <Edit size={14} /> Edit
                  </button>
                  <button onClick={() => handleDelete(vehicle.id)} className="flex-1 bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-600 py-2 rounded-[5px] text-xs font-bold transition-colors flex items-center justify-center gap-1">
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
