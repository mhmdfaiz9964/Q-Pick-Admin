"use client";

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebaseConfig';
import { doc, getDoc, setDoc, collection, onSnapshot } from 'firebase/firestore';
import { Save, Percent, DollarSign, Car, Calculator, Receipt, AlertCircle } from 'lucide-react';

interface VehicleType {
  id: string;
  name: string;
  pricePerKm: number;
}

interface CommissionConfig {
  baseFare: number;
  taxPercent: number;
  commissionType: 'percentage' | 'fixed';
  commissionValue: number;
  appCharges: number;
  vehicleOverrides: Record<string, {
    baseFare?: number;
    taxPercent?: number;
    commissionValue?: number;
    appCharges?: number;
  }>;
}

const defaultConfig: CommissionConfig = {
  baseFare: 100,
  taxPercent: 8,
  commissionType: 'percentage',
  commissionValue: 15,
  appCharges: 50,
  vehicleOverrides: {}
};

export default function CommissionPage() {
  const [config, setConfig] = useState<CommissionConfig>(defaultConfig);
  const [vehicles, setVehicles] = useState<VehicleType[]>([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState<string | null>(null);

  useEffect(() => {
    // Fetch commission config
    const fetchConfig = async () => {
      try {
        const docSnap = await getDoc(doc(db, 'settings', 'commission'));
        if (docSnap.exists()) {
          setConfig({ ...defaultConfig, ...docSnap.data() } as CommissionConfig);
        }
      } catch (e) {
        console.error("Error fetching commission config:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchConfig();

    // Listen to vehicle types
    const unsubVehicles = onSnapshot(collection(db, 'vehicle_types'), (snapshot) => {
      const activeVehicles = snapshot.docs
        .map(d => ({ id: d.id, ...d.data() }) as VehicleType)
        .filter((v: any) => v.status !== 'inactive');
      setVehicles(activeVehicles);
    });

    return () => unsubVehicles();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await setDoc(doc(db, 'settings', 'commission'), {
        ...config,
        updatedAt: new Date().toISOString()
      });
      alert('Commission settings saved successfully!');
    } catch (e) {
      alert('Failed to save commission settings');
    } finally {
      setSaving(false);
    }
  };

  const updateOverride = (vehicleId: string, field: string, value: number) => {
    setConfig(prev => ({
      ...prev,
      vehicleOverrides: {
        ...prev.vehicleOverrides,
        [vehicleId]: {
          ...prev.vehicleOverrides[vehicleId],
          [field]: value
        }
      }
    }));
  };

  const getEffectiveValue = (vehicleId: string, field: keyof CommissionConfig) => {
    const override = config.vehicleOverrides?.[vehicleId];
    if (override && override[field as keyof typeof override] !== undefined) {
      return override[field as keyof typeof override];
    }
    return config[field];
  };

  const calculateExample = (vehicleId?: string) => {
    const vehicle = vehicles.find(v => v.id === vehicleId);
    const km = 15; // Example 15km trip
    const pricePerKm = vehicle?.pricePerKm || 60;
    
    const baseFare = Number(vehicleId ? getEffectiveValue(vehicleId, 'baseFare') : config.baseFare);
    const distanceFare = km * pricePerKm;
    const subtotal = baseFare + distanceFare;
    const taxPercent = Number(vehicleId ? getEffectiveValue(vehicleId, 'taxPercent') : config.taxPercent);
    const tax = subtotal * (taxPercent / 100);
    const commissionValue = Number(vehicleId ? getEffectiveValue(vehicleId, 'commissionValue') : config.commissionValue);
    const commission = config.commissionType === 'percentage' ? subtotal * (commissionValue / 100) : commissionValue;
    const appCharges = Number(vehicleId ? getEffectiveValue(vehicleId, 'appCharges') : config.appCharges);
    const total = subtotal + tax + commission + appCharges;

    return { baseFare, distanceFare, subtotal, tax, commission, appCharges, total, km, pricePerKm };
  };

  if (loading) return <div className="p-10 text-center text-slate-400">Loading commission settings...</div>;

  const example = calculateExample(selectedVehicle || undefined);

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Commission & Pricing</h1>
          <p className="text-slate-500 mt-1">Configure fare structure, tax, and admin commission rates</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-[5px] font-semibold transition-all flex items-center gap-2 shadow-lg shadow-blue-500/20 disabled:opacity-50 text-sm"
        >
          <Save size={18} /> {saving ? 'Saving...' : 'Save All Changes'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Global Settings */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-8 rounded-[5px] border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-blue-100 p-2 rounded-[5px] text-blue-600"><Calculator size={20} /></div>
              <h2 className="text-lg font-bold text-slate-800">Global Fare Settings</h2>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Base Fare (LKR)</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    type="number"
                    className="w-full bg-slate-50 border border-slate-200 rounded-[5px] p-3 pl-10 outline-none focus:border-blue-500 text-sm"
                    value={config.baseFare}
                    onChange={(e) => setConfig(prev => ({ ...prev, baseFare: Number(e.target.value) }))}
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Tax Percentage (%)</label>
                <div className="relative">
                  <Percent className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    type="number"
                    step="0.1"
                    className="w-full bg-slate-50 border border-slate-200 rounded-[5px] p-3 pl-10 outline-none focus:border-blue-500 text-sm"
                    value={config.taxPercent}
                    onChange={(e) => setConfig(prev => ({ ...prev, taxPercent: Number(e.target.value) }))}
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Commission Type</label>
                <select
                  className="w-full bg-slate-50 border border-slate-200 rounded-[5px] p-3 outline-none focus:border-blue-500 text-sm"
                  value={config.commissionType}
                  onChange={(e) => setConfig(prev => ({ ...prev, commissionType: e.target.value as any }))}
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (LKR)</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                  Commission {config.commissionType === 'percentage' ? '(%)' : '(LKR)'}
                </label>
                <div className="relative">
                  {config.commissionType === 'percentage' ? (
                    <Percent className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  ) : (
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  )}
                  <input
                    type="number"
                    step="0.1"
                    className="w-full bg-slate-50 border border-slate-200 rounded-[5px] p-3 pl-10 outline-none focus:border-blue-500 text-sm"
                    value={config.commissionValue}
                    onChange={(e) => setConfig(prev => ({ ...prev, commissionValue: Number(e.target.value) }))}
                  />
                </div>
              </div>
              <div className="col-span-2">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">App Service Charges (LKR)</label>
                <div className="relative">
                  <Receipt className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    type="number"
                    className="w-full bg-slate-50 border border-slate-200 rounded-[5px] p-3 pl-10 outline-none focus:border-blue-500 text-sm"
                    value={config.appCharges}
                    onChange={(e) => setConfig(prev => ({ ...prev, appCharges: Number(e.target.value) }))}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Per-Vehicle Overrides */}
          <div className="bg-white p-8 rounded-[5px] border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-orange-100 p-2 rounded-[5px] text-orange-600"><Car size={20} /></div>
              <div>
                <h2 className="text-lg font-bold text-slate-800">Per-Vehicle Overrides</h2>
                <p className="text-xs text-slate-400">Leave blank to use global defaults</p>
              </div>
            </div>
            {vehicles.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-sm flex items-center justify-center gap-2">
                <AlertCircle size={16} /> Add vehicle types first from the Vehicles page
              </div>
            ) : (
              <div className="space-y-4">
                {vehicles.map(v => (
                  <div key={v.id} className="border border-slate-100 rounded-[5px] p-5 hover:border-blue-200 transition-colors">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold text-slate-800">{v.name}</h3>
                      <span className="text-xs text-slate-400 font-bold">Rate: LKR {v.pricePerKm}/km</span>
                    </div>
                    <div className="grid grid-cols-4 gap-3">
                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Base Fare</label>
                        <input
                          type="number"
                          placeholder={String(config.baseFare)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-[5px] p-2 text-sm outline-none focus:border-blue-500"
                          value={config.vehicleOverrides?.[v.id]?.baseFare ?? ''}
                          onChange={(e) => updateOverride(v.id, 'baseFare', Number(e.target.value))}
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Tax %</label>
                        <input
                          type="number"
                          placeholder={String(config.taxPercent)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-[5px] p-2 text-sm outline-none focus:border-blue-500"
                          value={config.vehicleOverrides?.[v.id]?.taxPercent ?? ''}
                          onChange={(e) => updateOverride(v.id, 'taxPercent', Number(e.target.value))}
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Commission</label>
                        <input
                          type="number"
                          placeholder={String(config.commissionValue)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-[5px] p-2 text-sm outline-none focus:border-blue-500"
                          value={config.vehicleOverrides?.[v.id]?.commissionValue ?? ''}
                          onChange={(e) => updateOverride(v.id, 'commissionValue', Number(e.target.value))}
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">App Charges</label>
                        <input
                          type="number"
                          placeholder={String(config.appCharges)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-[5px] p-2 text-sm outline-none focus:border-blue-500"
                          value={config.vehicleOverrides?.[v.id]?.appCharges ?? ''}
                          onChange={(e) => updateOverride(v.id, 'appCharges', Number(e.target.value))}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Live Preview Calculator */}
        <div className="space-y-8">
          <div className="bg-white p-6 rounded-[5px] border border-slate-200 shadow-sm sticky top-8">
            <h2 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Receipt className="text-green-600" size={18} /> Fare Preview
            </h2>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-3">Example: {example.km} KM trip</p>

            {vehicles.length > 0 && (
              <select
                className="w-full bg-slate-50 border border-slate-200 rounded-[5px] p-2.5 text-sm mb-4 outline-none"
                value={selectedVehicle || ''}
                onChange={(e) => setSelectedVehicle(e.target.value || null)}
              >
                <option value="">Global Defaults</option>
                {vehicles.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
              </select>
            )}

            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-slate-50">
                <span className="text-slate-500">Base Fare</span>
                <span className="font-bold text-slate-800">LKR {example.baseFare.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-50">
                <span className="text-slate-500">Distance ({example.km}km × {example.pricePerKm})</span>
                <span className="font-bold text-slate-800">LKR {example.distanceFare.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-50">
                <span className="text-slate-500">Tax ({config.taxPercent}%)</span>
                <span className="font-bold text-amber-600">LKR {example.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-50">
                <span className="text-slate-500">Commission ({config.commissionType === 'percentage' ? `${config.commissionValue}%` : 'Fixed'})</span>
                <span className="font-bold text-blue-600">LKR {example.commission.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-50">
                <span className="text-slate-500">App Charges</span>
                <span className="font-bold text-purple-600">LKR {example.appCharges.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-3 bg-slate-900 text-white -mx-6 px-6 rounded-[5px] mt-4">
                <span className="font-bold">Customer Pays</span>
                <span className="font-bold text-lg">LKR {example.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
