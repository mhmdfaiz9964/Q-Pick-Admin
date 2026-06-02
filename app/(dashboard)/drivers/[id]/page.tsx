"use client";

import React, { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { doc, onSnapshot, updateDoc, serverTimestamp } from 'firebase/firestore';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle, XCircle, FileText, User, Car as CarIcon, MapPin, Wallet, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/contexts/ToastContext';
import { AnimatePresence, motion } from 'framer-motion';

export default function DriverDetails() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const { success, error: toastError, info } = useToast();
  const [driver, setDriver] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [driverTrips, setDriverTrips] = useState<any[]>([]);
  const [loadingTrips, setLoadingTrips] = useState(false);

  // Modals
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectTarget, setRejectTarget] = useState<'account' | string>('account');

  const [showSuspendModal, setShowSuspendModal] = useState(false);
  const [suspendReason, setSuspendReason] = useState('');

  useEffect(() => {
    if (!id) return;
    const unsub = onSnapshot(doc(db, 'users', id), (docSnap) => {
      if (docSnap.exists()) {
        setDriver({ id: docSnap.id, ...docSnap.data() as any });
      }
      setLoading(false);
    });
    return () => unsub();
  }, [id]);

  useEffect(() => {
    if (activeTab === 'trips') {
      fetchTrips();
    }
  }, [activeTab]);

  const fetchTrips = async () => {
    setLoadingTrips(true);
    try {
      const { collection, query, where, orderBy, getDocs } = await import('firebase/firestore');
      const q = query(
        collection(db, 'trips'),
        where('driverId', '==', id),
        orderBy('createdAt', 'desc')
      );
      const snap = await getDocs(q);
      setDriverTrips(snap.docs.map(d => ({ id: d.id, ...d.data() as any })));
    } catch (e) {
      console.error(e);
      // Fallback if index missing
      try {
        const { collection, query, where, getDocs } = await import('firebase/firestore');
        const fallbackQ = query(collection(db, 'trips'), where('driverId', '==', id));
        const fallbackSnap = await getDocs(fallbackQ);
        let trips = fallbackSnap.docs.map(d => ({ id: d.id, ...d.data() as any }));
        trips.sort((a, b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0));
        setDriverTrips(trips);
      } catch (err) {
        console.error(err);
      }
    } finally {
      setLoadingTrips(false);
    }
  };

  const updateAccountStatus = async (status: 'approved' | 'rejected') => {
    try {
      await updateDoc(doc(db, 'users', id), { 
        status,
        rejectionReason: status === 'rejected' ? rejectReason : null,
        updatedAt: serverTimestamp()
      });
      
      success('Success', `Driver account marked as ${status}`);
      setShowRejectModal(false);
      setRejectReason('');

      // Create log
      await fetch('/api/emails/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: driver.personalInfo?.email,
          subject: status === 'approved' ? 'Your Q-Pick Account is Approved' : 'Your Q-Pick Application Update',
          template: status === 'approved' ? 'driver_approved' : 'driver_rejected',
          data: { name: driver.personalInfo?.fullName, reason: rejectReason }
        })
      }).catch(console.error);

    } catch (error) {
      console.error(error);
      toastError('Error', 'Failed to update status');
    }
  };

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
          to: driver.personalInfo?.email,
          subject: 'Your Q-Pick Account Has Been Suspended',
          template: 'account_suspended',
          data: { reason: suspendReason }
        })
      }).catch(console.error);
    } catch(e) {
      toastError('Error', 'Failed to suspend account');
    }
  };

  const updateDocumentStatus = async (docKey: string, status: 'approved' | 'rejected') => {
    if (status === 'rejected') {
      setRejectTarget(docKey);
      setShowRejectModal(true);
      return;
    }
    try {
      await updateDoc(doc(db, 'users', id), {
        [`kycDetails.${docKey}Status`]: 'approved',
        [`kycDetails.${docKey}RejectedReason`]: null
      });
      success('Approved', 'Document approved successfully.');
    } catch(e) {
      toastError('Error', 'Failed to update document.');
    }
  };

  const submitRejection = async () => {
    if (!rejectReason) {
      toastError('Required', 'Please enter a rejection reason.');
      return;
    }
    if (rejectTarget === 'account') {
      await updateAccountStatus('rejected');
    } else if (rejectTarget === 'faceVerification') {
      try {
        await updateDoc(doc(db, 'users', id), {
          faceVerificationStatus: 'rejected',
          faceVerificationRejectedReason: rejectReason
        });
        success('Rejected', 'Face verification rejected.');
        setShowRejectModal(false);
        setRejectReason('');
      } catch(e) {
        toastError('Error', 'Failed to reject face verification.');
      }
    } else {
      try {
        await updateDoc(doc(db, 'users', id), {
          [`kycDetails.${rejectTarget}Status`]: 'rejected',
          [`kycDetails.${rejectTarget}RejectedReason`]: rejectReason
        });
        success('Rejected', 'Document marked as rejected.');
        
        await fetch('/api/emails/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: driver.personalInfo?.email,
            subject: 'Document Rejected',
            template: 'document_rejected',
            data: { documentName: rejectTarget, reason: rejectReason }
          })
        }).catch(console.error);

        setShowRejectModal(false);
        setRejectReason('');
      } catch(e) {
        toastError('Error', 'Failed to reject document');
      }
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading driver details...</div>;
  if (!driver) return <div className="p-8 text-center text-red-500">Driver not found.</div>;

  return (
    <div className="max-w-[1600px] mx-auto pb-12">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/drivers" className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Driver Details</h1>
          <p className="text-slate-500 text-sm">Review profile, documents, and trips.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Left Sidebar Profile */}
        <div className="xl:col-span-1 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 text-center">
            <div className="relative w-24 h-24 mx-auto mb-4">
              <img 
                src={driver.personalInfo?.profileImage || `https://ui-avatars.com/api/?name=${driver.personalInfo?.fullName || 'D'}&background=e2e8f0`} 
                alt="Driver" 
                className="w-full h-full rounded-full object-cover border-4 border-white shadow-lg" 
              />
              <div className={`absolute bottom-0 right-0 w-6 h-6 border-2 border-white rounded-full ${driver.isOnline ? 'bg-emerald-500' : 'bg-slate-400'}`}></div>
            </div>
            <h2 className="text-xl font-bold text-slate-800">{driver.personalInfo?.fullName}</h2>
            <p className="text-sm text-slate-500 mb-4">{driver.personalInfo?.phone}</p>
            
            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
              driver.status === 'approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
              driver.status === 'pending' ? 'bg-orange-50 text-orange-600 border-orange-100' :
              driver.status === 'suspended' ? 'bg-red-50 text-red-600 border-red-100' :
              'bg-red-50 text-red-600 border-red-100'
            }`}>
              {driver.status === 'approved' ? <CheckCircle size={14} /> : (driver.status === 'pending' ? <Clock size={14} /> : <XCircle size={14} />)}
              {driver.status}
            </div>

            {driver.status === 'approved' && (
              <button 
                onClick={() => setShowSuspendModal(true)}
                className="mt-4 w-full py-2 bg-red-50 text-red-600 font-bold text-sm rounded-lg border border-red-100 hover:bg-red-100 transition-colors"
              >
                Suspend Account
              </button>
            )}
            {driver.status === 'suspended' && (
              <button 
                onClick={() => updateAccountStatus('approved')}
                className="mt-4 w-full py-2 bg-emerald-50 text-emerald-600 font-bold text-sm rounded-lg border border-emerald-100 hover:bg-emerald-100 transition-colors"
              >
                Unsuspend Account
              </button>
            )}
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50">
              <h3 className="font-bold text-slate-800 text-sm">Quick Stats</h3>
            </div>
            <div className="p-4 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-500">Total Trips</span>
                <span className="font-bold text-slate-800">{driver.stats?.totalTrips || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-500">Rating</span>
                <span className="font-bold text-slate-800 flex items-center gap-1">
                  <Star size={14} className="text-yellow-500 fill-yellow-500" />
                  {driver.stats?.rating?.toFixed(1) || '0.0'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-500">Wallet</span>
                <span className="font-bold text-emerald-600">Rs. {driver.walletBalance?.balance || 0}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Main Content */}
        <div className="xl:col-span-3">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden min-h-[600px]">
            {/* Tabs */}
            <div className="flex border-b border-slate-200 bg-slate-50/50 px-2 pt-2 overflow-x-auto custom-scrollbar">
              {['overview', 'documents', 'trips', 'wallet'].map((tab) => (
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
                        <p className="font-bold text-slate-800">{driver.personalInfo?.fullName}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 mb-1">NIC Number</p>
                        <p className="font-bold text-slate-800">{driver.personalInfo?.nicNumber}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Email Address</p>
                        <p className="font-bold text-slate-800">{driver.personalInfo?.email || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Date of Birth</p>
                        <p className="font-bold text-slate-800">{driver.personalInfo?.dateOfBirth}</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                      <CarIcon size={16} /> Vehicle Details
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-slate-50 p-5 rounded-xl border border-slate-100">
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Vehicle Type</p>
                        <p className="font-bold text-slate-800">{driver.vehicleTypeName}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Vehicle Model</p>
                        <p className="font-bold text-slate-800">{driver.vehicleDetails?.vehicleModel}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Registration No</p>
                        <p className="font-bold text-slate-800">{driver.vehicleDetails?.vehicleNumber}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Year</p>
                        <p className="font-bold text-slate-800">{driver.vehicleDetails?.vehicleYear || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Color</p>
                        <p className="font-bold text-slate-800">{driver.vehicleDetails?.vehicleColor || 'N/A'}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'documents' && (
                <div>
                  {/* Face Verification Section */}
                  <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                    <ShieldAlert size={16} /> Face Verification
                  </h3>
                  <div className={`mb-8 border rounded-xl overflow-hidden ${
                    driver.faceVerificationStatus === 'verified' ? 'border-emerald-200' :
                    driver.faceVerificationStatus === 'manual_review' ? 'border-amber-200' :
                    driver.faceVerificationStatus === 'approved' ? 'border-emerald-200' :
                    driver.faceVerificationStatus === 'rejected' ? 'border-red-200' :
                    'border-slate-200'
                  }`}>
                    <div className={`p-4 border-b flex items-center justify-between ${
                      driver.faceVerificationStatus === 'verified' ? 'bg-emerald-50 border-emerald-100' :
                      driver.faceVerificationStatus === 'manual_review' ? 'bg-amber-50 border-amber-100' :
                      driver.faceVerificationStatus === 'approved' ? 'bg-emerald-50 border-emerald-100' :
                      driver.faceVerificationStatus === 'rejected' ? 'bg-red-50 border-red-100' :
                      'bg-slate-50 border-slate-100'
                    }`}>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-sm text-slate-800">Face Verification</span>
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          driver.faceVerificationStatus === 'verified' ? 'bg-emerald-100 text-emerald-700' :
                          driver.faceVerificationStatus === 'manual_review' ? 'bg-amber-100 text-amber-700' :
                          driver.faceVerificationStatus === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                          driver.faceVerificationStatus === 'rejected' ? 'bg-red-100 text-red-700' :
                          driver.faceVerificationStatus === 'skipped' ? 'bg-slate-100 text-slate-600' :
                          'bg-slate-100 text-slate-500'
                        }`}>
                          {driver.faceVerificationStatus || 'Not Started'}
                        </span>
                        {driver.faceVerificationAttempts > 0 && (
                          <span className="text-[10px] text-slate-500">({driver.faceVerificationAttempts} attempt{driver.faceVerificationAttempts !== 1 ? 's' : ''})</span>
                        )}
                      </div>
                      {(driver.faceVerificationStatus === 'manual_review' || driver.faceVerificationStatus === 'verified') && (
                        <div className="flex items-center gap-2">
                          {driver.faceVerificationStatus !== 'approved' && (
                            <button
                              onClick={async () => {
                                try {
                                  await updateDoc(doc(db, 'users', id), { faceVerificationStatus: 'approved' });
                                  success('Approved', 'Face verification approved.');
                                } catch(e) { toastError('Error', 'Failed to update.'); }
                              }}
                              className="px-3 py-1 text-[10px] font-bold uppercase bg-emerald-50 text-emerald-600 rounded hover:bg-emerald-100 border border-emerald-100"
                            >
                              Approve
                            </button>
                          )}
                          {driver.faceVerificationStatus !== 'rejected' && (
                            <button
                              onClick={() => { setRejectTarget('faceVerification'); setShowRejectModal(true); }}
                              className="px-3 py-1 text-[10px] font-bold uppercase bg-red-50 text-red-600 rounded hover:bg-red-100 border border-red-100"
                            >
                              Reject
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      {driver.faceVerificationUrl ? (
                        <div className="flex flex-col items-center">
                          {driver.faceVerificationUrl.includes('.mov') || driver.faceVerificationUrl.includes('.mp4') ? (
                            <video
                              src={driver.faceVerificationUrl}
                              controls
                              className="w-full max-w-md rounded-lg border border-slate-200"
                              style={{ maxHeight: 300 }}
                            />
                          ) : (
                            <img
                              src={driver.faceVerificationUrl}
                              alt="Face Verification"
                              className="w-full max-w-md rounded-lg border border-slate-200 object-cover"
                              style={{ maxHeight: 300 }}
                            />
                          )}
                        </div>
                      ) : (
                        <p className="text-sm text-slate-400 text-center py-6">No face verification media uploaded</p>
                      )}
                      {driver.faceVerificationFailedReason && (
                        <div className="mt-3 p-3 bg-amber-50 rounded-lg border border-amber-100">
                          <p className="text-xs font-bold text-amber-800 mb-1">Failure Reason:</p>
                          <p className="text-xs text-amber-700">{driver.faceVerificationFailedReason}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
                    <FileText size={16} /> KYC Documents
                  </h3>
                  
                  {driver.status === 'pending' && (
                    <div className="mb-6 p-4 bg-orange-50 border border-orange-100 rounded-xl flex items-start justify-between">
                      <div className="flex gap-3">
                        <ShieldAlert className="text-orange-500 mt-0.5" size={20} />
                        <div>
                          <h4 className="font-bold text-orange-800">Action Required</h4>
                          <p className="text-sm text-orange-600 mt-1">Review the documents below to approve or reject this driver.</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => { setRejectTarget('account'); setShowRejectModal(true); }} className="px-4 py-2 bg-white text-red-600 font-bold text-sm rounded-lg border border-red-200 hover:bg-red-50">Reject Account</button>
                        <button onClick={() => updateAccountStatus('approved')} className="px-4 py-2 bg-emerald-600 text-white font-bold text-sm rounded-lg hover:bg-emerald-700 shadow-sm">Approve Driver</button>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[
                      { key: 'nicFront', label: 'NIC Front', url: driver.kycDetails?.nicFrontImage || driver.kycDetails?.nicFront },
                      { key: 'nicBack', label: 'NIC Back', url: driver.kycDetails?.nicBackImage || driver.kycDetails?.nicBack },
                      { key: 'license', label: 'Driving License', url: driver.kycDetails?.licenseImage || driver.driverDetails?.licenseDoc },
                      { key: 'signature', label: 'Signature', url: driver.kycDetails?.signatureUri },
                    ].map((docItem, idx) => {
                      const docStatus = driver.kycDetails?.[`${docItem.key}Status`] || 'pending';
                      const docRejectReason = driver.kycDetails?.[`${docItem.key}RejectedReason`];
                      
                      return (
                        <div key={idx} className="border border-slate-200 rounded-xl overflow-hidden group">
                          <div className="bg-slate-50 p-3 border-b border-slate-200 flex justify-between items-center">
                            <div className="flex items-center gap-2">
                              <p className="font-bold text-sm text-slate-800">{docItem.label}</p>
                              {docStatus === 'approved' && <CheckCircle size={14} className="text-emerald-500" />}
                              {docStatus === 'rejected' && <XCircle size={14} className="text-red-500" />}
                            </div>
                            <div className="flex items-center gap-1">
                              {docStatus !== 'approved' && (
                                <button onClick={() => updateDocumentStatus(docItem.key, 'approved')} className="px-2 py-1 text-[10px] font-bold uppercase bg-emerald-50 text-emerald-600 rounded hover:bg-emerald-100">Approve</button>
                              )}
                              {docStatus !== 'rejected' && (
                                <button onClick={() => updateDocumentStatus(docItem.key, 'rejected')} className="px-2 py-1 text-[10px] font-bold uppercase bg-red-50 text-red-600 rounded hover:bg-red-100">Reject</button>
                              )}
                            </div>
                          </div>
                          <div className="h-48 bg-slate-100 relative flex items-center justify-center">
                            {docItem.url ? (
                              <img src={docItem.url} alt={docItem.label} className="w-full h-full object-cover cursor-pointer hover:opacity-90 transition-opacity" />
                            ) : (
                              <p className="text-slate-400 text-sm">Not uploaded</p>
                            )}
                          </div>
                          {docStatus === 'rejected' && docRejectReason && (
                            <div className="p-2 bg-red-50 border-t border-red-100 text-xs text-red-600 font-medium">
                              Rejected: {docRejectReason}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              
              {activeTab === 'trips' && (
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-slate-800">Trip History</h3>
                  </div>
                  {loadingTrips ? (
                    <div className="py-12 text-center text-slate-500">Loading trips...</div>
                  ) : driverTrips.length === 0 ? (
                    <div className="py-12 text-center text-slate-500">No trips found for this driver.</div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 text-sm text-slate-500">
                            <th className="pb-3 font-medium">Trip ID</th>
                            <th className="pb-3 font-medium">Date</th>
                            <th className="pb-3 font-medium">Status</th>
                            <th className="pb-3 font-medium">Customer</th>
                            <th className="pb-3 font-medium text-right">Amount</th>
                          </tr>
                        </thead>
                        <tbody>
                          {driverTrips.map(trip => (
                            <tr key={trip.id} className="border-b border-slate-100 last:border-0">
                              <td className="py-4 text-sm font-medium text-slate-800">#{trip.id.substring(0,8)}</td>
                              <td className="py-4 text-sm text-slate-600">
                                {trip.createdAt?.toDate ? trip.createdAt.toDate().toLocaleDateString() : 'Recent'}
                              </td>
                              <td className="py-4">
                                <span className={`px-2 py-1 text-xs font-bold uppercase rounded-full ${
                                  trip.status === 'completed' ? 'bg-emerald-50 text-emerald-600' :
                                  trip.status === 'cancelled' ? 'bg-red-50 text-red-600' :
                                  'bg-amber-50 text-amber-600'
                                }`}>
                                  {trip.status}
                                </span>
                              </td>
                              <td className="py-4 text-sm text-slate-600">{trip.customerName || 'Customer'}</td>
                              <td className="py-4 text-sm font-bold text-slate-800 text-right">
                                Rs {trip.totalAmount || 0}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'wallet' && (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-4">
                    <Clock size={24} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800">Coming Soon</h3>
                  <p className="text-slate-500 mt-2 max-w-sm">This detailed view is being populated with data. Check back later.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Reject Modal */}
      <AnimatePresence>
        {showRejectModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
              <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                <h3 className="font-bold text-slate-800">
                  {rejectTarget === 'account' ? 'Reject Driver Account' : `Reject Document`}
                </h3>
                <button onClick={() => setShowRejectModal(false)} className="text-slate-400 hover:text-slate-600">
                  <XCircle size={20} />
                </button>
              </div>
              <div className="p-4">
                <label className="block text-sm font-bold text-slate-700 mb-2">Rejection Reason</label>
                <textarea 
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:border-blue-500"
                  rows={4}
                  placeholder="Explain why this was rejected..."
                ></textarea>
                <p className="text-xs text-slate-500 mt-2">This reason will be sent to the driver via push notification and email.</p>
              </div>
              <div className="p-4 border-t border-slate-100 flex justify-end gap-2 bg-slate-50">
                <button onClick={() => setShowRejectModal(false)} className="px-4 py-2 text-sm font-bold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50">Cancel</button>
                <button onClick={submitRejection} className="px-4 py-2 text-sm font-bold text-white bg-red-600 rounded-lg hover:bg-red-700">Confirm Reject</button>
              </div>
            </motion.div>
          </div>
        )}

        {showSuspendModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
              <div className="p-4 border-b border-slate-100 bg-red-50 flex justify-between items-center">
                <h3 className="font-bold text-red-800 flex items-center gap-2">
                  <ShieldAlert size={18} /> Suspend Account
                </h3>
                <button onClick={() => setShowSuspendModal(false)} className="text-red-400 hover:text-red-600">
                  <XCircle size={20} />
                </button>
              </div>
              <div className="p-4">
                <p className="text-sm text-slate-600 mb-4">Suspending this account will immediately log the user out and prevent them from requesting or accepting trips.</p>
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

function Star(props: any) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>; }
function Clock(props: any) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>; }
