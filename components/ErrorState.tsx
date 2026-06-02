import React from 'react';
import { AlertOctagon, RefreshCcw } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export default function ErrorState({ 
  title = "Something went wrong", 
  message, 
  onRetry 
}: ErrorStateProps) {
  return (
    <div className="w-full flex flex-col items-center justify-center p-8 bg-red-50 rounded-xl border border-red-100 min-h-[300px]">
      <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
        <AlertOctagon size={32} className="text-red-500" />
      </div>
      <h3 className="text-lg font-bold text-red-800 mb-2">{title}</h3>
      <p className="text-red-600 text-sm text-center max-w-md mb-6">
        {message}
      </p>
      
      {onRetry && (
        <button 
          onClick={onRetry}
          className="flex items-center gap-2 bg-white border border-red-200 hover:bg-red-100 text-red-700 px-6 py-2.5 rounded-lg font-bold transition-all shadow-sm"
        >
          <RefreshCcw size={16} />
          Try Again
        </button>
      )}
    </div>
  );
}
