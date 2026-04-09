"use client";

import { useState } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebaseConfig';
import { useRouter } from 'next/navigation';
import { ShieldCheck, UserPlus, ArrowRight } from 'lucide-react';

export default function SetupAdmin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const router = useRouter();

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Create user document with admin role
      await setDoc(doc(db, 'users', user.uid), {
        email,
        role: 'admin',
        createdAt: new Date().toISOString(),
        displayName: 'System Administrator'
      });

      setMessage('Administrator account created successfully! Redirecting...');
      setTimeout(() => router.push('/login'), 2000);
    } catch (error: any) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0f18] p-6">
      <div className="w-full max-w-md">
        <div className="bg-white/5 border border-white/10 p-8 rounded-[5px] backdrop-blur-xl">
          <div className="flex items-center gap-3 mb-6 text-blue-500">
            <ShieldCheck size={32} />
            <h1 className="text-xl font-bold text-white">Initial Admin Setup</h1>
          </div>
          
          <p className="text-slate-400 text-sm mb-8">
            Create your primary production administrator account. This page should be deleted after use to maintain system security.
          </p>

          <form onSubmit={handleCreateAdmin} className="space-y-4">
            <div>
              <label className="block text-slate-500 text-[10px] font-bold uppercase mb-2 ml-1">Admin Email</label>
              <input 
                type="email" 
                className="w-full bg-white/5 border border-white/10 rounded-[5px] p-3 text-white outline-none focus:border-blue-500 transition-all text-sm"
                placeholder="admin@qpick.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-slate-500 text-[10px] font-bold uppercase mb-2 ml-1">Secure Password</label>
              <input 
                type="password" 
                className="w-full bg-white/5 border border-white/10 rounded-[5px] p-3 text-white outline-none focus:border-blue-500 transition-all text-sm"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-[5px] transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-4 text-sm"
            >
              {loading ? 'Creating...' : <><UserPlus size={18} /> Create Administrator</>}
            </button>
          </form>

          {message && (
            <div className={`mt-6 p-4 rounded-[5px] text-xs font-medium ${message.includes('Error') ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-green-500/10 text-green-400 border border-green-500/20'}`}>
              {message}
            </div>
          )}
        </div>
        
        <div className="mt-6 flex justify-center">
            <button 
               onClick={() => router.push('/login')}
               className="text-slate-500 text-xs font-bold hover:text-white transition-all flex items-center gap-1"
            >
               Go back to login <ArrowRight size={12} />
            </button>
        </div>
      </div>
    </div>
  );
}
