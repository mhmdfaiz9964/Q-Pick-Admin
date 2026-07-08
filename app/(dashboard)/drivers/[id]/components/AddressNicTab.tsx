import React from 'react';
import { MapPin, IdCard, CheckCircle, XCircle, Clock, Image as ImageIcon } from 'lucide-react';
import Image from 'next/image';
import DocumentActionButtons from './DocumentActionButtons';

export default function AddressNicTab({ driver, onApproveDoc, onRejectDoc }: any) {
  const getValue = (paths: any[]) => paths.find(v => v !== undefined && v !== null && v !== '') || '';

  const permAddress = getValue([
    driver.personalInfo?.permAddress,
    driver.permAddress,
    driver.personalInfo?.permanentAddress,
    driver.permanentAddress,
    driver.address?.permanent,
  ]);
  
  const currAddress = getValue([
    driver.personalInfo?.currAddress,
    driver.currAddress,
    driver.personalInfo?.currentAddress,
    driver.currentAddress,
    driver.address?.current,
  ]);

  // KYC Details
  const nicFront = {
    ...(driver.kycDetails?.nicFront || {}),
    url: driver.kycDetails?.nicFront?.url || driver.kycDetails?.nicFront?.imageUrl || driver.nicFront || driver.nicFrontUrl
  };
  const nicBack = {
    ...(driver.kycDetails?.nicBack || {}),
    url: driver.kycDetails?.nicBack?.url || driver.kycDetails?.nicBack?.imageUrl || driver.nicBack || driver.nicBackUrl
  };

  const AddressBox = ({ labelEN, labelSI, value }: any) => (
    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm mb-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
          <MapPin size={20} className="text-[#2563EB]" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">{labelEN}</h3>
          <p className="text-xs font-semibold text-slate-500">{labelSI}</p>
        </div>
      </div>
      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
        <p className="text-base text-slate-800 leading-relaxed">{value || <span className="text-slate-400 italic">Not provided</span>}</p>
      </div>
    </div>
  );

  const DocumentCard = ({ title, docData, docKey }: any) => {
    if (!docData || !docData.url) return null;
    const status = docData.status || 'pending';
    
    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        <div className="bg-slate-50 p-4 border-b border-slate-200 flex justify-between items-center">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <IdCard size={18} className="text-[#2563EB]" /> {title}
          </h3>
          {status === 'approved' && <span className="flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-1 rounded-full"><CheckCircle size={12}/> Approved</span>}
          {status === 'rejected' && <span className="flex items-center gap-1 text-xs font-bold text-red-700 bg-red-100 px-2 py-1 rounded-full"><XCircle size={12}/> Rejected</span>}
          {status === 'pending' && <span className="flex items-center gap-1 text-xs font-bold text-yellow-700 bg-yellow-100 px-2 py-1 rounded-full"><Clock size={12}/> Pending</span>}
        </div>
        
        <div className="p-4 flex-1 bg-slate-100 flex flex-col gap-4">
          {docData.oldUrl ? (
            <div className="flex gap-4 w-full">
              {/* Previous Rejected Image */}
              <div className="flex-1">
                <p className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Previous (Rejected)</p>
                <div className="relative w-full h-40 rounded-xl overflow-hidden shadow-sm border-2 border-red-200 bg-red-50 opacity-80">
                  <img src={docData.oldUrl} alt={title + ' old'} className="w-full h-full object-contain" />
                </div>
                {docData.lastRejectionReason && (
                  <p className="text-xs text-red-600 mt-2 bg-red-50 p-2 rounded-lg border border-red-100">
                    <strong>Reason:</strong> {docData.lastRejectionReason}
                  </p>
                )}
              </div>
              
              {/* Current Image */}
              <div className="flex-1">
                <p className="text-xs font-bold text-emerald-600 mb-2 uppercase tracking-wider">Current Image</p>
                <div className="relative w-full h-40 rounded-xl overflow-hidden shadow-sm border-2 border-emerald-200 bg-white">
                  <img src={docData.url} alt={title} className="w-full h-full object-contain" />
                </div>
                {docData.reuploadedAt && (
                  <p className="text-xs text-blue-600 mt-2 bg-blue-50 p-2 rounded-lg border border-blue-100 font-semibold">
                    Re-uploaded: {new Date(docData.reuploadedAt).toLocaleString()}
                  </p>
                )}
                {status === 'rejected' && docData.rejectionReason && (
                  <div className="mt-2 w-full bg-red-50 p-2 rounded-lg border border-red-100 text-xs text-red-700">
                    <strong>Reason:</strong> {docData.rejectionReason}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center">
              <div className="relative w-full h-48 rounded-xl overflow-hidden shadow-sm border border-slate-200 bg-white">
                 <img src={docData.url} alt={title} className="w-full h-full object-contain" />
              </div>
              {status === 'rejected' && docData.rejectionReason && (
                <div className="mt-4 w-full bg-red-50 p-3 rounded-lg border border-red-100 text-sm text-red-700">
                  <strong>Reason:</strong> {docData.rejectionReason}
                </div>
              )}
            </div>
          )}
        </div>

        <DocumentActionButtons
           status={status}
           onView={() => window.open(docData.url, '_blank')}
           onApprove={() => onApproveDoc(docKey, 'approved')}
           onReject={() => onRejectDoc(docKey, 'rejected')}
        />
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-lg font-black text-slate-800 mb-4 flex items-center gap-2">
          <MapPin size={24} className="text-[#2563EB]" /> Address Information
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AddressBox labelEN="Permanent Address" labelSI="ස්ථිර ලිපිනය" value={permAddress} />
          <AddressBox labelEN="Current Address" labelSI="වත්මන් ලිපිනය" value={currAddress} />
        </div>
      </div>

      <div>
        <h2 className="text-lg font-black text-slate-800 mb-4 flex items-center gap-2">
          <IdCard size={24} className="text-[#2563EB]" /> Identity Documents
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <DocumentCard title="NIC Front Photo" docData={nicFront} docKey="nicFront" />
          <DocumentCard title="NIC Back Photo" docData={nicBack} docKey="nicBack" />
        </div>
      </div>
    </div>
  );
}
