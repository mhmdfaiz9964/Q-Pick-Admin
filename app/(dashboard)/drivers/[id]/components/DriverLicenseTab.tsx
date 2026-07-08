import React from 'react';
import { Car, Calendar, IdCard, CheckCircle, XCircle, Clock } from 'lucide-react';
import DocumentActionButtons from './DocumentActionButtons';

export default function DriverLicenseTab({ driver, onApproveDoc, onRejectDoc }: any) {
  const getValue = (paths: any[]) => paths.find(v => v !== undefined && v !== null && v !== '') || null;

  const licenseInfo = driver.driverDetails || {};
  const licenseDoc = {
    ...(driver.kycDetails?.license || {}),
    url: driver.kycDetails?.license?.url || driver.kycDetails?.license?.imageUrl || licenseInfo.licenseDoc || licenseInfo.licenseDocUrl || driver.licenseFront || driver.licenseFrontUrl
  };
  
  const licenseExpiry = getValue([driver.driverDetails?.licenseExpiry, driver.licenseExpiry, licenseInfo.expiryDate]);
  const drivingExp = getValue([driver.driverDetails?.drivingExp, driver.drivingExp, driver.drivingExperience, licenseInfo.drvExperience]);
  const drvLicenseNum = getValue([driver.driverDetails?.drvLicenseNum, driver.drvLicenseNum, licenseInfo.drvLicenseNum]);

  const Field = ({ icon: Icon, labelEN, labelSI, value }: any) => (
    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-start gap-4 mb-6">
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
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col items-center justify-center h-full">
          <IdCard size={48} className="text-slate-200 mb-4" />
          <h3 className="text-lg font-bold text-slate-400">{title} Missing</h3>
        </div>
      );
    }
    const status = docData.status || 'pending';
    
    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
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

  const CLASSES = ['A1', 'A', 'B1', 'B', 'C1', 'C', 'CE', 'D', 'DE', 'S'];
  const userClasses = Array.isArray(licenseInfo.licenseClasses) ? licenseInfo.licenseClasses : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      
      {/* Details Column */}
      <div>
        <h2 className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2">
          <IdCard size={24} className="text-[#2563EB]" /> License Details
        </h2>
        
        <Field icon={IdCard} labelEN="Driving License Number" labelSI="රියදුරු බලපත්ර අංකය" value={drvLicenseNum} />
        
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm mb-6">
          <div className="flex flex-col mb-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">License Class</span>
            <span className="text-sm font-semibold text-slate-600">බලපත්ර වර්ගය</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {CLASSES.map((cls) => {
              const hasClass = userClasses.includes(cls);
              return (
                <div key={cls} className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center font-bold text-sm ${hasClass ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-100 bg-slate-50 text-slate-400'}`}>
                  {cls}
                </div>
              );
            })}
          </div>
        </div>

        <Field icon={Calendar} labelEN="Expiry Date" labelSI="වලංගු වන කාලය" value={licenseExpiry} />
        <Field icon={Car} labelEN="Driving Experience (Years)" labelSI="රියදුරු අත්දැකීම් (වසර)" value={drivingExp} />
      </div>

      {/* Document Column */}
      <div>
        <h2 className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2">
          <IdCard size={24} className="text-[#2563EB]" /> License Document
        </h2>
        <DocumentCard title="Driving License Photo" docData={licenseDoc} docKey="license" />
      </div>

    </div>
  );
}
