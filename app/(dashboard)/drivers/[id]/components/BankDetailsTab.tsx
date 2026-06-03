import React, { useState } from 'react';
import { Landmark, MapPin, CreditCard, User, Eye, EyeOff } from 'lucide-react';

export default function BankDetailsTab({ driver }: any) {
  const [showAccount, setShowAccount] = useState(false);
  const bankInfo = driver.bankDetails || {};

  const bankName = bankInfo.bankName || '';
  const bankBranch = bankInfo.bankBranch || '';
  const accountNumber = bankInfo.accountNumber || '';
  const accountHolder = bankInfo.accountHolder || '';

  const maskedAccount = accountNumber ? `XXXX XXXX ${accountNumber.slice(-4)}` : '';

  const Field = ({ icon: Icon, labelEN, labelSI, value, isAccount = false }: any) => (
    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-start gap-4">
      <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
        <Icon size={24} className="text-[#2563EB]" />
      </div>
      <div className="flex-1">
        <div className="flex flex-col mb-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{labelEN}</span>
          <span className="text-sm font-semibold text-slate-600">{labelSI}</span>
        </div>
        <div className="bg-slate-50 px-4 py-3 rounded-xl border border-slate-200 flex items-center justify-between">
          <span className="text-base font-medium text-slate-800">
            {isAccount ? (showAccount ? value : maskedAccount) : (value || <span className="text-slate-400 italic">Not provided</span>)}
          </span>
          {isAccount && value && (
            <button 
              onClick={() => setShowAccount(!showAccount)}
              className="text-xs font-bold text-[#2563EB] bg-blue-50 px-3 py-1 rounded-lg border border-blue-100 flex items-center gap-2 hover:bg-blue-100 transition"
            >
              {showAccount ? <><EyeOff size={14}/> Hide</> : <><Eye size={14}/> Show</>}
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Field icon={Landmark} labelEN="Bank Name" labelSI="බැංකුවේ නම" value={bankName} />
        <Field icon={MapPin} labelEN="Branch" labelSI="ශාඛාව" value={bankBranch} />
        <Field icon={CreditCard} labelEN="Account Number" labelSI="ගිණුම් අංකය" value={accountNumber} isAccount={true} />
        <Field icon={User} labelEN="Account Holder Name" labelSI="ගිණුම් හිමියාගේ නම" value={accountHolder} />
      </div>
    </div>
  );
}
