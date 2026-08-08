"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { db, storage } from '@/lib/firebaseConfig';
import { collection, addDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { ArrowLeft, Trash2, MapPin, CheckSquare, Calendar, DollarSign, Save, Activity, Upload, Loader2 } from 'lucide-react';
import Link from 'next/link';

interface ActivityFormProps {
  initialData?: any;
  activityIdParam?: string;
}

const ACTIVITY_INCLUDES_OPTIONS = [
  'Food', 'Accommodation', 'Transport', 'Guide', 'Equipment', 'Insurance', 'Entry Ticket', 'Refreshments'
];

export default function ActivityForm({ initialData, activityIdParam }: ActivityFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const isEdit = !!activityIdParam;

  const [activityId, setActivityId] = useState(initialData?.activityId || `ACT-${Math.floor(1000 + Math.random() * 9000)}`);
  const [title, setTitle] = useState(initialData?.title || '');
  const [shortDesc, setShortDesc] = useState(initialData?.short_description || initialData?.shortDesc || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [coverImage, setCoverImage] = useState(initialData?.cover_image || initialData?.coverImage || '');
  const [galleryImages, setGalleryImages] = useState<string[]>(initialData?.gallery || initialData?.galleryImages || []);
  const [newGalleryUrl, setNewGalleryUrl] = useState('');

  // Upload States
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);

  const handleUploadCoverFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const storageRef = ref(storage, `activities/${activityId}/cover_${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '')}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      setCoverImage(url);
    } catch (err: any) {
      console.error(err);
      alert('Failed to upload cover image: ' + err.message);
    } finally {
      setUploadingCover(false);
    }
  };

  const handleUploadGalleryFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingGallery(true);
    try {
      const uploadedUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const storageRef = ref(storage, `activities/${activityId}/gallery_${Date.now()}_${i}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '')}`);
        await uploadBytes(storageRef, file);
        const url = await getDownloadURL(storageRef);
        uploadedUrls.push(url);
      }
      setGalleryImages(prev => [...prev, ...uploadedUrls]);
    } catch (err: any) {
      console.error(err);
      alert('Failed to upload gallery images: ' + err.message);
    } finally {
      setUploadingGallery(false);
    }
  };

  // Location
  const [country, setCountry] = useState(initialData?.country || 'Sri Lanka');
  const [city, setCity] = useState(initialData?.city || 'Mirissa');
  const [area, setArea] = useState(initialData?.area || 'Mirissa Harbor');
  const [mapUrl, setMapUrl] = useState(initialData?.map_url || initialData?.mapUrl || '');

  // Includes & Dates
  const [includes, setIncludes] = useState<string[]>(initialData?.includes || ['Transport', 'Guide', 'Entry Ticket', 'Refreshments']);
  const [availableFrom, setAvailableFrom] = useState(initialData?.availableFrom || '2026-01-01');
  const [availableUntil, setAvailableUntil] = useState(initialData?.availableUntil || '2026-12-31');

  // Pricing & Limits
  const [adultPrice, setAdultPrice] = useState<number>(initialData?.adult_price || initialData?.adultPrice || 8500);
  const [childPrice, setChildPrice] = useState<number>(initialData?.child_price || initialData?.childPrice || 4500);
  const [currency, setCurrency] = useState(initialData?.currency || 'LKR');
  const [maxGuests, setMaxGuests] = useState<number>(initialData?.max_people || initialData?.maxGuests || 20);

  const [status, setStatus] = useState(initialData?.status || 'Active');

  const handleAddGalleryImage = () => {
    if (newGalleryUrl.trim()) {
      setGalleryImages(prev => [...prev, newGalleryUrl.trim()]);
      setNewGalleryUrl('');
    }
  };

  const toggleInclude = (item: string) => {
    setIncludes(prev => prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !shortDesc || !coverImage) {
      alert('Please fill all required fields (Title, Short Description, Cover Image).');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        activityId,
        title,
        short_description: shortDesc,
        shortDesc,
        description,
        cover_image: coverImage,
        coverImage,
        galleryImages,
        country,
        city,
        area,
        location: `${area}, ${city}, ${country}`,
        map_url: mapUrl,
        includes,
        availableFrom,
        availableUntil,
        adult_price: Number(adultPrice),
        adultPrice: Number(adultPrice),
        child_price: Number(childPrice),
        childPrice: Number(childPrice),
        price: Number(adultPrice),
        currency,
        max_people: Number(maxGuests),
        maxGuests: Number(maxGuests),
        status,
        updatedAt: serverTimestamp(),
      };

      if (isEdit && activityIdParam) {
        await updateDoc(doc(db, 'activities', activityIdParam), payload);
        alert('Activity updated successfully!');
      } else {
        await addDoc(collection(db, 'activities'), {
          ...payload,
          totalBookings: 0,
          createdAt: serverTimestamp(),
        });
        alert('Activity created successfully!');
      }

      router.push('/activities');
    } catch (err: any) {
      console.error(err);
      alert('Failed to save activity: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-[1400px] mx-auto pb-16 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <Link href="/activities" className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 hover:bg-slate-200 transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-black text-slate-800">
              {isEdit ? 'Edit Activity Excursion' : 'Create Activity Excursion'}
            </h1>
            <p className="text-xs font-mono font-bold text-blue-600">{activityId}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <select 
            value={status} 
            onChange={e => setStatus(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold text-slate-700"
          >
            <option value="Active">Active</option>
            <option value="Draft">Draft</option>
            <option value="Hidden">Hidden</option>
          </select>
          <button 
            type="submit" 
            disabled={loading}
            className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-black hover:bg-blue-700 shadow-md transition-all disabled:opacity-50"
          >
            <Save size={18} /> {loading ? 'Saving...' : 'Save Activity'}
          </button>
        </div>
      </div>

      {/* Basic Info */}
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <h2 className="text-lg font-black text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
          <Activity className="text-blue-600" size={20} /> Activity Details
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Activity ID (Auto-Generated)</label>
            <input type="text" value={activityId} onChange={e => setActivityId(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 font-mono text-sm text-slate-700 font-bold" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-2">Activity Title *</label>
            <input type="text" required value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Mirissa Blue Whale & Dolphin Boat Cruise Safari" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold text-slate-800" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">Short Description *</label>
          <input type="text" required value={shortDesc} onChange={e => setShortDesc(e.target.value)} placeholder="Brief summary of the experience..." className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-700" />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">Full Description</label>
          <textarea rows={4} value={description} onChange={e => setDescription(e.target.value)} placeholder="Detailed breakdown of itinerary, schedule, safety gear, and meeting point..." className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-700" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Cover Image *</label>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 px-4 py-2.5 bg-blue-50 text-blue-600 border border-blue-200 rounded-xl text-xs font-bold cursor-pointer hover:bg-blue-100 transition-colors">
                {uploadingCover ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                <span>{uploadingCover ? 'Uploading...' : 'Upload Image File'}</span>
                <input type="file" accept="image/*" onChange={handleUploadCoverFile} disabled={uploadingCover} className="hidden" />
              </label>
              <span className="text-xs text-slate-400">or enter URL:</span>
            </div>
            <input type="text" required value={coverImage} onChange={e => setCoverImage(e.target.value)} placeholder="https://images.unsplash.com/..." className="w-full mt-2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-mono" />
            {coverImage ? (
              <div className="mt-3 w-full h-40 rounded-xl border border-slate-200 overflow-hidden relative">
                <img src={coverImage} alt="Cover" className="w-full h-full object-cover" />
              </div>
            ) : null}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Gallery Images</label>
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <label className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold cursor-pointer hover:bg-blue-700 transition-colors">
                {uploadingGallery ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                <span>{uploadingGallery ? 'Uploading Batch...' : 'Upload Photos (Multiple)'}</span>
                <input type="file" accept="image/*" multiple onChange={handleUploadGalleryFiles} disabled={uploadingGallery} className="hidden" />
              </label>
              <div className="flex-1 flex gap-2 min-w-[200px]">
                <input type="text" value={newGalleryUrl} onChange={e => setNewGalleryUrl(e.target.value)} placeholder="or image URL..." className="flex-1 px-4 py-2 rounded-xl border border-slate-200 text-sm font-mono" />
                <button type="button" onClick={handleAddGalleryImage} className="px-4 py-2 bg-slate-800 text-white rounded-xl text-xs font-bold hover:bg-black transition-colors">
                  Add URL
                </button>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {galleryImages.map((img, idx) => (
                <div key={idx} className="relative group w-full h-20 rounded-xl border border-slate-200 overflow-hidden">
                  <img src={img} alt="Gallery" className="w-full h-full object-cover" />
                  <button type="button" onClick={() => setGalleryImages(prev => prev.filter((_, i) => i !== idx))} className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Location & Inclusions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <h2 className="text-lg font-black text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
            <MapPin className="text-red-500" size={20} /> Location & Address
          </h2>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Area / Point</label>
              <input type="text" value={area} onChange={e => setArea(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">City</label>
              <input type="text" value={city} onChange={e => setCity(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Country</label>
              <input type="text" value={country} onChange={e => setCountry(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Google Map URL</label>
            <input type="text" value={mapUrl} onChange={e => setMapUrl(e.target.value)} placeholder="https://maps.google.com/..." className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs font-mono" />
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <h2 className="text-lg font-black text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
            <CheckSquare className="text-blue-600" size={20} /> Activity Inclusions
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {ACTIVITY_INCLUDES_OPTIONS.map(item => (
              <label key={item} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${includes.includes(item) ? 'bg-blue-50 border-blue-500 font-bold text-blue-700' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>
                <input type="checkbox" checked={includes.includes(item)} onChange={() => toggleInclude(item)} className="w-4 h-4 text-blue-600 rounded" />
                <span className="text-xs">{item}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Pricing & Availability */}
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <h2 className="text-lg font-black text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
          <DollarSign className="text-emerald-600" size={20} /> Pricing & Dates
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Adult Price (LKR) *</label>
            <input type="number" required min={0} value={adultPrice} onChange={e => setAdultPrice(Number(e.target.value))} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-black text-emerald-600" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Child Price (LKR)</label>
            <input type="number" min={0} value={childPrice} onChange={e => setChildPrice(Number(e.target.value))} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold text-slate-700" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Available From</label>
            <input type="date" value={availableFrom} onChange={e => setAvailableFrom(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Available Until</label>
            <input type="date" value={availableUntil} onChange={e => setAvailableUntil(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm" />
          </div>
        </div>
      </div>
    </form>
  );
}
