import React from 'react';
import { Image as ImageIcon, IdCard, Car, Shield, CheckCircle, XCircle, Clock, FileText, PenLine } from 'lucide-react';
import Image from 'next/image';

export default function DocumentsTab({ driver, onApproveDoc, onRejectDoc }: any) {
  
  // Consolidate documents from fallbacks
  const documents = [
    {
      key: 'nicFront',
      title: 'NIC Front',
      titleSI: 'ජාතික හැඳුනුම්පත (ඉදිරිපස)',
      icon: IdCard,
      data: driver.kycDetails?.nicFront || { url: driver.personalInfo?.nicFrontUrl || driver.nicFront || driver.nicFrontUrl }
    },
    {
      key: 'nicBack',
      title: 'NIC Back',
      titleSI: 'ජාතික හැඳුනුම්පත (පිටුපස)',
      icon: IdCard,
      data: driver.kycDetails?.nicBack || { url: driver.personalInfo?.nicBackUrl || driver.nicBack || driver.nicBackUrl }
    },
    {
      key: 'license',
      title: 'Driving License',
      titleSI: 'රියදුරු බලපත්රය',
      icon: Car,
      data: driver.kycDetails?.license || { url: driver.driverDetails?.licenseDoc?.url || driver.driverDetails?.licenseDocUrl || driver.driverDetails?.licenseDoc }
    },
    {
      key: 'insurance',
      title: 'Insurance Document',
      titleSI: 'රක්ෂණ ලියවිල්ල',
      icon: Shield,
      data: driver.kycDetails?.insurance || { url: driver.vehicleDetails?.insuranceDoc?.url || driver.vehicleDetails?.insuranceDocUrl || driver.vehicleDetails?.insuranceDoc }
    },
    {
      key: 'revenueLicense',
      title: 'Revenue License',
      titleSI: 'ආදායම් බලපත්රය',
      icon: FileText,
      data: driver.kycDetails?.revenueLicense || { url: driver.vehicleDetails?.revenueLicensePhoto?.url || driver.vehicleDetails?.revenueLicensePhotoUrl || driver.vehicleDetails?.revenueLicensePhoto }
    },
    {
      key: 'vehiclePhoto',
      title: 'Vehicle Photo',
      titleSI: 'වාහනයේ ඡායාරූපය',
      icon: ImageIcon,
      data: driver.kycDetails?.vehiclePhoto || { url: driver.vehicleDetails?.vehiclePhoto }
    },
    {
      key: 'signature',
      title: 'Signature',
      titleSI: 'අත්සන',
      icon: PenLine,
      data: driver.kycDetails?.signature || { url: driver.signatureUri || driver.declaration?.signatureUri }
    }
  ];

  const DocumentCard = ({ doc }: any) => {
    const docData = doc.data;
    const Icon = doc.icon;
    
    if (!docData || !docData.url) {
      return (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col items-center justify-center h-72">
          <Icon size={48} className="text-slate-200 mb-4" />
          <h3 className="text-sm font-bold text-slate-400">{doc.title} Missing</h3>
        </div>
      );
    }

    const status = docData.status || 'pending';
    const uploadDate = docData.uploadedAt ? new Date(docData.uploadedAt).toLocaleDateString() : 'N/A';

    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
        <div className="bg-slate-50 p-4 border-b border-slate-200 flex flex-col gap-2">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Icon size={18} className="text-[#2563EB]" /> {doc.title}
            </h3>
            {status === 'approved' && <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-1 rounded-full"><CheckCircle size={10}/> Approved</span>}
            {status === 'rejected' && <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-red-700 bg-red-100 px-2 py-1 rounded-full"><XCircle size={10}/> Rejected</span>}
            {status === 'pending' && <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-yellow-700 bg-yellow-100 px-2 py-1 rounded-full"><Clock size={10}/> Pending</span>}
          </div>
          <div className="flex justify-between items-center mt-1">
             <span className="text-xs text-slate-500 font-semibold">{doc.titleSI}</span>
             <span className="text-[10px] text-slate-400 font-mono">Uploaded: {uploadDate}</span>
          </div>
        </div>
        
        <div className="p-4 flex-1 flex flex-col items-center justify-center bg-slate-100 min-h-[200px]">
          <div className="relative w-full h-full rounded-xl overflow-hidden shadow-sm border border-slate-200 bg-white">
             <img src={docData.url} alt={doc.title} className="w-full h-full object-contain" />
          </div>
          {status === 'rejected' && docData.rejectionReason && (
            <div className="mt-4 w-full bg-red-50 p-3 rounded-lg border border-red-100 text-sm text-red-700">
              <strong>Reason:</strong> {docData.rejectionReason}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-200 bg-white flex flex-col gap-2">
           <div className="flex gap-2">
             <a href={docData.url} target="_blank" rel="noreferrer" className="flex-1 py-2 bg-slate-100 text-slate-700 text-center font-semibold text-sm rounded-lg hover:bg-slate-200 transition">
               View Full
             </a>
             <a href={docData.url} download target="_blank" rel="noreferrer" className="flex-1 py-2 bg-slate-100 text-slate-700 text-center font-semibold text-sm rounded-lg hover:bg-slate-200 transition">
               Download
             </a>
           </div>
           
           <div className="flex gap-2 mt-2">
             {status !== 'approved' && (
               <button onClick={() => onApproveDoc(doc.key)} className="flex-1 py-2 bg-emerald-50 text-emerald-700 text-center font-semibold text-sm rounded-lg hover:bg-emerald-100 border border-emerald-200 transition">
                 Approve
               </button>
             )}
             {status !== 'rejected' && (
               <button onClick={() => onRejectDoc(doc.key)} className="flex-1 py-2 bg-red-50 text-red-700 text-center font-semibold text-sm rounded-lg hover:bg-red-100 border border-red-200 transition">
                 Reject
               </button>
             )}
           </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2">
        <ImageIcon size={24} className="text-[#2563EB]" /> All Documents
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {documents.map((doc, idx) => (
          <DocumentCard key={idx} doc={doc} />
        ))}
      </div>
    </div>
  );
}
