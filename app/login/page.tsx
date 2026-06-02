"use client";

import { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '@/lib/firebaseConfig';
import { doc, getDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, CheckCircle2, Navigation, Users, CreditCard, BarChart, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Role check
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        const role = userDoc.data().role;
        if (role === 'admin' || role === 'super_admin') {
          router.push('/');
        } else {
          await auth.signOut();
          setError('Access denied. You do not have administrator privileges.');
        }
      } else {
        await auth.signOut();
        setError('User record not found.');
      }
    } catch (err: any) {
      let msg = "Invalid credentials. Please try again.";
      if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') msg = "Invalid email or password.";
      if (err.code === 'auth/wrong-password') msg = "Incorrect password.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex w-full bg-white">
      {/* Left Panel (Branding) */}
      <div className="hidden lg:flex w-1/2 bg-blue-600 relative overflow-hidden flex-col justify-between p-12">
        {/* Abstract Background Elements */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-500/30 rounded-full blur-3xl" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-blue-700/40 rounded-full blur-3xl" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center font-black text-2xl text-blue-600 shadow-lg">
              Q
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-wide">Q-PICK</h1>
              <p className="text-blue-200 text-xs font-bold uppercase tracking-widest">Admin Portal</p>
            </div>
          </div>

          <h2 className="text-4xl font-bold text-white leading-tight mb-6">
            Manage your entire ride-hailing platform in one powerful dashboard.
          </h2>
          
          <div className="space-y-4 mt-8">
            {[
              { text: "Real-time tracking & dispatch", icon: Navigation },
              { text: "Smart driver & customer management", icon: Users },
              { text: "Comprehensive ride history", icon: ShieldCheck },
              { text: "Secure payment processing", icon: CreditCard },
              { text: "Advanced reports and analytics", icon: BarChart },
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-4 text-blue-100">
                <div className="w-8 h-8 rounded-full bg-blue-500/30 flex items-center justify-center">
                  <feature.icon size={16} className="text-white" />
                </div>
                <span className="font-medium">{feature.text}</span>
              </div>
            ))}
          </div>
        </div>
        
        <div className="relative z-10">
          <p className="text-blue-300 text-sm">
            © {new Date().getFullYear()} Q-Pick. All rights reserved.
          </p>
        </div>
      </div>

      {/* Right Panel (Login Form) */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 bg-slate-50 relative">
        <div className="w-full max-w-md">
          <div className="mb-10">
            <h2 className="text-3xl font-bold text-slate-800 mb-2">Welcome Back 👋</h2>
            <p className="text-slate-500">Sign in to the Admin Control Center</p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-sm border border-red-100 flex items-center gap-3">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Email Address</label>
              <input 
                type="email" 
                placeholder="admin@qpick.com"
                className="w-full bg-white text-slate-800 rounded-xl px-4 py-3 border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all placeholder:text-slate-400"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Password</label>
              <div className="relative">
                <input 
                  type={showPassword ? "text" : "password"} 
                  placeholder="••••••••"
                  className="w-full bg-white text-slate-800 rounded-xl pl-4 pr-12 py-3 border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all placeholder:text-slate-400"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                <span className="text-sm text-slate-600 font-medium">Remember me</span>
              </label>
              <a href="#" className="text-sm text-blue-600 font-bold hover:text-blue-700">
                Forgot password?
              </a>
            </div>
            
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-600/20 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : 'Login to Dashboard'}
            </button>
          </form>

          <div className="mt-8 text-center">
            <Link 
              href="/setup-admin"
              className="text-sm text-slate-500 hover:text-blue-600 font-medium transition-colors border border-slate-200 px-4 py-2 rounded-lg inline-block bg-white hover:bg-slate-50 shadow-sm"
            >
              Setup First Admin
            </Link>
          </div>
          
          <div className="mt-12 text-center lg:hidden">
            <p className="text-slate-400 text-xs">
              Powered by Q-Pick
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
