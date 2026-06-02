import React from 'react';
import { PackageOpen, Plus } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ElementType;
}

export default function EmptyState({ 
  title, 
  description, 
  actionLabel, 
  onAction,
  icon: Icon = PackageOpen
}: EmptyStateProps) {
  return (
    <div className="w-full flex flex-col items-center justify-center p-12 bg-white rounded-xl border border-dashed border-slate-300 min-h-[400px]">
      <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6 shadow-inner border border-slate-100">
        <Icon size={48} className="text-slate-300" strokeWidth={1.5} />
      </div>
      <h3 className="text-lg font-bold text-slate-800 mb-2">{title}</h3>
      <p className="text-slate-500 text-sm text-center max-w-sm mb-8">
        {description}
      </p>
      
      {actionLabel && onAction && (
        <button 
          onClick={onAction}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-bold transition-all shadow-sm hover:shadow-md"
        >
          <Plus size={18} />
          {actionLabel}
        </button>
      )}
    </div>
  );
}
