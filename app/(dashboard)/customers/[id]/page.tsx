"use client";

import React, { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, User, Navigation, CreditCard, Ban, ShieldAlert, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/contexts/ToastContext';
import { AnimatePresence, motion } from 'framer-motion';
import { serverTimestamp } from 'firebase/firestore';

export default function CustomerDetails() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const [customer, setCustomer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const { success, error: toastError } = useToast();

  const [showSuspendModal, setShowSuspendModal] = useState(false);
  const [suspendReason, setSuspendReason] = useState('');

  const handleSuspend = async () => {
    if (!suspendReason) {
      toastError('Required', 'Please provide a suspension reason.');
      return;
    }
    try {
      await updateDoc(doc(db, 'users', id), { 
        status: 'suspended',
        suspensionReason: suspendReason,
        suspendedAt: serverTimestamp()
      });
      success('Suspended', 'Account has been suspended.');
      setShowSuspendModal(false);
      setSuspendReason('');
      
      await fetch('/api/emails/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: customer.email,
          subject: 'Your Q-Pick Account Has Been Suspended',
          template: 'account_suspended',
          data: { reason: suspendReason }
        })
      }).catch(console.error);
    } catch(e) {
      toastError('Error', 'Failed to suspend account');
    }
  };

  const handleUnsuspend = async () => {
    try {
      await updateDoc(doc(db, 'users', id), { 
        status: 'approved',
        suspensionReason: null,
      });
      success('Unsuspended', 'Account has been restored.');
    } catch(e) {
      toastError('Error', 'Failed to unsuspend account');
    }
  };

  useEffect(() => {
    if (!id) return;
    const unsub = onSnapshot(doc(db, 'users', id), (docSnap) => {
      if (docSnap.exists()) {
        setCustomer({ id: docSnap.id, ...docSnap.data() as any });
      }
      setLoading(false);
    });
    return () => unsub();
  }, [id]);

  if (loading) return <div className="p-8 text-center text-slate-500">Loading customer details...</div>;
  if (!customer) return <div className="p-8 text-center text-red-500">Customer not found.</div>;

  return (
    <div className="max-w-[1600px] mx-auto pb-12">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <Link href="/customers" className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Customer Details</h1>
            <p className="text-slate-500 text-sm">Review profile and ride history.</p>
          </div>
        </div>
        <div>
          {customer.status === 'suspended' ? (
            <button onClick={handleUnsuspend} className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-lg text-sm font-bold hover:bg-emerald-100 transition-colors">
              <CheckCircle size={16} /> Unsuspend Account
            </button>
          ) : (
            <button onClick={() => setShowSuspendModal(true)} className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg text-sm font-bold hover:bg-red-100 transition-colors">
              <Ban size={16} /> Suspend Account
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Left Sidebar Profile */}
        <div className="xl:col-span-1 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 text-center">
            <div className="relative w-24 h-24 mx-auto mb-4">
              <img 
                src={customer.profileImage || `https://ui-avatars.com/api/?name=${customer.fullName || 'User'}&background=e2e8f0`} 
                alt="Customer" 
                className="w-full h-full rounded-full object-cover border-4 border-white shadow-lg" 
              />
            </div>
            <h2 className="text-xl font-bold text-slate-800">{customer.fullName}</h2>
            <p className="text-sm text-slate-500 mb-4">{customer.phone}</p>
            
            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
              customer.currentTripId ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-slate-100 text-slate-500 border-slate-200'
            }`}>
              {customer.currentTripId ? <Navigation size={14} /> : <User size={14} />}
              {customer.currentTripId ? 'On Trip' : 'Active'}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50">
              <h3 className="font-bold text-slate-800 text-sm">Customer Stats</h3>
            </div>
            <div className="p-4 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-500">Total Rides</span>
                <span className="font-bold text-slate-800">{customer.stats?.totalTrips || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-500">Total Spent</span>
                <span className="font-bold text-emerald-600">Rs. {customer.stats?.totalSpent || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-500">Avg Rating</span>
                <span className="font-bold text-slate-800 flex items-center gap-1">
                  ⭐ {customer.stats?.rating?.toFixed(1) || '0.0'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Main Content */}
        <div className="xl:col-span-3">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden min-h-[500px]">
            {/* Tabs */}
            <div className="flex border-b border-slate-200 bg-slate-50/50 px-2 pt-2 overflow-x-auto custom-scrollbar">
              {['overview', 'ride history', 'payments'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-3 text-sm font-bold capitalize transition-colors border-b-2 whitespace-nowrap ${
                    activeTab === tab 
                      ? 'border-blue-600 text-blue-600' 
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="p-6">
              {activeTab === 'overview' && (
                <div className="space-y-8">
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                      <User size={16} /> Personal Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-5 rounded-xl border border-slate-100">
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Full Name</p>
                        <p className="font-bold text-slate-800">{customer.fullName}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Phone Number</p>
                        <p className="font-bold text-slate-800">{customer.phone}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Email Address</p>
                        <p className="font-bold text-slate-800">{customer.email || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Joined Date</p>
                        <p className="font-bold text-slate-800">
                          {customer.createdAt?.seconds 
                            ? new Date(customer.createdAt.seconds * 1000).toLocaleDateString()
                            : 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              {(activeTab === 'ride history' || activeTab === 'payments') && (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-4">
                    <Navigation size={24} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800">Coming Soon</h3>
                  <p className="text-slate-500 mt-2 max-w-sm">This detailed view is being populated with data. Check back later.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showSuspendModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
              <div className="p-4 border-b border-slate-100 bg-red-50 flex justify-between items-center">
                <h3 className="font-bold text-red-800 flex items-center gap-2">
                  <ShieldAlert size={18} /> Suspend Customer Account
                </h3>
                <button onClick={() => setShowSuspendModal(false)} className="text-red-400 hover:text-red-600">
                  <XCircle size={20} />
                </button>
              </div>
              <div className="p-4">
                <p className="text-sm text-slate-600 mb-4">Suspending this account will prevent the customer from requesting new trips.</p>
                <label className="block text-sm font-bold text-slate-700 mb-2">Suspension Reason</label>
                <textarea 
                  value={suspendReason}
                  onChange={(e) => setSuspendReason(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:border-red-500"
                  rows={4}
                  placeholder="Reason for suspension..."
                ></textarea>
              </div>
              <div className="p-4 border-t border-slate-100 flex justify-end gap-2 bg-slate-50">
                <button onClick={() => setShowSuspendModal(false)} className="px-4 py-2 text-sm font-bold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50">Cancel</button>
                <button onClick={handleSuspend} className="px-4 py-2 text-sm font-bold text-white bg-red-600 rounded-lg hover:bg-red-700">Confirm Suspend</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CheckCircle(props: any) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>; }
