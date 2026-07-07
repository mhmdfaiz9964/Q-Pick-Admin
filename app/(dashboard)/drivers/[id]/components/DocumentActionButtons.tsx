import React from 'react';
import { Eye, BadgeCheck, Ban } from 'lucide-react';

interface DocumentActionButtonsProps {
  status: 'approved' | 'rejected' | 'pending' | string;
  onView: () => void;
  onApprove: () => void;
  onReject: () => void;
}

export default function DocumentActionButtons({ status, onView, onApprove, onReject }: DocumentActionButtonsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full max-w-full p-3 sm:px-4 sm:py-3 box-border overflow-hidden mt-auto border-t border-slate-100 dark:border-slate-800 bg-transparent">
      {/* View Button (Icon Only) */}
      <button 
        onClick={onView}
        title="View Document"
        className="shrink-0 flex items-center justify-center w-[36px] min-w-[36px] h-[36px] p-0 bg-transparent text-slate-500 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800 rounded-lg transition-colors outline-none focus:ring-2 focus:ring-slate-300 box-border"
      >
        <Eye size={18} className="shrink-0" />
      </button>

      {/* Approve Button */}
      {status === 'approved' ? (
        <div className="flex-1 inline-flex items-center justify-center gap-1.5 h-[36px] px-3 whitespace-nowrap bg-transparent text-emerald-600 border border-emerald-500 rounded-lg opacity-50 cursor-not-allowed dark:border-emerald-600 dark:text-emerald-400 font-bold text-xs sm:text-sm box-border">
          <BadgeCheck size={18} className="shrink-0" />
          <span>Approved</span>
        </div>
      ) : (
        <button 
          onClick={onApprove}
          className="flex-1 inline-flex items-center justify-center gap-1.5 h-[36px] px-3 whitespace-nowrap bg-transparent text-emerald-600 border border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700 dark:border-emerald-500 dark:text-emerald-400 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-300 rounded-lg transition-all font-semibold text-xs sm:text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-1 box-border"
        >
          <BadgeCheck size={18} className="shrink-0" />
          <span>Approve</span>
        </button>
      )}

      {/* Reject Button */}
      {status === 'rejected' ? (
        <div className="flex-1 inline-flex items-center justify-center gap-1.5 h-[36px] px-3 whitespace-nowrap bg-transparent text-red-600 border border-red-500 rounded-lg opacity-50 cursor-not-allowed dark:border-red-600 dark:text-red-400 font-bold text-xs sm:text-sm box-border">
          <Ban size={18} className="shrink-0" />
          <span>Rejected</span>
        </div>
      ) : (
        <button 
          onClick={onReject}
          className="flex-1 inline-flex items-center justify-center gap-1.5 h-[36px] px-3 whitespace-nowrap bg-transparent text-red-600 border border-red-500 hover:bg-red-50 hover:text-red-700 dark:border-red-500 dark:text-red-400 dark:hover:bg-red-950/50 dark:hover:text-red-300 rounded-lg transition-all font-semibold text-xs sm:text-sm outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1 box-border"
        >
          <Ban size={18} className="shrink-0" />
          <span>Reject</span>
        </button>
      )}
    </div>
  );
}
