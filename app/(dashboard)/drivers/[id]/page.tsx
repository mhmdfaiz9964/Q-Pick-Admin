"use client";

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, CheckCircle, XCircle, MapPin, Mail, Phone, Calendar, 
  CreditCard, Truck, ShieldCheck, Eye, User, Briefcase, Building,
  FileText, Shield, AlertTriangle
} from 'lucide-react';

const InfoRow = ({ label, labelSi, value }: { label: string; labelSi?: string; value: string | undefined }) => (
  <div className="py-3 border-b border-slate-50 last:border-0">
    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">{label}</p>
    {labelSi && <p className="text-[10px] text-slate-300 mb-1">{labelSi}</p>}
    <p className="text-sm font-semibold text-slate-800">{value || <span className="text-slate-300 italic font-normal">Not provided</span>}</p>
  </div>
);

const DocImage = ({ label, labelSi, uri }: { label: string; labelSi?: string; uri: string | undefined }) => {
  const isValidUrl = uri && (uri.startsWith('http://') || uri.startsWith('https://'));
  return (
    <div className="group">
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5 ml-1">{label}</p>
      {labelSi && <p className="text-[10px] text-slate-300 ml-1 mb-2">{labelSi}</p>}
      <div className="aspect-video bg-slate-100 rounded-[5px] overflow-hidden relative border border-slate-200">
        {isValidUrl ? (
          <>
            <img src={uri} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={label} />
            <div className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <a href={uri} target="_blank" rel="noopener noreferrer" className="bg-white p-2.5 rounded-[5px] text-slate-900 hover:bg-blue-600 hover:text-white transition-colors shadow-lg">
                <Eye size={18} />
              </a>
            </div>
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 gap-2">
            <ShieldCheck size={28} />
            <span className="text-[10px] font-bold uppercase">{uri ? 'Local file (re-register to fix)' : 'Not uploaded'}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default function DriverDetails() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const [driver, setDriver] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetchDriver = async () => {
      try {
        const docRef = doc(db, 'users', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setDriver(docSnap.data());
        }
      } catch (e) {
        console.error("Error fetching driver:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchDriver();
  }, [id]);

  const updateStatus = async (status: string, reason?: string) => {
    try {
      setLoading(true);
      // 1. Update Firestore
      await updateDoc(doc(db, 'users', id), { 
        status, 
        rejectionReason: reason || null,
        updatedAt: new Date().toISOString()
      });
      
      setDriver((prev: any) => ({ ...prev, status, rejectionReason: reason || null }));
      
      // 2. Fetch OneSignal Config for Push
      const configDoc = await getDoc(doc(db, 'settings', 'app_config'));
      if (configDoc.exists()) {
        const config = configDoc.data();
        const appId = config.driverOneSignalAppId;
        const apiKey = config.driverOneSignalApiKey;

        if (appId && apiKey) {
          const title = status === 'approved' ? 'Registration Approved!' : 'Registration Update';
          const body = status === 'approved' 
            ? 'Congratulations! Your driver account has been approved. You can now start accepting rides.' 
            : `Your registration was rejected. Reason: ${reason}`;

          await fetch('https://onesignal.com/api/v1/notifications', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              'Authorization': `Basic ${apiKey}`
            },
            body: JSON.stringify({
              app_id: appId,
              include_external_user_ids: [id],
              headings: { en: title },
              contents: { en: body }
            })
          });
        }
      }

      alert(`Driver status updated to ${status}`);
    } catch (e) {
      console.error(e);
      alert("Failed to update status or send notification");
    } finally {
      setLoading(false);
      setShowRejectModal(false);
    }
  };

  const [showRejectModal, setShowRejectModal] = useState(false);
  const [reason, setReason] = useState('');

  if (loading && !driver) return (
    <div className="h-full flex flex-col items-center justify-center p-10">
      <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
      <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Loading driver profile...</p>
    </div>
  );
  if (!driver) return <div className="p-10 text-center text-red-500 font-bold">Driver record not found in the database.</div>;

  const statusColor = driver.status === 'approved' ? 'bg-green-100 text-green-700 border-green-200' 
    : driver.status === 'rejected' ? 'bg-red-100 text-red-700 border-red-200' 
    : 'bg-amber-100 text-amber-700 border-amber-200';

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[5px] w-full max-w-md p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
            <h3 className="text-lg font-bold text-slate-800 mb-2">Rejection Reason</h3>
            <p className="text-xs text-slate-400 mb-4 uppercase tracking-wider font-bold">ප්‍රතික්ෂේප කිරීමට හේතුව</p>
            <textarea 
              className="w-full bg-slate-50 border border-slate-200 rounded-[5px] p-3 text-sm outline-none focus:border-blue-500 h-32 resize-none"
              placeholder="Enter reason for rejection (this will be shown to the driver)..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <div className="flex gap-3 mt-6">
              <button 
                onClick={() => setShowRejectModal(false)}
                className="flex-1 px-4 py-2.5 text-slate-500 font-bold text-xs uppercase hover:bg-slate-50 rounded-[5px] transition-colors"
              >
                Cancel
              </button>
              <button 
                disabled={!reason.trim()}
                onClick={() => updateStatus('rejected', reason)}
                className="flex-1 bg-red-600 text-white font-bold text-xs uppercase py-2.5 rounded-[5px] hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button 
          onClick={() => router.back()}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors group"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-bold uppercase tracking-widest">Back to Registry</span>
        </button>
        <div className="flex gap-3">
          <button 
            disabled={loading}
            onClick={() => updateStatus('approved')} 
            className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-[5px] flex items-center gap-2 transition-all text-sm font-bold disabled:opacity-50"
          >
            <CheckCircle size={16} /> Approve | අනුමත කරන්න
          </button>
          <button 
            disabled={loading}
            onClick={() => setShowRejectModal(true)} 
            className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-[5px] flex items-center gap-2 transition-all text-sm font-bold disabled:opacity-50"
          >
            <XCircle size={16} /> Reject | ප්‍රතික්ෂේප
          </button>
        </div>
      </div>

      {/* Profile Banner */}
      <div className="bg-white rounded-[5px] border border-slate-200 shadow-sm p-8 mb-8 flex flex-col md:flex-row items-center gap-8">
        <img 
          src={driver.personalInfo?.profileUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(driver.personalInfo?.fullName || 'D')}&size=128&background=007bfa&color=fff&bold=true`}
          className="w-28 h-28 rounded-[5px] object-cover border-4 border-slate-50 shadow-sm"
          alt="Profile"
        />
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-3xl font-bold text-slate-900">{driver.personalInfo?.fullName || 'Unknown Driver'}</h1>
          <p className="text-slate-500 text-sm mt-1">{driver.personalInfo?.email}</p>
          <div className="flex flex-wrap gap-3 mt-4 justify-center md:justify-start">
            <span className={`px-3 py-1 rounded-[3px] text-[10px] font-bold uppercase border ${statusColor}`}>{driver.status}</span>
            <span className="px-3 py-1 rounded-[3px] text-[10px] font-bold uppercase bg-blue-50 text-blue-600 border border-blue-100">UID: {id?.slice(0, 12)}</span>
            <span className="px-3 py-1 rounded-[3px] text-[10px] font-bold uppercase bg-slate-50 text-slate-500 border border-slate-100">Registered: {driver.createdAt?.split('T')[0]}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* ========== COLUMN 1: Personal & Contact ========== */}
        <div className="space-y-8">

          {/* Personal Information */}
          <div className="bg-white rounded-[5px] border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
              <User className="text-blue-600" size={18} />
              <div>
                <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Personal Info</h2>
                <p className="text-[10px] text-slate-400">පුද්ගලික තොරතුරු</p>
              </div>
            </div>
            <div className="p-5">
              <InfoRow label="Full Name" labelSi="සම්පූර්ණ නම" value={driver.personalInfo?.fullName} />
              <InfoRow label="NIC Number" labelSi="ජාතික හැඳුනුම්පත් අංකය" value={driver.personalInfo?.nic} />
              <InfoRow label="Date of Birth" labelSi="උපන් දිනය" value={driver.personalInfo?.dob} />
              <InfoRow label="Gender" labelSi="ලිංගය" value={driver.personalInfo?.gender} />
              <InfoRow label="Email" labelSi="විද්‍යුත් තැපැල් ලිපිනය" value={driver.personalInfo?.email} />
              <InfoRow label="Mobile" labelSi="දුරකථන අංකය" value={driver.personalInfo?.mobile} />
              <InfoRow label="WhatsApp" labelSi="WhatsApp අංකය" value={driver.personalInfo?.whatsapp} />
            </div>
          </div>

          {/* Address Details */}
          <div className="bg-white rounded-[5px] border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
              <MapPin className="text-orange-500" size={18} />
              <div>
                <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Address</h2>
                <p className="text-[10px] text-slate-400">ලිපිනය</p>
              </div>
            </div>
            <div className="p-5">
              <InfoRow label="Permanent Address" labelSi="ස්ථිර ලිපිනය" value={driver.personalInfo?.permanentAddress} />
              <InfoRow label="Current Address" labelSi="වත්මන් ලිපිනය" value={driver.personalInfo?.currentAddress} />
            </div>
          </div>

          {/* Veteran Details - Always shown, with status */}
          <div className="bg-white rounded-[5px] border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
              <Shield className="text-green-600" size={18} />
              <div>
                <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Veteran Details</h2>
                <p className="text-[10px] text-slate-400">රණවිරු තොරතුරු</p>
              </div>
            </div>
            <div className="p-5">
              {driver.veteranDetails ? (
                <>
                  <div className="mb-3">
                    <span className="bg-green-100 text-green-700 px-2.5 py-1 rounded-[3px] text-[10px] font-bold uppercase border border-green-200">✅ Veteran Member | රණවිරුවෙකි</span>
                  </div>
                  <InfoRow label="Service Branch" labelSi="සේවා අංශය" value={driver.veteranDetails?.serviceBranch} />
                  <InfoRow label="Service Number" labelSi="සේවා අංකය" value={driver.veteranDetails?.serviceNumber} />
                  <InfoRow label="Service Period" labelSi="සේවා කාලය" value={driver.veteranDetails?.servicePeriod} />
                  <InfoRow label="Veteran/Retirement ID" labelSi="රණවිරු/විශ්‍රාමික හැඳුනුම්පත් අංකය" value={driver.veteranDetails?.veteranIdNumber} />
                </>
              ) : (
                <div className="py-4 text-center">
                  <span className="bg-slate-100 text-slate-500 px-3 py-1.5 rounded-[3px] text-[10px] font-bold uppercase border border-slate-200">Not a Veteran Member | රණවිරුවෙක් නොවේ</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ========== COLUMN 2: Professional & Vehicle ========== */}
        <div className="space-y-8">

          {/* Driver / License Details */}
          <div className="bg-white rounded-[5px] border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
              <ShieldCheck className="text-blue-600" size={18} />
              <div>
                <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wider">License Details</h2>
                <p className="text-[10px] text-slate-400">රියදුරු බලපත්‍ර තොරතුරු</p>
              </div>
            </div>
            <div className="p-5">
              <InfoRow label="License Number" labelSi="රියදුරු බලපත්‍ර අංකය" value={driver.driverDetails?.drvLicenseNum} />
              <div className="py-3 border-b border-slate-50">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">License Classes</p>
                <p className="text-[10px] text-slate-300 mb-2">බලපත්‍ර වර්ගය</p>
                <div className="flex flex-wrap gap-1.5">
                  {Array.isArray(driver.driverDetails?.licenseClass) ? (
                    driver.driverDetails.licenseClass.map((cls: string) => (
                      <span key={cls} className="bg-blue-600 text-white px-2.5 py-0.5 rounded-[3px] text-[10px] font-bold">{cls}</span>
                    ))
                  ) : (
                    <span className="bg-blue-600 text-white px-2.5 py-0.5 rounded-[3px] text-[10px] font-bold">{driver.driverDetails?.licenseClass || 'N/A'}</span>
                  )}
                </div>
              </div>
              <InfoRow label="License Expiry" labelSi="වලංගු වන කාලය" value={driver.driverDetails?.licenseExpiry} />
              <InfoRow label="Driving Experience" labelSi="රියදුරු අත්දැකීම් (වසර)" value={driver.driverDetails?.drivingExp ? `${driver.driverDetails.drivingExp} Years` : undefined} />
            </div>
          </div>

          {/* Vehicle Details */}
          <div className="bg-white rounded-[5px] border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
              <Truck className="text-orange-500" size={18} />
              <div>
                <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Vehicle Info</h2>
                <p className="text-[10px] text-slate-400">වාහන තොරතුරු</p>
              </div>
            </div>
            <div className="p-5">
              <InfoRow label="Vehicle Number" labelSi="වාහන අංකය" value={driver.vehicleDetails?.vehicleNo} />
              <InfoRow label="Vehicle Type" labelSi="වාහන වර්ගය" value={driver.vehicleDetails?.vehicleType} />
              <InfoRow label="Vehicle Model" labelSi="වාහන මාදිලිය" value={driver.vehicleDetails?.vehicleModel} />
              <InfoRow label="Year of Manufacture" labelSi="නිෂ්පාදිත වර්ෂය" value={driver.vehicleDetails?.manufactureYear} />
              <InfoRow label="Color" labelSi="වර්ණය" value={driver.vehicleDetails?.color} />
              <InfoRow label="Registered Owner" labelSi="ලියාපදිංචි හිමිකරු" value={driver.vehicleDetails?.registeredOwner} />
              <InfoRow label="Insurance Details" labelSi="රක්ෂණ තොරතුරු" value={driver.vehicleDetails?.insuranceDetails} />
              <InfoRow label="Insurance Expiry" labelSi="රක්ෂණ කල් ඉකුත්වන දිනය" value={driver.vehicleDetails?.insuranceExpiry} />
              <InfoRow label="Revenue License" labelSi="ආදායම් බලපත්‍රය" value={driver.vehicleDetails?.revenueLicenseStatus} />
            </div>
          </div>

          {/* Bank Details */}
          <div className="bg-white rounded-[5px] border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
              <Building className="text-purple-600" size={18} />
              <div>
                <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Bank Details</h2>
                <p className="text-[10px] text-slate-400">බැංකු තොරතුරු</p>
              </div>
            </div>
            <div className="p-5">
              <InfoRow label="Bank Name" labelSi="බැංකුවේ නම" value={driver.bankDetails?.bankName} />
              <InfoRow label="Branch" labelSi="ශාඛාව" value={driver.bankDetails?.bankBranch} />
              <InfoRow label="Account Number" labelSi="ගිණුම් අංකය" value={driver.bankDetails?.accountNumber} />
              <InfoRow label="Account Holder" labelSi="ගිණුම් හිමියාගේ නම" value={driver.bankDetails?.accountHolder} />
            </div>
          </div>
        </div>

        {/* ========== COLUMN 3: KYC & Emergency ========== */}
        <div className="space-y-8">

          {/* Emergency Contact */}
          <div className="bg-white rounded-[5px] border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
              <AlertTriangle className="text-red-500" size={18} />
              <div>
                <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Emergency Contact</h2>
                <p className="text-[10px] text-slate-400">හදිසි සම්බන්ධතා</p>
              </div>
            </div>
            <div className="p-5">
              <InfoRow label="Contact Name" labelSi="හදිසි සම්බන්ධකරු" value={driver.additionalInfo?.emergContactName} />
              <InfoRow label="Contact Number" labelSi="දුරකථන අංකය" value={driver.additionalInfo?.emergContactNum} />
            </div>
          </div>

          {/* KYC Documents */}
          <div className="bg-white rounded-[5px] border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
              <CreditCard className="text-purple-600" size={18} />
              <div>
                <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wider">KYC Documents</h2>
                <p className="text-[10px] text-slate-400">KYC ලේඛන</p>
              </div>
            </div>
            <div className="p-5 space-y-4">
              <DocImage label="NIC Front" labelSi="ජාතික හැඳුනුම්පත (ඉදිරිපස)" uri={driver.kycDetails?.nicFront} />
              <DocImage label="NIC Back" labelSi="ජාතික හැඳුනුම්පත (පසුපස)" uri={driver.kycDetails?.nicBack} />
              <DocImage label="Driving License" labelSi="රියදුරු බලපත්‍රය" uri={driver.driverDetails?.licenseDoc} />
              <DocImage label="Signature" labelSi="අත්සන" uri={driver.kycDetails?.signatureUri} />
              <DocImage label="Vehicle Photo" labelSi="වාහන ඡායාරූපය" uri={driver.vehicleDetails?.vehiclePhoto} />
            </div>
          </div>

          {/* Face Verification */}
          <div className="bg-white rounded-[5px] border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
              <User className="text-blue-600" size={18} />
              <div>
                <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Identity Check (360 Video)</h2>
                <p className="text-[10px] text-slate-400">අනන්‍යතා පරීක්ෂාව</p>
              </div>
            </div>
            <div className="p-5">
              {driver.faceVerificationUrl ? (
                <div className="aspect-video bg-slate-900 rounded-[5px] overflow-hidden relative group">
                  <video 
                    src={driver.faceVerificationUrl} 
                    className="w-full h-full object-contain"
                    controls
                  />
                  <div className="absolute top-2 right-2 flex gap-2">
                    <a 
                      href={driver.faceVerificationUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="bg-white/10 hover:bg-white/20 backdrop-blur-md p-2 rounded-[3px] text-white transition-all"
                    >
                      <Eye size={16} />
                    </a>
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center bg-slate-50 rounded-[5px] border border-dashed border-slate-200">
                  <span className="text-[10px] font-bold uppercase text-slate-400">No Verification Video Uploaded</span>
                </div>
              )}
            </div>
          </div>

          {/* Declaration Status */}
          <div className="bg-white rounded-[5px] border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
              <FileText className="text-slate-600" size={18} />
              <div>
                <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Declaration</h2>
                <p className="text-[10px] text-slate-400">ප්‍රකාශය</p>
              </div>
            </div>
            <div className="p-5">
              <InfoRow label="Terms Accepted" labelSi="නියම සහ කොන්දේසි පිළිගත්තේද" value={driver.termsAccepted ? '✅ Yes | ඔව්' : '❌ No | නැත'} />
              <InfoRow label="Registration Date" labelSi="ලියාපදිංචි දිනය" value={driver.createdAt} />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
