import React from 'react';
import { Star, MessageSquare } from 'lucide-react';

export default function RatingsTab({ driver }: any) {
  const rating = driver.stats?.rating || driver.rating || 0;
  
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 text-center flex flex-col items-center justify-center">
        <h2 className="text-xl font-bold text-slate-800 mb-2">Overall Rating</h2>
        <div className="flex items-center gap-2 mb-4">
          <Star size={48} className="text-yellow-400 fill-yellow-400" />
          <span className="text-5xl font-black text-slate-800">{Number(rating).toFixed(1)}</span>
        </div>
        <p className="text-slate-500">Based on lifetime customer reviews.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 text-center min-h-[200px] flex flex-col items-center justify-center">
         <MessageSquare size={48} className="text-slate-200 mb-4" />
         <h3 className="text-lg font-bold text-slate-800">Recent Reviews</h3>
         <p className="text-slate-500 mt-2">Individual review details will appear here.</p>
      </div>
    </div>
  );
}
