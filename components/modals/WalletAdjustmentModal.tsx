import React, { useState } from 'react';
import { X, DollarSign, PlusCircle, MinusCircle, Settings2 } from 'lucide-react';

interface WalletAdjustmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: any;
  onSuccess: () => void;
}

export default function WalletAdjustmentModal({ isOpen, onClose, user, onSuccess }: WalletAdjustmentModalProps) {
  const [type, setType] = useState<'credit' | 'debit' | 'adjust'>('credit');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !user) return null;

  const currentBalance = user.walletBalance?.totalEarnings || user.walletBalance || 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      if (type !== 'adjust' || Number(amount) < 0) {
        setError('Please enter a valid positive amount');
        return;
      }
    }

    setLoading(true);

    try {
      // Typically in an admin panel, adminId comes from auth context. 
      // Hardcoding 'ADMIN_123' for demonstration if context is missing.
      const adminId = 'SUPER_ADMIN_01'; 

      const res = await fetch('/api/wallet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          amount: Number(amount),
          type,
          description,
          adminId
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to update wallet');
      }

      onSuccess();
      onClose();
      // Reset form
      setAmount('');
      setDescription('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Wallet Adjustment</h2>
            <p className="text-sm text-slate-500 mt-1">
              For: <span className="font-bold text-slate-700">{user.fullName || user.personalInfo?.fullName || user.id}</span>
            </p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:bg-slate-200 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 flex-1 overflow-y-auto">
          <div className="flex items-center justify-between mb-8 p-4 bg-blue-50 rounded-xl border border-blue-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                <DollarSign size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-blue-500 uppercase tracking-widest">Current Balance</p>
                <p className="text-xl font-black text-blue-800 leading-none mt-1">Rs. {currentBalance}</p>
              </div>
            </div>
          </div>

          <form id="walletForm" onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-3">Adjustment Type</label>
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setType('credit')}
                  className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all ${
                    type === 'credit' ? 'border-green-500 bg-green-50 text-green-700' : 'border-slate-200 hover:border-slate-300 text-slate-500'
                  }`}
                >
                  <PlusCircle size={20} />
                  <span className="text-xs font-bold uppercase tracking-wider">Credit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setType('debit')}
                  className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all ${
                    type === 'debit' ? 'border-red-500 bg-red-50 text-red-700' : 'border-slate-200 hover:border-slate-300 text-slate-500'
                  }`}
                >
                  <MinusCircle size={20} />
                  <span className="text-xs font-bold uppercase tracking-wider">Debit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setType('adjust')}
                  className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all ${
                    type === 'adjust' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 hover:border-slate-300 text-slate-500'
                  }`}
                >
                  <Settings2 size={20} />
                  <span className="text-xs font-bold uppercase tracking-wider">Set Exact</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">
                {type === 'adjust' ? 'New Exact Balance' : 'Amount to ' + type}
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">Rs.</span>
                <input
                  type="number"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white border border-slate-300 rounded-xl font-bold text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  placeholder="0.00"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Reason / Description</label>
              <input
                type="text"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                placeholder="e.g. Manual correction for missed trip fare"
              />
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-lg">
                {error}
              </div>
            )}
          </form>
        </div>

        <div className="p-6 border-t border-slate-100 bg-slate-50 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            form="walletForm"
            type="submit"
            disabled={loading}
            className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Processing...' : 'Confirm Action'}
          </button>
        </div>
      </div>
    </div>
  );
}
