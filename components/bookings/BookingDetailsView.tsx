"use client";

import React, { useEffect, useState, use } from 'react';
import { db } from '@/lib/firebaseConfig';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { ArrowLeft, Phone, MessageSquare, Calendar, User, DollarSign, MapPin, Printer, CheckCircle, XCircle, FileText } from 'lucide-react';
import Link from 'next/link';

export default function BookingDetailsView({ bookingId }: { bookingId: string }) {
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('pending');
  const [adminNotes, setAdminNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const snap = await getDoc(doc(db, 'bookings', bookingId));
        if (snap.exists()) {
          const data = snap.data();
          setBooking({ id: snap.id, ...data });
          setStatus(data.status || 'pending');
          setAdminNotes(data.adminNotes || '');
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchBooking();
  }, [bookingId]);

  const handleUpdateStatus = async (newStatus: string) => {
    setSaving(true);
    try {
      await updateDoc(doc(db, 'bookings', bookingId), {
        status: newStatus,
        adminNotes,
        updatedAt: serverTimestamp(),
      });
      setStatus(newStatus);
      setBooking((prev: any) => ({ ...prev, status: newStatus, adminNotes }));
      alert(`Booking status updated to "${newStatus.toUpperCase()}"!`);
    } catch (e: any) {
      alert("Failed to update status: " + e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500 font-bold">Loading booking details...</div>;
  }

  if (!booking) {
    return <div className="p-8 text-center text-red-500 font-bold">Booking request not found.</div>;
  }

  const cleanPhone = (phoneStr?: string) => (phoneStr || '').replace(/[^0-9]/g, '');
  const backLink = booking.bookingType === 'activity' ? '/activities/bookings' : '/tours/bookings';

  return (
    <div className="max-w-[1400px] mx-auto pb-16 space-y-8">
      {/* Top Bar */}
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <Link href={backLink} className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 hover:bg-slate-200 transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-black text-slate-800">
              Booking #{booking.bookingNo || booking.id}
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              Submitted on {booking.createdAt?.seconds ? new Date(booking.createdAt.seconds * 1000).toLocaleString() : 'N/A'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select 
            value={status} 
            onChange={e => setStatus(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold text-slate-800"
          >
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="ongoing">Ongoing</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="rejected">Rejected</option>
          </select>

          <button 
            onClick={() => handleUpdateStatus(status)} 
            disabled={saving}
            className="px-5 py-2.5 bg-blue-600 text-white font-bold rounded-xl text-sm hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {saving ? 'Updating...' : 'Update Status'}
          </button>

          <button 
            onClick={() => window.print()}
            className="p-2.5 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-colors"
            title="Print Booking"
          >
            <Printer size={18} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Customer & Package Info */}
        <div className="lg:col-span-2 space-y-8">
          {/* Customer Information */}
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <h2 className="text-lg font-black text-slate-800 border-b border-slate-100 pb-3 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <User className="text-blue-600" size={20} /> Customer Information
              </span>
              <div className="flex items-center gap-2">
                {booking.mobile ? (
                  <>
                    <a 
                      href={`tel:${booking.mobile}`} 
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg text-xs font-bold hover:bg-emerald-100 transition-colors"
                    >
                      <Phone size={14} /> Call
                    </a>
                    <a 
                      href={`https://wa.me/${cleanPhone(booking.mobile)}`} 
                      target="_blank" 
                      rel="noreferrer"
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-600 rounded-lg text-xs font-bold hover:bg-green-100 transition-colors"
                    >
                      <MessageSquare size={14} /> WhatsApp
                    </a>
                  </>
                ) : null}
              </div>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <p className="text-xs font-bold text-slate-400">Full Name</p>
                <p className="text-base font-bold text-slate-800 mt-1">{booking.customerName || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400">Email Address</p>
                <p className="text-base font-medium text-slate-700 mt-1">{booking.email || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400">Primary Mobile</p>
                <p className="text-base font-mono font-bold text-blue-600 mt-1">{booking.mobile || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400">Additional Contact Number</p>
                <p className="text-base font-mono font-medium text-slate-700 mt-1">{booking.additionalMobile || 'None provided'}</p>
              </div>
            </div>

            {booking.notes ? (
              <div className="p-4 bg-amber-50 rounded-xl border border-amber-200">
                <p className="text-xs font-bold text-amber-800 uppercase tracking-wider mb-1">Customer Special Notes</p>
                <p className="text-sm text-amber-900 leading-relaxed">{booking.notes}</p>
              </div>
            ) : null}
          </div>

          {/* Package Details */}
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <h2 className="text-lg font-black text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
              <FileText className="text-blue-600" size={20} /> Selected Package Details
            </h2>

            <div className="flex flex-col sm:flex-row gap-6 items-start">
              <div className="w-full sm:w-48 h-36 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex-shrink-0">
                <img 
                  src={booking.coverImage || booking.image || 'https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?q=80&w=400&auto=format&fit=crop'} 
                  alt={booking.packageTitle}
                  className="w-full h-full object-cover" 
                />
              </div>
              <div className="space-y-3 flex-1">
                <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-600 text-[10px] font-black uppercase border border-blue-200">
                  {booking.bookingType?.toUpperCase() || 'TOUR'}
                </span>
                <h3 className="text-xl font-black text-slate-800">{booking.packageTitle || booking.title || 'Package'}</h3>
                <p className="text-xs text-slate-500 font-medium flex items-center gap-1">
                  <MapPin size={14} className="text-red-500" /> {booking.location || booking.destination || 'Sri Lanka'}
                </p>
                <div className="flex gap-4 pt-2 border-t border-slate-100 text-xs font-bold text-slate-700">
                  <span>Duration: {booking.duration || 'Full Day'}</span>
                  <span>Adults: {booking.adults || 1}</span>
                  <span>Children: {booking.children || 0}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Summary & Actions */}
        <div className="space-y-8">
          {/* Booking Summary Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
            <h2 className="text-base font-black text-slate-800 border-b border-slate-100 pb-3">
              Booking Summary
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Travel Date</span>
                <span className="font-bold text-slate-800 flex items-center gap-1">
                  <Calendar size={14} className="text-amber-500" /> {booking.travelDate || 'TBD'}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Number of Guests</span>
                <span className="font-bold text-slate-800">{(booking.adults || 1) + (booking.children || 0)} Guests</span>
              </div>
              <div className="flex justify-between text-slate-600 pt-3 border-t border-slate-100">
                <span className="font-bold text-slate-800">Total Fare</span>
                <span className="font-black text-xl text-emerald-600">LKR {Number(booking.totalAmount || booking.price || 0).toLocaleString()}</span>
              </div>
            </div>

            {/* Quick Action Approval */}
            <div className="space-y-2 pt-4 border-t border-slate-100">
              <button 
                onClick={() => handleUpdateStatus('confirmed')}
                className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-600 text-white font-black rounded-xl text-sm hover:bg-emerald-700 shadow-md transition-all"
              >
                <CheckCircle size={18} /> Approve Booking
              </button>
              <button 
                onClick={() => handleUpdateStatus('rejected')}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-red-50 text-red-600 font-bold rounded-xl text-sm hover:bg-red-100 transition-colors"
              >
                <XCircle size={18} /> Reject Booking
              </button>
            </div>
          </div>

          {/* Admin Internal Notes */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-base font-black text-slate-800 border-b border-slate-100 pb-3">
              Admin Internal Notes
            </h2>
            <textarea 
              rows={4}
              value={adminNotes}
              onChange={e => setAdminNotes(e.target.value)}
              placeholder="Add private staff notes regarding payments, hotel confirmations, or guide assignments..."
              className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-blue-500"
            />
            <button 
              onClick={() => handleUpdateStatus(status)}
              disabled={saving}
              className="w-full py-2.5 bg-slate-800 text-white text-xs font-bold rounded-xl hover:bg-black transition-colors"
            >
              Save Admin Notes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
