"use client";

import React from 'react';
import { ArrowLeft, Clock } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ComingSoonProps {
  title: string;
  description: string;
  features?: string[];
}

export default function ComingSoon({ title, description, features }: ComingSoonProps) {
  const router = useRouter();

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-120px)] p-6">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden max-w-2xl w-full">
        {/* Header Illustration Area */}
        <div className="h-48 bg-gradient-to-br from-blue-600 to-blue-800 flex flex-col items-center justify-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
          <div className="w-20 h-20 bg-white/20 rounded-2xl backdrop-blur-md border border-white/30 flex items-center justify-center mb-4 shadow-xl z-10">
            <Clock size={40} className="text-white" />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight z-10">Coming Soon</h1>
        </div>

        {/* Content Area */}
        <div className="p-10 text-center">
          <h2 className="text-2xl font-bold text-slate-800 mb-4">{title}</h2>
          <p className="text-slate-500 mb-8 leading-relaxed max-w-lg mx-auto">
            {description}
          </p>

          {features && features.length > 0 && (
            <div className="bg-slate-50 rounded-2xl p-6 text-left mb-8 border border-slate-100">
              <h3 className="font-bold text-slate-700 uppercase text-xs tracking-wider mb-4">Expected Features</h3>
              <ul className="space-y-3">
                {features.map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-3 text-sm text-slate-600 font-medium">
                    <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button 
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors"
          >
            <ArrowLeft size={18} />
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
}
