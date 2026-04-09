"use client";

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  CheckCircle, 
  XCircle, 
  MapPin, 
  Mail, 
  Phone, 
  Calendar, 
  CreditCard, 
  Truck, 
  ShieldCheck,
  Download,
  ExternalLink,
  Eye
} from 'lucide-react';

export default function DriverDetails() {
  const { id } = useParams();
  const router = useRouter();
  const [driver, setDriver] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDriver = async () => {
      try {
        const docRef = doc(db, 'users', id as string);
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
      await updateDoc(doc(db, 'users', id as string), { status });
      setDriver((prev: any) => ({ ...prev, status }));
      alert(`Driver status updated to ${status}`);
    } catch (e) {
      alert("Failed to update status");
    }
  };

  if (loading) return <div className="p-10 text-center text-slate-400">Loading driver intelligence...</div>;
  if (!driver) return <div className="p-10 text-center text-red-500">Driver not found.</div>;

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <button 
        onClick={() => router.back()}
        className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors mb-8 group"
      >
        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
        <span className="text-sm font-bold uppercase tracking-widest">Back to Registry</span>
      </button>

      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Left Column: Profile & KYC Summary */}
        <div className="lg:w-1/3 space-y-8">
          <div className="bg-white p-8 rounded-[5px] border border-slate-200 shadow-sm text-center">
            <img 
              src={driver.personalInfo?.profileUrl || 'https://ui-avatars.com/api/?name=' + driver.personalInfo?.firstName + '+Admin&size=128'} 
              className="w-32 h-32 rounded-[5px] mx-auto mb-6 object-cover border-4 border-slate-50 shadow-sm"
              alt="Profile"
            />
            <h1 className="text-2xl font-bold text-slate-900">{driver.personalInfo?.firstName} {driver.personalInfo?.lastName}</h1>
            <p className="text-blue-600 font-bold text-xs uppercase tracking-widest mt-1">Ref: {id ? (id as string).slice(0, 8) : '...'}</p>
            
            <div className={`mt-6 inline-flex px-4 py-1.5 rounded-[5px] text-xs font-bold uppercase ${
              driver.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
            }`}>
              {driver.status}
            </div>

            <div className="grid grid-cols-2 gap-3 mt-8">
              <button 
                onClick={() => updateStatus('approved')}
                className="bg-green-600 hover:bg-green-700 text-white p-3 rounded-[5px] flex flex-col items-center gap-1 transition-all"
              >
                <CheckCircle size={20} />
                <span className="text-[10px] font-bold">APPROVE</span>
              </button>
              <button 
                onClick={() => updateStatus('rejected')}
                className="bg-red-600 hover:bg-red-700 text-white p-3 rounded-[5px] flex flex-col items-center gap-1 transition-all"
              >
                <XCircle size={20} />
                <span className="text-[10px] font-bold">REJECT</span>
              </button>
            </div>
          </div>

          <div className="bg-white p-6 rounded-[5px] border border-slate-200 shadow-sm">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6">Contact Intelligence</h2>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="bg-blue-50 p-2 rounded-[5px] text-blue-600"><Mail size={16}/></div>
                <div className="overflow-hidden">
                   <p className="text-[10px] font-bold text-slate-400 uppercase">Email</p>
                   <p className="text-sm font-medium text-slate-800 truncate">{driver.personalInfo?.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-purple-50 p-2 rounded-[5px] text-purple-600"><Phone size={16}/></div>
                <div>
                   <p className="text-[10px] font-bold text-slate-400 uppercase">Mobile</p>
                   <p className="text-sm font-medium text-slate-800">{driver.personalInfo?.mobile}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-orange-50 p-2 rounded-[5px] text-orange-600"><MapPin size={16}/></div>
                <div>
                   <p className="text-[10px] font-bold text-slate-400 uppercase">NIC</p>
                   <p className="text-sm font-medium text-slate-800">{driver.personalInfo?.nic}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Detailed KYC & Documents */}
        <div className="lg:w-2/3 space-y-8">
          
          {/* Professional Credentials */}
          <div className="bg-white rounded-[5px] border border-slate-200 overflow-hidden shadow-sm">
            <div className="p-6 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
               <ShieldCheck className="text-blue-600" size={20}/>
               <h2 className="font-bold text-slate-800 uppercase tracking-wider text-sm">Professional Credentials</h2>
            </div>
            <div className="p-8">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">License Number</p>
                     <p className="text-lg font-bold text-slate-900">{driver.driverDetails?.drvLicenseNum}</p>
                  </div>
                  <div>
                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">License Classes</p>
                     <div className="flex flex-wrap gap-2">
                        {Array.isArray(driver.driverDetails?.licenseClass) ? (
                          driver.driverDetails.licenseClass.map((cls: string) => (
                            <span key={cls} className="bg-blue-600 text-white px-2 py-0.5 rounded-[3px] text-[10px] font-bold">{cls}</span>
                          ))
                        ) : (
                          <span className="bg-blue-600 text-white px-2 py-0.5 rounded-[3px] text-[10px] font-bold">{driver.driverDetails?.licenseClass || 'N/A'}</span>
                        )}
                     </div>
                  </div>
                  <div>
                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">License Expiry</p>
                     <p className="text-sm font-bold text-slate-700">{driver.driverDetails?.licenseExpiry}</p>
                  </div>
                  <div>
                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Driving Experience</p>
                     <p className="text-sm font-bold text-slate-700">{driver.driverDetails?.drivingExp} Years</p>
                  </div>
               </div>
            </div>
          </div>

          {/* KYC Documents (THE KYC Section) */}
          <div className="bg-white rounded-[5px] border border-slate-200 overflow-hidden shadow-sm">
            <div className="p-6 border-b border-slate-100 flex items-center gap-2">
               <CreditCard className="text-purple-600" size={20}/>
               <h2 className="font-bold text-slate-800 uppercase tracking-wider text-sm">KYC Documents</h2>
            </div>
            <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
               {[
                 { label: 'NIC Front', uri: driver.kycDetails?.nicFront },
                 { label: 'NIC Back', uri: driver.kycDetails?.nicBack },
                 { label: 'Driving License', uri: driver.driverDetails?.licenseDoc },
                 { label: 'Signature', uri: driver.kycDetails?.signatureUri },
                 { label: 'Vehicle Photo', uri: driver.vehicleDetails?.vehiclePhoto }
               ].map((doc, idx) => (
                 <div key={idx} className="group">
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-2 ml-1">{doc.label}</p>
                    <div className="aspect-video bg-slate-100 rounded-[5px] overflow-hidden relative border border-slate-200">
                       {doc.uri ? (
                         <>
                           <img src={doc.uri} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                           <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                              <a href={doc.uri} target="_blank" className="bg-white p-2 rounded-[5px] text-slate-900 hover:bg-blue-600 hover:text-white transition-colors">
                                <Eye size={18} />
                              </a>
                           </div>
                         </>
                       ) : (
                         <div className="w-full h-full flex items-center justify-center text-slate-300">
                            <ShieldCheck size={32} />
                         </div>
                       )}
                    </div>
                 </div>
               ))}
            </div>
          </div>

          {/* Vehicle Intelligence */}
          <div className="bg-white rounded-[5px] border border-slate-200 shadow-sm">
            <div className="p-6 border-b border-slate-100 flex items-center gap-2">
               <Truck className="text-orange-500" size={20}/>
               <h2 className="font-bold text-slate-800 uppercase tracking-wider text-sm">Vehicle Intelligence</h2>
            </div>
            <div className="p-8 grid grid-cols-2 md:grid-cols-4 gap-6">
                <div>
                   <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Make/Model</p>
                   <p className="text-sm font-bold text-slate-900">{driver.vehicleDetails?.vehicleModel}</p>
                </div>
                <div>
                   <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Plate Number</p>
                   <p className="text-sm font-bold text-slate-900">{driver.vehicleDetails?.vehicleNo}</p>
                </div>
                <div>
                   <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Type</p>
                   <p className="text-sm font-bold text-slate-900">{driver.vehicleDetails?.vehicleType}</p>
                </div>
                <div>
                   <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Insurance Expiry</p>
                   <p className="text-sm font-bold text-slate-900">{driver.vehicleDetails?.insuranceExpiry}</p>
                </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
