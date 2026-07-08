import React from 'react';
import { Truck, Tag, Settings, Calendar, Palette, UserCheck, Shield, CheckCircle, XCircle, Clock, FileWarning, Image as ImageIcon } from 'lucide-react';
import DocumentActionButtons from './DocumentActionButtons';

export default function VehicleDetailsTab({ driver, onApproveDoc, onRejectDoc }: any) {
  const vehicleInfo = driver.vehicleDetails || {};
  
  const getValue = (paths: any[]) => paths.find(v => v !== undefined && v !== null && v !== '') || null;

  // Fallbacks
  const vehicleNo = getValue([vehicleInfo.vehicleNo, vehicleInfo.registrationNumber]);
  const vehicleType = getValue([vehicleInfo.vehicleTypeName, vehicleInfo.vehicleType, driver.vehicleType]);
  const model = getValue([driver.vehicleDetails?.vehicleModel, driver.vehicleModel, vehicleInfo.model]);
  const year = getValue([vehicleInfo.manufactureYear, vehicleInfo.year, vehicleInfo.vehicleYear]);
  const color = getValue([vehicleInfo.color, vehicleInfo.vehicleColor]);
  const owner = getValue([vehicleInfo.registeredOwner, vehicleInfo.owner]);
  const insuranceDetails = getValue([vehicleInfo.insuranceDetails, vehicleInfo.insuranceNumber]);
  const insuranceExpiry = getValue([vehicleInfo.insuranceExpiry]);
  const revenueLicenseStatus = getValue([vehicleInfo.revenueLicenseStatus, vehicleInfo.revenueLicenseNumber]);

  // Documents
  const insuranceDoc = {
    ...(driver.kycDetails?.insurance || {}),
    url: driver.kycDetails?.insurance?.url || driver.kycDetails?.insurance?.imageUrl || vehicleInfo.insuranceDoc?.url || vehicleInfo.insuranceDocUrl || vehicleInfo.insuranceDoc
  };
  const revenueDoc = {
    ...(driver.kycDetails?.revenueLicense || {}),
    url: driver.kycDetails?.revenueLicense?.url || driver.kycDetails?.revenueLicense?.imageUrl || vehicleInfo.revenueLicensePhoto?.url || vehicleInfo.revenueLicensePhotoUrl || vehicleInfo.revenueLicensePhoto
  };
  const vehiclePhoto = {
    ...(driver.kycDetails?.vehiclePhoto || {}),
    url: driver.kycDetails?.vehiclePhoto?.url || driver.kycDetails?.vehiclePhoto?.imageUrl || vehicleInfo.vehiclePhoto || vehicleInfo.vehiclePhotoUrl
  };

  const Field = ({ icon: Icon, labelEN, labelSI, value }: any) => (
    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-start gap-4">
      <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
        <Icon size={24} className="text-[#2563EB]" />
      </div>
      <div className="flex-1">
        <div className="flex flex-col mb-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{labelEN}</span>
          <span className="text-sm font-semibold text-slate-600">{labelSI}</span>
        </div>
        <div className="bg-slate-50 px-4 py-3 rounded-xl border border-slate-200">
          <span className="text-base font-medium text-slate-800">{value || <span className="text-slate-400 italic">Not provided</span>}</span>
        </div>
      </div>
    </div>
  );

  const DocumentCard = ({ title, docData, docKey }: any) => {
    if (!docData || !docData.url) {
      return (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col items-center justify-center h-64">
          <ImageIcon size={48} className="text-slate-200 mb-4" />
          <h3 className="text-sm font-bold text-slate-400">{title} Missing</h3>
        </div>
      );
    }
    const status = docData.status || 'pending';
    
    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        <div className="bg-slate-50 p-4 border-b border-slate-200 flex justify-between items-center">
          <h3 className="font-bold text-slate-800 flex items-center gap-2 text-sm truncate pr-2">
            <ImageIcon size={16} className="text-[#2563EB]" /> <span className="truncate">{title}</span>
          </h3>
          {status === 'approved' && <span className="shrink-0 flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-1 rounded-full"><CheckCircle size={10}/> Approved</span>}
          {status === 'rejected' && <span className="shrink-0 flex items-center gap-1 text-[10px] font-bold text-red-700 bg-red-100 px-2 py-1 rounded-full"><XCircle size={10}/> Rejected</span>}
          {status === 'pending' && <span className="shrink-0 flex items-center gap-1 text-[10px] font-bold text-yellow-700 bg-yellow-100 px-2 py-1 rounded-full"><Clock size={10}/> Pending</span>}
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
        <h2 className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2">
          <Truck size={24} className="text-[#2563EB]" /> Vehicle Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Field icon={Tag} labelEN="Vehicle Number" labelSI="වාහන අංකය" value={vehicleNo} />
          <Field icon={Truck} labelEN="Vehicle Type" labelSI="වාහන වර්ගය" value={vehicleType} />
          <Field icon={Settings} labelEN="Vehicle Model" labelSI="වාහන මාදිලිය" value={model} />
          <Field icon={Calendar} labelEN="Year of Manufacture" labelSI="නිෂ්පාදිත වර්ෂය" value={year} />
          <Field icon={Palette} labelEN="Color" labelSI="වර්ණය" value={color} />
          <Field icon={UserCheck} labelEN="Registered Owner" labelSI="ලියාපදිංචි හිමිකරු" value={owner} />
        </div>
      </div>

      <hr className="border-slate-100" />

      <div>
        <h2 className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2">
          <Shield size={24} className="text-[#2563EB]" /> Legal & Compliance
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Field icon={Shield} labelEN="Insurance Details" labelSI="රක්ෂණ තොරතුරු" value={insuranceDetails} />
          <Field icon={Calendar} labelEN="Insurance Expiry Date" labelSI="රක්ෂණ කල් ඉකුත්වන දිනය" value={insuranceExpiry} />
          <Field icon={FileWarning} labelEN="Revenue License Status" labelSI="ආදායම් බලපත්ර තත්ත්වය" value={revenueLicenseStatus} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <DocumentCard title="Insurance Document" docData={insuranceDoc} docKey="insurance" />
          <DocumentCard title="Revenue License Photo" docData={revenueDoc} docKey="revenueLicense" />
          <DocumentCard title="Vehicle Photo" docData={vehiclePhoto} docKey="vehiclePhoto" />
        </div>
      </div>

    </div>
  );
}
