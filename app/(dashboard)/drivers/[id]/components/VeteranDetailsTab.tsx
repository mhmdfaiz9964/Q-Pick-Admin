import React from 'react';
import { Shield, Badge, Calendar, Hash } from 'lucide-react';

export default function VeteranDetailsTab({ driver }: any) {
  const getValue = (paths: any[]) => paths.find(v => v !== undefined && v !== null && v !== '') || null;

  const hasVeteranData = !!driver.veteranDetails && typeof driver.veteranDetails === 'object' && Object.keys(driver.veteranDetails).length > 0;

  const isVeteran = hasVeteranData || 
                    getValue([driver.veteranDetails?.isVeteran, driver.isVeteran]) === true || 
                    getValue([driver.veteranDetails?.isVeteran, driver.isVeteran]) === 'true';

  const serviceBranch = getValue([driver.veteranDetails?.serviceBranch, driver.serviceBranch]);
  const serviceNumber = getValue([driver.veteranDetails?.serviceNumber, driver.serviceNumber]);
  const servicePeriod = getValue([driver.veteranDetails?.servicePeriod, driver.servicePeriod]);
  const veteranIdNumber = getValue([driver.veteranDetails?.veteranIdNumber, driver.veteranIdNumber]);

  if (!isVeteran) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-100 shadow-sm text-center h-64">
        <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center mb-4">
          <Shield size={32} className="text-slate-300" />
        </div>
        <h3 className="text-lg font-bold text-slate-800">Not a Veteran Member</h3>
        <p className="text-slate-500 mt-2">Driver is not registered as a veteran member.</p>
      </div>
    );
  }

  const Field = ({ icon: Icon, labelEN, labelSI, value }: any) => (
    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-start gap-4">
      <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
        <Icon size={24} className="text-emerald-600" />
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
    <div className="space-y-6">
      <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl flex items-center gap-4">
        <Shield size={32} className="text-emerald-600" />
        <div>
          <h2 className="text-emerald-800 font-bold text-lg">Registered Veteran Member</h2>
          <p className="text-emerald-600 text-sm">This driver has identified as a veteran or retired member of the armed forces/police.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Field icon={Badge} labelEN="Service Branch" labelSI="සේවා අංශය" value={serviceBranch} />
        <Field icon={Hash} labelEN="Service Number" labelSI="සේවා අංකය" value={serviceNumber} />
        <Field icon={Calendar} labelEN="Service Period" labelSI="සේවා කාලය" value={servicePeriod} />
        <Field icon={Shield} labelEN="Veteran/Retirement ID" labelSI="රණවිරු/විශ්රාමික හැඳුනුම්පත් අංකය" value={veteranIdNumber} />
      </div>
    </div>
  );
}
