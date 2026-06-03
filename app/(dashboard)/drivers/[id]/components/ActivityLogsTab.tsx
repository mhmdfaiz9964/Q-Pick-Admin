import React from 'react';
import { Activity, Clock } from 'lucide-react';

export default function ActivityLogsTab({ driver }: any) {
  const createdAt = driver.createdAt ? new Date(driver.createdAt).toLocaleString() : 'N/A';
  const updatedAt = driver.updatedAt ? (driver.updatedAt?.toDate ? driver.updatedAt.toDate().toLocaleString() : new Date(driver.updatedAt).toLocaleString()) : 'N/A';

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 text-center flex flex-col items-center justify-center">
         <Activity size={48} className="text-blue-200 mb-4" />
         <h3 className="text-lg font-bold text-slate-800">System Activity Logs</h3>
         
         <div className="mt-8 space-y-4 text-left w-full max-w-md mx-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
               <span className="text-slate-500 font-semibold flex items-center gap-2"><Clock size={16} /> Account Created</span>
               <span className="text-slate-800 font-bold text-sm bg-slate-50 px-3 py-1 rounded">{createdAt}</span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
               <span className="text-slate-500 font-semibold flex items-center gap-2"><Clock size={16} /> Last Updated</span>
               <span className="text-slate-800 font-bold text-sm bg-slate-50 px-3 py-1 rounded">{updatedAt}</span>
            </div>
         </div>
      </div>
    </div>
  );
}
