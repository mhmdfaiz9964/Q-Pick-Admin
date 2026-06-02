import React from 'react';

export function SkeletonTable({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="w-full bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm animate-pulse">
      {/* Header */}
      <div className="flex bg-slate-50 border-b border-slate-200 p-4 gap-4">
        {Array.from({ length: cols }).map((_, i) => (
          <div key={i} className="h-4 bg-slate-200 rounded flex-1"></div>
        ))}
      </div>
      {/* Rows */}
      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, rIndex) => (
          <div key={rIndex} className="flex p-4 gap-4 items-center">
            {Array.from({ length: cols }).map((_, cIndex) => (
              <div 
                key={cIndex} 
                className={`h-4 bg-slate-100 rounded ${cIndex === 0 ? 'w-8 h-8 rounded-full flex-none' : 'flex-1'}`}
              ></div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm animate-pulse flex flex-col gap-4">
      <div className="h-4 bg-slate-200 rounded w-1/3"></div>
      <div className="h-8 bg-slate-200 rounded w-1/2"></div>
      <div className="h-3 bg-slate-100 rounded w-full mt-4"></div>
      <div className="h-3 bg-slate-100 rounded w-2/3"></div>
    </div>
  );
}
