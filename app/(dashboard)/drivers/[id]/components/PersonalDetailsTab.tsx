import React from 'react';
import { User, IdCard, Calendar, Users, Phone, MessageCircle, Mail, Lock } from 'lucide-react';

export default function PersonalDetailsTab({ driver }: any) {
  // Extract fallbacks
  const fullName = driver.personalInfo?.fullName || driver.fullName || '';
  const nic = driver.personalInfo?.nic || driver.nic || '';
  const dob = driver.personalInfo?.dob || driver.dob || '';
  const gender = driver.personalInfo?.gender || driver.gender || '';
  const mobile = driver.personalInfo?.mobile || driver.mobile || '';
  const whatsappNum = driver.personalInfo?.whatsappNum || driver.whatsappNum || '';
  const email = driver.personalInfo?.email || driver.email || '';

  const Field = ({ icon: Icon, labelEN, labelSI, value, isProtected = false }: any) => (
    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-start gap-4">
      <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
        <Icon size={24} className="text-[#2563EB]" />
      </div>
      <div className="flex-1">
        <div className="flex flex-col mb-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{labelEN}</span>
          <span className="text-sm font-semibold text-slate-600">{labelSI}</span>
        </div>
        {isProtected ? (
          <div className="flex items-center gap-2 text-slate-500 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
            <Lock size={14} />
            <span className="text-sm font-mono tracking-widest">••••••••</span>
            <span className="text-xs ml-auto bg-slate-200 px-2 py-1 rounded text-slate-600 font-bold">Protected</span>
          </div>
        ) : (
          <div className="bg-slate-50 px-4 py-3 rounded-xl border border-slate-200">
            <span className="text-base font-medium text-slate-800">{value || <span className="text-slate-400 italic">Not provided</span>}</span>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Field icon={User} labelEN="Full Name" labelSI="සම්පූර්ණ නම" value={fullName} />
      <Field icon={IdCard} labelEN="National ID (NIC)" labelSI="ජාතික හැඳුනුම්පත් අංකය" value={nic} />
      <Field icon={Calendar} labelEN="Date of Birth" labelSI="උපන් දිනය" value={dob} />
      <Field icon={Users} labelEN="Gender" labelSI="ලිංගය" value={gender} />
      <Field icon={Phone} labelEN="Contact Number" labelSI="දුරකථන අංකය" value={mobile} />
      <Field icon={MessageCircle} labelEN="WhatsApp Number" labelSI="WhatsApp අංකය" value={whatsappNum} />
      <Field icon={Mail} labelEN="Email Address" labelSI="විද්යුත් තැපැල් ලිපිනය" value={email} />
      <Field icon={Lock} labelEN="Password" labelSI="මුරපදය" value="" isProtected={true} />
    </div>
  );
}
