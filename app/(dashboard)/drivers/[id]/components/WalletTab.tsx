import React from 'react';
import { Wallet, ArrowUpRight, ArrowDownRight, CreditCard } from 'lucide-react';

export default function WalletTab({ driver }: any) {
  const balance = driver.walletBalance?.balance || driver.walletBalance || 0;

  return (
    <div className="space-y-6">
      
      {/* Wallet Balance Hero */}
      <div className="bg-emerald-600 rounded-3xl p-8 text-white relative overflow-hidden shadow-md">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
              <Wallet size={32} className="text-white" />
            </div>
            <div>
              <p className="text-emerald-100 font-medium tracking-wide uppercase text-sm mb-1">Available Balance</p>
              <h2 className="text-4xl font-black">LKR {parseFloat(balance).toFixed(2)}</h2>
            </div>
          </div>
          <div className="flex gap-3">
             <button className="px-6 py-2.5 bg-white text-emerald-700 font-bold rounded-xl hover:bg-emerald-50 transition shadow-sm">Add Funds</button>
             <button className="px-6 py-2.5 bg-emerald-700 text-white font-bold rounded-xl hover:bg-emerald-800 transition border border-emerald-500 shadow-sm">Withdraw</button>
          </div>
        </div>
        {/* Decorative background circle */}
        <div className="absolute top-[-50%] right-[-10%] w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 text-center min-h-[200px] flex flex-col items-center justify-center">
         <CreditCard size={48} className="text-slate-200 mb-4" />
         <h3 className="text-lg font-bold text-slate-800">Transaction History</h3>
         <p className="text-slate-500 mt-2">Detailed transaction history is coming soon.</p>
      </div>
      
    </div>
  );
}
