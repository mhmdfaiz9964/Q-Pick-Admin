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

const InfoRow = ({ label, value }: { label: string; value: string | undefined }) => (
  <div className="py-3 border-b border-slate-50 last:border-0">
    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{label}</p>
    <p className="text-sm font-semibold text-slate-800">{value || <span className="text-slate-300 italic font-normal">Not provided</span>}</p>
  </div>
);

const DocImage = ({ label, uri }: { label: string; uri: string | undefined }) => {
  const isValidUrl = uri && (uri.startsWith('http://') || uri.startsWith('https://'));
  return (
    <div className="group">
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">{label}</p>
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

  const updateStatus = async (status: string) => {
    try {
      await updateDoc(doc(db, 'users', id), { status });
      setDriver((prev: any) => ({ ...prev, status }));
      alert(`Driver status updated to ${status}`);
    } catch (e) {
      alert("Failed to update status");
    }
  };

  if (loading) return (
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
          <button onClick={() => updateStatus('approved')} className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-[5px] flex items-center gap-2 transition-all text-sm font-bold">
            <CheckCircle size={16} /> Approve
          </button>
          <button onClick={() => updateStatus('rejected')} className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-[5px] flex items-center gap-2 transition-all text-sm font-bold">
            <XCircle size={16} /> Reject
          </button>
        </div>
      </div>

      {/* Profile Banner */}
      <div className="bg-white rounded-[5px] border border-slate-200 shadow-sm p-8 mb-8 flex flex-col md:flex-row items-center gap-8">
        <img 
          src={driver.personalInfo?.profileUrl || `https://ui-avatars.com/api/?name=${driver.personalInfo?.fullName || 'D'}&size=128&background=007bfa&color=fff&bold=true`}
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
              <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Personal Info</h2>
            </div>
            <div className="p-5">
              <InfoRow label="Full Name" value={driver.personalInfo?.fullName} />
              <InfoRow label="NIC Number" value={driver.personalInfo?.nic} />
              <InfoRow label="Date of Birth" value={driver.personalInfo?.dob} />
              <InfoRow label="Gender" value={driver.personalInfo?.gender} />
              <InfoRow label="Email" value={driver.personalInfo?.email} />
              <InfoRow label="Mobile" value={driver.personalInfo?.mobile} />
              <InfoRow label="WhatsApp" value={driver.personalInfo?.whatsapp} />
            </div>
          </div>

          {/* Address Details */}
          <div className="bg-white rounded-[5px] border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
              <MapPin className="text-orange-500" size={18} />
              <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Address</h2>
            </div>
            <div className="p-5">
              <InfoRow label="Permanent Address" value={driver.personalInfo?.permanentAddress} />
              <InfoRow label="Current Address" value={driver.personalInfo?.currentAddress} />
            </div>
          </div>

          {/* Veteran Details */}
          {driver.veteranDetails && (
            <div className="bg-white rounded-[5px] border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
                <Shield className="text-green-600" size={18} />
                <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Veteran Details</h2>
              </div>
              <div className="p-5">
                <InfoRow label="Service Branch" value={driver.veteranDetails?.serviceBranch} />
                <InfoRow label="Service Number" value={driver.veteranDetails?.serviceNumber} />
                <InfoRow label="Service Period" value={driver.veteranDetails?.servicePeriod} />
                <InfoRow label="Veteran ID Number" value={driver.veteranDetails?.veteranIdNumber} />
              </div>
            </div>
          )}
        </div>

        {/* ========== COLUMN 2: Professional & Vehicle ========== */}
        <div className="space-y-8">

          {/* Driver / License Details */}
          <div className="bg-white rounded-[5px] border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
              <ShieldCheck className="text-blue-600" size={18} />
              <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wider">License Details</h2>
            </div>
            <div className="p-5">
              <InfoRow label="License Number" value={driver.driverDetails?.drvLicenseNum} />
              <div className="py-3 border-b border-slate-50">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">License Classes</p>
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
              <InfoRow label="License Expiry" value={driver.driverDetails?.licenseExpiry} />
              <InfoRow label="Driving Experience" value={driver.driverDetails?.drivingExp ? `${driver.driverDetails.drivingExp} Years` : undefined} />
            </div>
          </div>

          {/* Vehicle Details */}
          <div className="bg-white rounded-[5px] border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
              <Truck className="text-orange-500" size={18} />
              <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Vehicle Info</h2>
            </div>
            <div className="p-5">
              <InfoRow label="Vehicle Number" value={driver.vehicleDetails?.vehicleNo} />
              <InfoRow label="Vehicle Type" value={driver.vehicleDetails?.vehicleType} />
              <InfoRow label="Vehicle Model" value={driver.vehicleDetails?.vehicleModel} />
              <InfoRow label="Year of Manufacture" value={driver.vehicleDetails?.manufactureYear} />
              <InfoRow label="Color" value={driver.vehicleDetails?.color} />
              <InfoRow label="Registered Owner" value={driver.vehicleDetails?.registeredOwner} />
              <InfoRow label="Insurance Details" value={driver.vehicleDetails?.insuranceDetails} />
              <InfoRow label="Insurance Expiry" value={driver.vehicleDetails?.insuranceExpiry} />
              <InfoRow label="Revenue License" value={driver.vehicleDetails?.revenueLicenseStatus} />
            </div>
          </div>

          {/* Bank Details */}
          <div className="bg-white rounded-[5px] border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
              <Building className="text-purple-600" size={18} />
              <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Bank Details</h2>
            </div>
            <div className="p-5">
              <InfoRow label="Bank Name" value={driver.bankDetails?.bankName} />
              <InfoRow label="Branch" value={driver.bankDetails?.bankBranch} />
              <InfoRow label="Account Number" value={driver.bankDetails?.accountNumber} />
              <InfoRow label="Account Holder" value={driver.bankDetails?.accountHolder} />
            </div>
          </div>
        </div>

        {/* ========== COLUMN 3: KYC & Emergency ========== */}
        <div className="space-y-8">

          {/* Emergency Contact */}
          <div className="bg-white rounded-[5px] border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
              <AlertTriangle className="text-red-500" size={18} />
              <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Emergency Contact</h2>
            </div>
            <div className="p-5">
              <InfoRow label="Contact Name" value={driver.additionalInfo?.emergContactName} />
              <InfoRow label="Contact Number" value={driver.additionalInfo?.emergContactNum} />
            </div>
          </div>

          {/* KYC Documents */}
          <div className="bg-white rounded-[5px] border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
              <CreditCard className="text-purple-600" size={18} />
              <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wider">KYC Documents</h2>
            </div>
            <div className="p-5 space-y-4">
              <DocImage label="NIC Front" uri={driver.kycDetails?.nicFront} />
              <DocImage label="NIC Back" uri={driver.kycDetails?.nicBack} />
              <DocImage label="Driving License" uri={driver.driverDetails?.licenseDoc} />
              <DocImage label="Signature" uri={driver.kycDetails?.signatureUri} />
              <DocImage label="Vehicle Photo" uri={driver.vehicleDetails?.vehiclePhoto} />
            </div>
          </div>

          {/* Declaration Status */}
          <div className="bg-white rounded-[5px] border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
              <FileText className="text-slate-600" size={18} />
              <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Declaration</h2>
            </div>
            <div className="p-5">
              <InfoRow label="Terms Accepted" value={driver.termsAccepted ? '✅ Yes' : '❌ No'} />
              <InfoRow label="Registration Date" value={driver.createdAt} />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
