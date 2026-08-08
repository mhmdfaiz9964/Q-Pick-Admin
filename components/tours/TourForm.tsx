"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { db, storage } from '@/lib/firebaseConfig';
import { collection, addDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { ArrowLeft, Plus, Trash2, Image as ImageIcon, MapPin, CheckSquare, Hotel, Car, Calendar, DollarSign, Globe, Save, Upload, Loader2 } from 'lucide-react';
import Link from 'next/link';

interface DestinationItem {
  name: string;
  city: string;
  description: string;
  image: string;
}

interface TourFormProps {
  initialData?: any;
  tourIdParam?: string;
}

const INCLUDES_OPTIONS = [
  'Hotel', 'Breakfast', 'Lunch', 'Dinner', 'Airport Pickup', 'Airport Drop',
  'Private Transport', 'Tour Guide', 'Entrance Tickets', 'Travel Insurance',
  'Boat Ride', 'Jeep Safari', 'Free WiFi', 'Water Bottle'
];

const TRANSPORT_OPTIONS = [
  'Bus', 'Van', 'Car', 'SUV', 'Luxury Vehicle', 'Flight', 'Train', 'Boat'
];

export default function TourForm({ initialData, tourIdParam }: TourFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const isEdit = !!tourIdParam;

  // Basic Info
  const [tourId, setTourId] = useState(initialData?.tourId || `TOUR-${Math.floor(1000 + Math.random() * 9000)}`);
  const [title, setTitle] = useState(initialData?.title || '');
  const [shortDesc, setShortDesc] = useState(initialData?.short_description || initialData?.shortDesc || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [coverImage, setCoverImage] = useState(initialData?.cover_image || initialData?.coverImage || '');
  const [galleryImages, setGalleryImages] = useState<string[]>(initialData?.gallery || initialData?.galleryImages || []);
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState(initialData?.videoUrl || '');

  // Destinations
  const [destinations, setDestinations] = useState<DestinationItem[]>(
    initialData?.destinations || [
      { name: 'Sigiriya Rock Citadel', city: 'Sigiriya', description: 'Ancient fortress & frescos', image: 'https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?q=80&w=600&auto=format&fit=crop' }
    ]
  );

  // Duration
  const [days, setDays] = useState<number>(initialData?.days || 1);
  const [nights, setNights] = useState<number>(initialData?.nights || 0);

  // Pricing
  const [adultPrice, setAdultPrice] = useState<number>(initialData?.adult_price || initialData?.adultPrice || 15000);
  const [childPrice, setChildPrice] = useState<number>(initialData?.child_price || initialData?.childPrice || 8000);
  const [currency, setCurrency] = useState(initialData?.currency || 'LKR');

  // Includes & Transport
  const [includes, setIncludes] = useState<string[]>(initialData?.includes || ['Hotel', 'Breakfast', 'Private Transport', 'Tour Guide']);
  const [transports, setTransports] = useState<string[]>(initialData?.transports || ['Van', 'Car']);

  // Accommodation
  const [hotelName, setHotelName] = useState(initialData?.hotelName || 'Luxury Resort');
  const [hotelCategory, setHotelCategory] = useState(initialData?.hotelCategory || '4 Star');
  const [roomType, setRoomType] = useState(initialData?.roomType || 'Deluxe Double');

  // Availability & Location
  const [availableFrom, setAvailableFrom] = useState(initialData?.availableFrom || '2026-01-01');
  const [availableUntil, setAvailableUntil] = useState(initialData?.availableUntil || '2026-12-31');
  const [maxPeople, setMaxPeople] = useState<number>(initialData?.max_people || initialData?.maxPeople || 15);
  const [minPeople, setMinPeople] = useState<number>(initialData?.min_people || initialData?.minPeople || 1);

  const [country, setCountry] = useState(initialData?.country || 'Sri Lanka');
  const [province, setProvince] = useState(initialData?.province || 'Central Province');
  const [city, setCity] = useState(initialData?.city || 'Sigiriya');
  const [mapUrl, setMapUrl] = useState(initialData?.map_url || initialData?.mapUrl || '');

  // SEO & Status
  const [metaTitle, setMetaTitle] = useState(initialData?.metaTitle || '');
  const [metaDescription, setMetaDescription] = useState(initialData?.metaDescription || '');
  const [status, setStatus] = useState(initialData?.status || 'Active');

  // File Uploading States
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [uploadingDestIndex, setUploadingDestIndex] = useState<number | null>(null);

  // File Upload Handlers
  const handleUploadCoverFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const storageRef = ref(storage, `tours/${tourId}/cover_${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '')}`);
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
        const storageRef = ref(storage, `tours/${tourId}/gallery_${Date.now()}_${i}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '')}`);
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

  const handleUploadDestFile = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingDestIndex(index);
    try {
      const storageRef = ref(storage, `tours/${tourId}/dest_${index}_${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '')}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      handleUpdateDestination(index, 'image', url);
    } catch (err: any) {
      console.error(err);
      alert('Failed to upload destination image: ' + err.message);
    } finally {
      setUploadingDestIndex(null);
    }
  };

  // Handlers
  const handleAddDestination = () => {
    setDestinations(prev => [...prev, { name: '', city: '', description: '', image: '' }]);
  };

  const handleUpdateDestination = (index: number, field: keyof DestinationItem, val: string) => {
    const updated = [...destinations];
    updated[index][field] = val;
    setDestinations(updated);
  };

  const handleRemoveDestination = (index: number) => {
    setDestinations(prev => prev.filter((_, i) => i !== index));
  };

  const handleAddGalleryImage = () => {
    if (newGalleryUrl.trim()) {
      setGalleryImages(prev => [...prev, newGalleryUrl.trim()]);
      setNewGalleryUrl('');
    }
  };

  const toggleInclude = (item: string) => {
    setIncludes(prev => prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]);
  };

  const toggleTransport = (item: string) => {
    setTransports(prev => prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]);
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
        tourId,
        title,
        slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        short_description: shortDesc,
        shortDesc,
        description,
        cover_image: coverImage,
        coverImage,
        galleryImages,
        videoUrl,
        destinations,
        days: Number(days),
        nights: Number(nights),
        adult_price: Number(adultPrice),
        adultPrice: Number(adultPrice),
        child_price: Number(childPrice),
        childPrice: Number(childPrice),
        price: Number(adultPrice),
        currency,
        includes,
        transports,
        hotelName,
        hotelCategory,
        roomType,
        availableFrom,
        availableUntil,
        max_people: Number(maxPeople),
        maxPeople: Number(maxPeople),
        min_people: Number(minPeople),
        minPeople: Number(minPeople),
        country,
        province,
        city,
        location: `${city}, ${country}`,
        map_url: mapUrl,
        metaTitle,
        metaDescription,
        status,
        updatedAt: serverTimestamp(),
      };

      if (isEdit && tourIdParam) {
        await updateDoc(doc(db, 'tours', tourIdParam), payload);
        alert('Tour updated successfully!');
      } else {
        await addDoc(collection(db, 'tours'), {
          ...payload,
          totalBookings: 0,
          createdAt: serverTimestamp(),
        });
        alert('Tour created successfully!');
      }

      router.push('/tours');
    } catch (err: any) {
      console.error(err);
      alert('Failed to save tour: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-[1400px] mx-auto pb-16 space-y-8">
      {/* Top Header */}
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <Link href="/tours" className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 hover:bg-slate-200 transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-black text-slate-800">
              {isEdit ? 'Edit Tour Package' : 'Create Tour Package'}
            </h1>
            <p className="text-xs font-mono font-bold text-blue-600">{tourId}</p>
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
            <Save size={18} /> {loading ? 'Saving...' : 'Save Tour Package'}
          </button>
        </div>
      </div>

      {/* 1. Basic Information */}
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <h2 className="text-lg font-black text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
          <Globe className="text-blue-600" size={20} /> Basic Tour Details
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Tour ID (Auto-Generated)</label>
            <input type="text" value={tourId} onChange={e => setTourId(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 font-mono text-sm text-slate-700 font-bold" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-2">Tour Title *</label>
            <input type="text" required value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Sigiriya Fortress & Dambulla Cave Temple Day Tour" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold text-slate-800" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">Short Description *</label>
          <input type="text" required value={shortDesc} onChange={e => setShortDesc(e.target.value)} placeholder="Brief one-line summary for tour cards..." className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-700" />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">Full Description</label>
          <textarea rows={5} value={description} onChange={e => setDescription(e.target.value)} placeholder="Comprehensive tour itinerary details and experience overview..." className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-700" />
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
                <img src={coverImage} alt="Cover Preview" className="w-full h-full object-cover" />
              </div>
            ) : null}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Video URL (Optional)</label>
            <input type="text" value={videoUrl} onChange={e => setVideoUrl(e.target.value)} placeholder="https://youtube.com/watch?v=..." className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-mono" />
          </div>
        </div>

        {/* Gallery Images */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">Gallery Images</label>
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <label className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold cursor-pointer hover:bg-blue-700 transition-colors">
              {uploadingGallery ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
              <span>{uploadingGallery ? 'Uploading Batch...' : 'Upload Photos (Multiple Files)'}</span>
              <input type="file" accept="image/*" multiple onChange={handleUploadGalleryFiles} disabled={uploadingGallery} className="hidden" />
            </label>
            <div className="flex-1 flex gap-2 min-w-[250px]">
              <input type="text" value={newGalleryUrl} onChange={e => setNewGalleryUrl(e.target.value)} placeholder="or add image URL..." className="flex-1 px-4 py-2 rounded-xl border border-slate-200 text-sm font-mono" />
              <button type="button" onClick={handleAddGalleryImage} className="px-4 py-2 bg-slate-800 text-white rounded-xl text-xs font-bold hover:bg-black transition-colors">
                Add URL
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {galleryImages.map((img, idx) => (
              <div key={idx} className="relative group w-full h-24 rounded-xl border border-slate-200 overflow-hidden">
                <img src={img} alt="Gallery" className="w-full h-full object-cover" />
                <button type="button" onClick={() => setGalleryImages(prev => prev.filter((_, i) => i !== idx))} className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Multiple Destinations Builder */}
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
            <MapPin className="text-red-500" size={20} /> Tour Destinations
          </h2>
          <button type="button" onClick={handleAddDestination} className="flex items-center gap-2 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg">
            <Plus size={14} /> Add Destination
          </button>
        </div>

        <div className="space-y-4">
          {destinations.map((dest, idx) => (
            <div key={idx} className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs font-black uppercase text-blue-600">Destination {idx + 1}</span>
                {destinations.length > 1 && (
                  <button type="button" onClick={() => handleRemoveDestination(idx)} className="text-red-500 text-xs font-bold flex items-center gap-1 hover:underline">
                    <Trash2 size={14} /> Remove
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="text" placeholder="Destination Name (e.g. Sigiriya Lion Rock Citadel)" value={dest.name} onChange={e => handleUpdateDestination(idx, 'name', e.target.value)} className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold bg-white" />
                <input type="text" placeholder="City / Area (e.g. Dambulla)" value={dest.city} onChange={e => handleUpdateDestination(idx, 'city', e.target.value)} className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white" />
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 border border-blue-200 rounded-lg text-xs font-bold cursor-pointer hover:bg-blue-100 transition-colors">
                    {uploadingDestIndex === idx ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                    <span>{uploadingDestIndex === idx ? 'Uploading...' : 'Upload Image'}</span>
                    <input type="file" accept="image/*" onChange={e => handleUploadDestFile(idx, e)} disabled={uploadingDestIndex === idx} className="hidden" />
                  </label>
                  <input type="text" placeholder="or enter Image URL..." value={dest.image} onChange={e => handleUpdateDestination(idx, 'image', e.target.value)} className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-mono bg-white" />
                </div>
                <input type="text" placeholder="Brief destination description..." value={dest.description} onChange={e => handleUpdateDestination(idx, 'description', e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Duration & Pricing */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <h2 className="text-lg font-black text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
            <Calendar className="text-amber-500" size={20} /> Duration & Group Limits
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Days</label>
              <input type="number" min={1} value={days} onChange={e => setDays(Number(e.target.value))} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Nights</label>
              <input type="number" min={0} value={nights} onChange={e => setNights(Number(e.target.value))} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Min People</label>
              <input type="number" min={1} value={minPeople} onChange={e => setMinPeople(Number(e.target.value))} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Max People</label>
              <input type="number" min={1} value={maxPeople} onChange={e => setMaxPeople(Number(e.target.value))} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm" />
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <h2 className="text-lg font-black text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
            <DollarSign className="text-emerald-600" size={20} /> Tour Pricing (LKR)
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Adult Price (LKR) *</label>
              <input type="number" required min={0} value={adultPrice} onChange={e => setAdultPrice(Number(e.target.value))} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-black text-emerald-600" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Child Price (LKR)</label>
              <input type="number" min={0} value={childPrice} onChange={e => setChildPrice(Number(e.target.value))} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold text-slate-700" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Currency</label>
            <input type="text" value={currency} onChange={e => setCurrency(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-mono text-slate-700" />
          </div>
        </div>
      </div>

      {/* 4. Tour Includes & Transport Checkboxes */}
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <h2 className="text-lg font-black text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
          <CheckSquare className="text-blue-600" size={20} /> Tour Inclusions & Transport Options
        </h2>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-3">Tour Includes (Select All Applicable)</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {INCLUDES_OPTIONS.map(item => (
              <label key={item} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${includes.includes(item) ? 'bg-blue-50 border-blue-500 font-bold text-blue-700' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>
                <input type="checkbox" checked={includes.includes(item)} onChange={() => toggleInclude(item)} className="w-4 h-4 text-blue-600 rounded" />
                <span className="text-xs">{item}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-3">Transport Included</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {TRANSPORT_OPTIONS.map(item => (
              <label key={item} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${transports.includes(item) ? 'bg-emerald-50 border-emerald-500 font-bold text-emerald-700' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>
                <input type="checkbox" checked={transports.includes(item)} onChange={() => toggleTransport(item)} className="w-4 h-4 text-emerald-600 rounded" />
                <span className="text-xs">{item}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* 5. Accommodation & Location */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <h2 className="text-lg font-black text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
            <Hotel className="text-indigo-600" size={20} /> Accommodation
          </h2>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Hotel Name</label>
            <input type="text" value={hotelName} onChange={e => setHotelName(e.target.value)} placeholder="e.g. Heritance Kandalama" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Category</label>
              <select value={hotelCategory} onChange={e => setHotelCategory(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold">
                <option value="3 Star">3 Star</option>
                <option value="4 Star">4 Star</option>
                <option value="5 Star">5 Star</option>
                <option value="Boutique Villa">Boutique Villa</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Room Type</label>
              <input type="text" value={roomType} onChange={e => setRoomType(e.target.value)} placeholder="Deluxe Double" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm" />
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <h2 className="text-lg font-black text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
            <MapPin className="text-red-500" size={20} /> Region & Location
          </h2>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">City</label>
              <input type="text" value={city} onChange={e => setCity(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Province</label>
              <input type="text" value={province} onChange={e => setProvince(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Country</label>
              <input type="text" value={country} onChange={e => setCountry(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Google Maps Embed / Location URL</label>
            <input type="text" value={mapUrl} onChange={e => setMapUrl(e.target.value)} placeholder="https://maps.google.com/..." className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs font-mono" />
          </div>
        </div>
      </div>
    </form>
  );
}
