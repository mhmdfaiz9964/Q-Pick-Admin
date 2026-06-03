import React from 'react';
import { Siren, Phone, FileText, PenLine, CheckCircle, XCircle } from 'lucide-react';
import Image from 'next/image';

export default function EmergencyTab({ driver }: any) {
  const additionalInfo = driver.additionalInfo || {};
  const emergName = additionalInfo.emergContactName || driver.emergContactName || '';
  const emergPhone = additionalInfo.emergContactNum || driver.emergContactNum || '';

  const termsAccepted = driver.termsAccepted || driver.declaration?.termsAccepted || false;
  const signatureUrl = driver.signatureUri || driver.declaration?.signatureUri || driver.kycDetails?.signature?.url || null;

  const Field = ({ icon: Icon, labelEN, labelSI, value }: any) => (
    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-start gap-4">
      <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center shrink-0">
        <Icon size={24} className="text-red-600" />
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

  return (
    <div className="space-y-8">
      
      <div>
        <h2 className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2">
          <Siren size={24} className="text-red-600" /> Emergency Contact
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Field icon={Siren} labelEN="Emergency Contact Name" labelSI="හදිසි සම්බන්ධකරු" value={emergName} />
          <Field icon={Phone} labelEN="Contact Number" labelSI="දුරකථන අංකය" value={emergPhone} />
        </div>
      </div>

      <hr className="border-slate-100" />

      <div>
        <h2 className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2">
          <FileText size={24} className="text-[#2563EB]" /> Declarations & Terms
        </h2>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mb-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
            <FileText size={24} className="text-[#2563EB]" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-slate-800 text-lg">Terms & Conditions Acceptance</h3>
            <p className="text-slate-500 text-sm mt-1">Driver has agreed to the Q-Pick Terms & Conditions and digital signature policy.</p>
          </div>
          <div className="shrink-0">
            {termsAccepted ? (
              <span className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-xl border border-emerald-200 font-bold">
                <CheckCircle size={18} /> Accepted
              </span>
            ) : (
              <span className="flex items-center gap-2 bg-red-50 text-red-700 px-4 py-2 rounded-xl border border-red-200 font-bold">
                <XCircle size={18} /> Not Accepted
              </span>
            )}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
            <PenLine size={16} /> Signature Preview (අත්සන)
          </h3>
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8 flex justify-center items-center h-64">
             {signatureUrl ? (
               <img src={signatureUrl} alt="Digital Signature" className="max-w-full max-h-full object-contain" />
             ) : (
               <div className="text-center text-slate-400">
                 <PenLine size={48} className="mx-auto mb-4 opacity-50" />
                 <p className="font-semibold">Signature Not Provided</p>
               </div>
             )}
          </div>
        </div>
      </div>

    </div>
  );
}
