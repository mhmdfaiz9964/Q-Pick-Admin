"use client";

import { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebaseConfig';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    // Demo Account Bypass (Only for demonstration purposes)
    if (email === 'admin@demo.com' && password === 'admin123') {
      sessionStorage.setItem('qpick_demo_mode', 'true');
      router.push('/');
      setLoading(false);
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push('/');
    } catch (err: any) {
      setError("Invalid credentials. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCreds = () => {
    setEmail('admin@demo.com');
    setPassword('admin123');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0f18] relative overflow-hidden">
      {/* Background blobs for modern feel */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px]" />

      <div className="w-full max-w-md px-6 py-12 relative z-10">
        <div className="flex justify-center mb-8">
          <div className="bg-slate-800/50 p-4 rounded-[5px] backdrop-blur-xl border border-white/5 shadow-2xl">
            <Image 
              src="/logo.png" 
              alt="Q-Pick Logo" 
              width={60} 
              height={60} 
              className="rounded-[3px]"
            />
          </div>
        </div>

        <div className="bg-white/[0.03] backdrop-blur-2xl p-8 rounded-[5px] border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.36)]">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-white mb-2 tracking-tight">Admin Login</h1>
            <p className="text-slate-400 text-sm font-medium">Q-Pick Management Portal</p>
          </div>
          
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-[5px] mb-6 text-xs flex items-center gap-3">
              <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
              {error}
            </div>
          )}
          
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <label className="text-slate-400 text-[10px] font-bold uppercase tracking-widest ml-1">Email Address</label>
              <input 
                type="email" 
                placeholder="admin@qpick.com"
                className="w-full bg-white/[0.05] text-white rounded-[5px] p-3 border border-white/5 focus:border-blue-500/50 outline-none transition-all placeholder:text-slate-600 text-sm"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-slate-400 text-[10px] font-bold uppercase tracking-widest ml-1">Password</label>
              <input 
                type="password" 
                placeholder="••••••••"
                className="w-full bg-white/[0.05] text-white rounded-[5px] p-3 border border-white/5 focus:border-blue-500/50 outline-none transition-all placeholder:text-slate-600 text-sm"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-[5px] transition-all shadow-lg shadow-blue-600/10 disabled:opacity-50 mt-2 text-sm"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>

            <button 
              type="button"
              onClick={fillDemoCreds}
              className="w-full bg-white/5 hover:bg-white/10 text-slate-300 font-semibold py-2 rounded-[5px] transition-all text-xs border border-white/5"
            >
              Use Demo Account
            </button>
          </form>
        </div>

        <p className="text-center mt-8 text-slate-600 text-[10px] uppercase tracking-widest font-bold">
          SECURE ENCRYPTED ACCESS ONLY
        </p>
      </div>
    </div>
  );
}
