"use client";

import { useState, useEffect } from 'react';
import { db, storage } from '@/lib/firebaseConfig';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Save, BellRing, Image as ImageIcon, Key, Globe } from 'lucide-react';

export default function SettingsPage() {
  const [customerOneSignalAppId, setCustomerOneSignalAppId] = useState('');
  const [customerOneSignalApiKey, setCustomerOneSignalApiKey] = useState('');
  const [driverOneSignalAppId, setDriverOneSignalAppId] = useState('');
  const [driverOneSignalApiKey, setDriverOneSignalApiKey] = useState('');
  const [googleMapsKey, setGoogleMapsKey] = useState('');
  const [splashImageUrl, setSplashImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      try {
        const settingsDoc = await getDoc(doc(db, 'settings', 'app_config'));
        if (settingsDoc.exists()) {
          const data = settingsDoc.data();
          setCustomerOneSignalAppId(data.customerOneSignalAppId || '');
          setCustomerOneSignalApiKey(data.customerOneSignalApiKey || '');
          setDriverOneSignalAppId(data.driverOneSignalAppId || '');
          setDriverOneSignalApiKey(data.driverOneSignalApiKey || '');
          setGoogleMapsKey(data.googleMapsKey || '');
          setSplashImageUrl(data.splashImageUrl || '');
        }
      } catch (error) {
        console.error("Error fetching settings:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      await setDoc(doc(db, 'settings', 'app_config'), {
        customerOneSignalAppId,
        customerOneSignalApiKey,
        driverOneSignalAppId,
        driverOneSignalApiKey,
        googleMapsKey,
        splashImageUrl,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      alert('Settings saved successfully!');
    } catch (error) {
      console.error("Error saving settings:", error);
      alert('Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    
    setUploading(true);
    const file = e.target.files[0];
    const storageRef = ref(storage, `branding/splash_${Date.now()}.png`);
    
    try {
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      setSplashImageUrl(url);
      alert('Splash image uploaded! Don\'t forget to save changes.');
    } catch (error) {
      console.error("Error uploading image:", error);
      alert('Failed to upload image.');
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <div className="p-8">Loading settings...</div>;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">System Settings</h1>
          <p className="text-slate-500 mt-1">Configure global API keys and application branding</p>
        </div>
        <button 
          onClick={handleSaveSettings}
          disabled={saving}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-[5px] font-semibold transition-all flex items-center gap-2 shadow-lg shadow-blue-500/20 disabled:opacity-50 active:scale-95"
        >
          {saving ? 'Saving...' : <><Save size={18} /> Save Changes</>}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Customer Push Notification Settings */}
        <div className="bg-white p-8 rounded-[5px] border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-blue-100 p-2 rounded-[4px] text-blue-600">
              <BellRing size={20} />
            </div>
            <h2 className="text-lg font-bold text-slate-800">Customer OneSignal</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-slate-500 text-xs font-bold uppercase mb-2">App ID</label>
              <input 
                type="text" 
                className="w-full bg-slate-50 border border-slate-200 rounded-[5px] p-3 outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-slate-700"
                placeholder="Customer OneSignal App ID"
                value={customerOneSignalAppId}
                onChange={(e) => setCustomerOneSignalAppId(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-slate-500 text-xs font-bold uppercase mb-2">Restricted API Key</label>
              <input 
                type="password" 
                className="w-full bg-slate-50 border border-slate-200 rounded-[5px] p-3 outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-slate-700"
                placeholder="Customer API Key"
                value={customerOneSignalApiKey}
                onChange={(e) => setCustomerOneSignalApiKey(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Driver Push Notification Settings */}
        <div className="bg-white p-8 rounded-[5px] border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-orange-100 p-2 rounded-[4px] text-orange-600">
              <BellRing size={20} />
            </div>
            <h2 className="text-lg font-bold text-slate-800">Driver OneSignal</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-slate-500 text-xs font-bold uppercase mb-2">App ID</label>
              <input 
                type="text" 
                className="w-full bg-slate-50 border border-slate-200 rounded-[5px] p-3 outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-slate-700"
                placeholder="Driver OneSignal App ID"
                value={driverOneSignalAppId}
                onChange={(e) => setDriverOneSignalAppId(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-slate-500 text-xs font-bold uppercase mb-2">Restricted API Key</label>
              <input 
                type="password" 
                className="w-full bg-slate-50 border border-slate-200 rounded-[5px] p-3 outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-slate-700"
                placeholder="Driver API Key"
                value={driverOneSignalApiKey}
                onChange={(e) => setDriverOneSignalApiKey(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Branding Settings */}
        <div className="bg-white p-8 rounded-[5px] border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-purple-100 p-2 rounded-[4px] text-purple-600">
              <ImageIcon size={20} />
            </div>
            <h2 className="text-lg font-bold text-slate-800">App Branding</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-slate-500 text-xs font-bold uppercase mb-2">Splash Screen Image</label>
              <div className="border-2 border-dashed border-slate-200 rounded-[5px] p-4 text-center hover:border-blue-400 transition-colors bg-slate-50/50">
                {splashImageUrl ? (
                  <div className="relative group">
                    <img src={splashImageUrl} alt="Splash Preview" className="h-32 mx-auto rounded-[4px] object-contain bg-slate-200 mb-3" />
                    <button 
                      onClick={() => setSplashImageUrl('')}
                      className="absolute top-0 right-0 bg-red-500 text-white p-1 rounded-[5px] text-xs shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <div className="py-4">
                    <ImageIcon className="mx-auto text-slate-300 mb-2" size={32} />
                    <p className="text-slate-400 text-sm">No splash image set</p>
                  </div>
                )}
                <label className="inline-block mt-2 cursor-pointer bg-white border border-slate-200 text-slate-600 px-4 py-2 rounded-[5px] text-sm font-semibold hover:bg-slate-50 transition-colors">
                  {uploading ? 'Uploading...' : 'Upload New Splash'}
                  <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Global API Keys */}
        <div className="bg-white p-8 rounded-[5px] border border-slate-200 shadow-sm hover:shadow-md transition-shadow md:col-span-2">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-blue-100 p-2 rounded-[4px] text-blue-600">
              <Globe size={20} />
            </div>
            <h2 className="text-lg font-bold text-slate-800">External Services</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-slate-500 text-xs font-bold uppercase mb-2">Google Maps API Key</label>
              <div className="relative">
                <input 
                  type="password" 
                  className="w-full bg-slate-50 border border-slate-200 rounded-[5px] p-3 pr-10 outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-slate-700"
                  placeholder="Enter Google Maps Key"
                  value={googleMapsKey}
                  onChange={(e) => setGoogleMapsKey(e.target.value)}
                />
                <Key className="absolute right-3 top-3.5 text-slate-300" size={16} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
