"use client";

import React, { useEffect, useState } from 'react';
import { db, auth } from '@/lib/firebaseConfig';
import { doc, onSnapshot, updateDoc, serverTimestamp } from 'firebase/firestore';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/contexts/ToastContext';
import { AnimatePresence, motion } from 'framer-motion';
import { validateDriverReadiness } from '@/lib/driverValidation';
import { useAuth } from '../../../../contexts/AuthContext'; // assuming we need adminId

// Import Tabs
import OverviewTab from './components/OverviewTab';
import PersonalDetailsTab from './components/PersonalDetailsTab';
import AddressNicTab from './components/AddressNicTab';
import VeteranDetailsTab from './components/VeteranDetailsTab';
import DriverLicenseTab from './components/DriverLicenseTab';
import VehicleDetailsTab from './components/VehicleDetailsTab';
import BankDetailsTab from './components/BankDetailsTab';
import EmergencyTab from './components/EmergencyTab';
import DocumentsTab from './components/DocumentsTab';
import TripsTab from './components/TripsTab';
import WalletTab from './components/WalletTab';
import RatingsTab from './components/RatingsTab';
import ActivityLogsTab from './components/ActivityLogsTab';

export default function DriverDetails() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const { success, error: toastError, info } = useToast();
  const { user: adminUser } = useAuth(); // getting admin user for API calls
  
  const [driver, setDriver] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Overview');
  const [driverTrips, setDriverTrips] = useState<any[]>([]);
  const [loadingTrips, setLoadingTrips] = useState(false);

  // Modals
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectTarget, setRejectTarget] = useState<'account' | string>('account');

  const [showSuspendModal, setShowSuspendModal] = useState(false);
  const [suspendReason, setSuspendReason] = useState('');

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Approval/Rejection Loading State
  const [isUpdatingDoc, setIsUpdatingDoc] = useState(false);

  // Approval Modal
  const [approveConfirmOpen, setApproveConfirmOpen] = useState(false);
  const [selectedDocKey, setSelectedDocKey] = useState<string | null>(null);

  const TABS = [
    'Overview', 'Personal Details', 'Address & NIC', 'Veteran Details', 
    'Driver License', 'Vehicle Details', 'Bank Details', 'Emergency & Declaration', 
    'Documents', 'Trips', 'Wallet', 'Ratings', 'Activity Logs'
  ];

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
    if (activeTab === 'Trips') {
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
      // Fallback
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

  // --- APPROVAL LOGIC ---
  const { ready: isReadyToApprove, missing: missingItems } = driver ? validateDriverReadiness(driver) : { ready: false, missing: [] };

  const handleApproveDriver = async () => {
    if (!isReadyToApprove) {
      toastError('Cannot Approve', 'Please resolve all missing items before approving.');
      return;
    }
    try {
      const res = await fetch('/api/drivers/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          driverId: id, 
          adminId: adminUser?.uid || auth.currentUser?.uid, 
          adminName: adminUser?.displayName || auth.currentUser?.displayName || 'Admin' 
        })
      });
      const data = await res.json();
      if (res.ok) {
        success('Success', 'Driver account approved successfully');
      } else {
        toastError('Approval Failed', data.error || 'Failed to approve driver');
      }
    } catch (error) {
      toastError('Error', 'Network error while approving driver');
    }
  };

  const handleSuspend = async () => {
    // ... logic remains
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
    } catch(e) {
      toastError('Error', 'Failed to suspend account');
    }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      const { deleteDoc } = await import('firebase/firestore');
      await deleteDoc(doc(db, 'users', id));
      success('Deleted', 'Driver has been completely removed.');
      setShowDeleteModal(false);
      router.push('/drivers');
    } catch(e) {
      console.error(e);
      toastError('Error', 'Failed to delete driver account');
    } finally {
      setDeleteLoading(false);
    }
  };

  const updateDocumentStatus = async (docKey: string, status: 'approved' | 'rejected', reason?: string) => {
    if (status === 'rejected' && !reason) {
      setRejectTarget(docKey);
      setShowRejectModal(true);
      return;
    }
    if (isUpdatingDoc) return;
    setIsUpdatingDoc(true);
    try {
      const res = await fetch('/api/drivers/update-doc-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          driverId: id, 
          adminId: adminUser?.uid || auth.currentUser?.uid, 
          docKey, 
          status,
          reason: reason || ''
        })
      });
      const data = await res.json();
      if (res.ok) {
        success('Success', `Document ${status} successfully.`);
        if (data.driverStatusAutoReverted) {
          info('Status Reverted', 'Driver status was automatically reverted to Pending Verification.');
        }
        if (status === 'approved') setApproveConfirmOpen(false);
        if (status === 'rejected') setShowRejectModal(false);
        setSelectedDocKey(null);
        setRejectReason('');
      } else {
        toastError('Error', data.error || 'Failed to update document.');
      }
    } catch(e) {
      toastError('Error', 'Failed to update document.');
    } finally {
      setIsUpdatingDoc(false);
    }
  };

  const openApproveConfirm = (docKey: string) => {
    setSelectedDocKey(docKey);
    setApproveConfirmOpen(true);
  };

  const confirmApprove = async () => {
    if (!selectedDocKey) return;
    await updateDocumentStatus(selectedDocKey, 'approved');
  };

  const submitRejection = async () => {
    if (!rejectReason) {
      toastError('Required', 'Please enter a rejection reason.');
      return;
    }
    if (isUpdatingDoc) return;
    
    try {
      if (rejectTarget === 'account') {
        setIsUpdatingDoc(true);
        const res = await fetch('/api/drivers/reject', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            driverId: id, 
            adminId: adminUser?.uid || auth.currentUser?.uid, 
            reason: rejectReason 
          })
        });
        if (res.ok) {
          success('Rejected', 'Driver account rejected.');
          setShowRejectModal(false);
          setRejectReason('');
        } else {
          toastError('Error', 'Failed to reject driver account.');
        }
        setIsUpdatingDoc(false);
      } else {
        // Calls updateDocumentStatus which sets isUpdatingDoc
        await updateDocumentStatus(rejectTarget, 'rejected', rejectReason);
      }
    } catch(e) {
      toastError('Error', 'Network error while rejecting');
      setIsUpdatingDoc(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading driver details...</div>;
  if (!driver) return <div className="p-8 text-center text-red-500">Driver not found.</div>;

  if (process.env.NODE_ENV === "development") {
    console.log("Driver Details Data:", driver);
  }

  return (
    <div className="w-full max-w-none pb-12 flex flex-col xl:flex-row gap-8 px-4 sm:px-6 lg:px-8">
      
      {/* Left Sidebar Layout for Tabs */}
      <div className="xl:w-[280px] shrink-0 flex flex-col gap-6 xl:sticky xl:top-6 self-start">
        <Link href="/drivers" className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition font-medium w-max px-4 py-2 bg-white rounded-xl border border-slate-200 shadow-sm">
          <ArrowLeft size={18} /> Back to Drivers
        </Link>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
           <div className="p-4 border-b border-slate-100 bg-slate-50">
             <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Driver Menu</h2>
           </div>
           <div className="flex flex-col py-2">
             {TABS.map((tab) => (
               <button
                 key={tab}
                 onClick={() => setActiveTab(tab)}
                 className={`px-6 py-3 text-sm font-bold text-left transition-colors border-l-4 ${
                   activeTab === tab 
                     ? 'border-blue-600 bg-blue-50 text-blue-700' 
                     : 'border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                 }`}
               >
                 {tab}
               </button>
             ))}
           </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 bg-slate-50/50 rounded-3xl min-h-[800px]">
        
        {/* Warning Banner if Not Ready */}
        {driver.status === 'pending' && !isReadyToApprove && (
          <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-2xl flex items-center gap-3 text-orange-800">
            <AlertCircle className="text-orange-600 shrink-0" size={24} />
            <div>
              <p className="font-bold">Required Documents Missing or Pending</p>
              <p className="text-sm text-orange-700">You cannot approve this driver until NIC, Driving License, and Signature are fully approved.</p>
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div 
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {activeTab === 'Overview' && <OverviewTab driver={driver} trips={driverTrips} onApprove={handleApproveDriver} onReject={() => { setRejectTarget('account'); setShowRejectModal(true); }} onSuspend={() => setShowSuspendModal(true)} onDelete={() => setShowDeleteModal(true)} missingItems={missingItems} isReadyToApprove={isReadyToApprove} setActiveTab={setActiveTab} />}
            {activeTab === 'Personal Details' && <PersonalDetailsTab driver={driver} />}
            {activeTab === 'Address & NIC' && <AddressNicTab driver={driver} onApproveDoc={openApproveConfirm} onRejectDoc={updateDocumentStatus} />}
            {activeTab === 'Veteran Details' && <VeteranDetailsTab driver={driver} />}
            {activeTab === 'Driver License' && <DriverLicenseTab driver={driver} onApproveDoc={openApproveConfirm} onRejectDoc={updateDocumentStatus} />}
            {activeTab === 'Vehicle Details' && <VehicleDetailsTab driver={driver} onApproveDoc={openApproveConfirm} onRejectDoc={updateDocumentStatus} />}
            {activeTab === 'Bank Details' && <BankDetailsTab driver={driver} />}
            {activeTab === 'Emergency & Declaration' && <EmergencyTab driver={driver} />}
            {activeTab === 'Documents' && <DocumentsTab driver={driver} onApproveDoc={openApproveConfirm} onRejectDoc={updateDocumentStatus} />}
            {activeTab === 'Trips' && <TripsTab trips={driverTrips} loading={loadingTrips} />}
            {activeTab === 'Wallet' && <WalletTab driver={driver} />}
            {activeTab === 'Ratings' && <RatingsTab driver={driver} />}
            {activeTab === 'Activity Logs' && <ActivityLogsTab driver={driver} />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Modals */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-800">
                Reject {rejectTarget === 'account' ? 'Driver Account' : 'Document'}
              </h3>
              <p className="text-slate-500 text-sm mt-1">Please provide a reason for rejection. This will be visible to the driver.</p>
            </div>
            <div className="p-6">
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                disabled={isUpdatingDoc}
                className="w-full border border-slate-200 rounded-xl p-4 min-h-[120px] focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-shadow outline-none disabled:opacity-50 disabled:bg-slate-50"
                placeholder="E.g., The provided NIC photo is blurred. Please retake the photo in good lighting."
              ></textarea>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-3 justify-end">
              <button 
                onClick={() => !isUpdatingDoc && setShowRejectModal(false)} 
                disabled={isUpdatingDoc}
                className="px-5 py-2.5 text-slate-600 font-bold hover:bg-slate-200 rounded-xl transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button 
                onClick={submitRejection} 
                disabled={isUpdatingDoc}
                className="px-5 py-2.5 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition shadow-sm disabled:opacity-70 flex items-center gap-2"
              >
                {isUpdatingDoc ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Rejecting...
                  </>
                ) : 'Submit Rejection'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showSuspendModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-800">Suspend Driver</h3>
              <p className="text-slate-500 text-sm mt-1">This driver will not be able to accept any trips until unsuspended.</p>
            </div>
            <div className="p-6">
              <textarea
                value={suspendReason}
                onChange={(e) => setSuspendReason(e.target.value)}
                className="w-full border border-slate-200 rounded-xl p-4 min-h-[120px] focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-shadow outline-none"
                placeholder="E.g., Customer complaints regarding inappropriate behavior."
              ></textarea>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-3 justify-end">
              <button onClick={() => setShowSuspendModal(false)} className="px-5 py-2.5 text-slate-600 font-bold hover:bg-slate-200 rounded-xl transition">Cancel</button>
              <button onClick={handleSuspend} className="px-5 py-2.5 bg-orange-600 text-white font-bold rounded-xl hover:bg-orange-700 transition shadow-sm">Suspend Account</button>
            </div>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 text-center">
              <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle size={32} className="text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800">Delete Driver?</h3>
              <p className="text-slate-500 text-sm mt-2">Are you sure you want to completely remove this driver? This action is permanent and cannot be undone.</p>
            </div>
            <div className="p-4 bg-slate-50 flex gap-3 justify-center">
              <button 
                onClick={() => !deleteLoading && setShowDeleteModal(false)} 
                disabled={deleteLoading}
                className="px-5 py-2.5 flex-1 text-slate-600 font-bold hover:bg-slate-200 rounded-xl transition border border-transparent disabled:opacity-50"
              >
                Cancel
              </button>
              <button 
                onClick={handleDelete} 
                disabled={deleteLoading}
                className="px-5 py-2.5 flex-1 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition shadow-sm disabled:opacity-70 flex justify-center items-center gap-2"
              >
                {deleteLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Deleting...
                  </>
                ) : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Approval Confirmation Modal */}
      {approveConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 text-center">
              <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={32} className="text-emerald-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800">Approve Document?</h3>
              <p className="text-slate-500 text-sm mt-2">Are you sure you want to approve this document? This action will mark the document as approved.</p>
            </div>
            <div className="p-4 bg-slate-50 flex gap-3 justify-center">
              <button 
                onClick={() => !isUpdatingDoc && setApproveConfirmOpen(false)} 
                disabled={isUpdatingDoc}
                className="px-5 py-2.5 flex-1 text-slate-600 font-bold hover:bg-slate-200 rounded-xl transition border border-transparent disabled:opacity-50"
              >
                Cancel
              </button>
              <button 
                onClick={confirmApprove} 
                disabled={isUpdatingDoc}
                className="px-5 py-2.5 flex-1 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition shadow-sm disabled:opacity-70 flex justify-center items-center gap-2"
              >
                {isUpdatingDoc ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Approving...
                  </>
                ) : 'Yes, Approve'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
