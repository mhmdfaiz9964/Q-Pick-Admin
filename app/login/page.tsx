"use client";

import { useState, useEffect } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '@/lib/firebaseConfig';
import { doc, getDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Eye, EyeOff, Mail, Lock, ArrowRight, Shield,
  Navigation, Users, CreditCard, BarChart3,
  Car, MapPin, TrendingUp, CheckCircle2, Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// ─── Static animated data ──────────────────────────────────────────────────
const STAT_CARDS = [
  { icon: Car,       label: 'Online Drivers',  value: '1,248',        color: '#2563EB', delay: 0    },
  { icon: MapPin,    label: 'Active Trips',    value: '325',          color: '#7C3AED', delay: 0.4  },
  { icon: TrendingUp,label: 'Revenue Today',   value: 'LKR 452K',     color: '#059669', delay: 0.8  },
];

const FEATURES = [
  { icon: Navigation,   text: 'Real-Time Tracking & Dispatch'       },
  { icon: Users,        text: 'Smart Driver & Customer Management'  },
  { icon: BarChart3,    text: 'Advanced Trip Analytics'             },
  { icon: CreditCard,   text: 'Secure Payment Processing'          },
  { icon: TrendingUp,   text: 'Revenue & Earnings Reports'         },
];

// ─── Floating particle component ──────────────────────────────────────────
function Particle({ x, y, size, delay }: { x: number; y: number; size: number; delay: number }) {
  return (
    <motion.div
      className="absolute rounded-full bg-white/10 pointer-events-none"
      style={{ left: `${x}%`, top: `${y}%`, width: size, height: size }}
      animate={{ y: [0, -20, 0], opacity: [0.3, 0.7, 0.3] }}
      transition={{ duration: 4 + delay, repeat: Infinity, delay, ease: 'easeInOut' }}
    />
  );
}

const PARTICLES = [
  { x: 10, y: 20, size: 6,  delay: 0   },
  { x: 80, y: 15, size: 10, delay: 1   },
  { x: 60, y: 70, size: 8,  delay: 0.5 },
  { x: 30, y: 80, size: 5,  delay: 2   },
  { x: 90, y: 50, size: 12, delay: 1.5 },
  { x: 5,  y: 60, size: 7,  delay: 0.8 },
  { x: 50, y: 10, size: 9,  delay: 1.2 },
  { x: 75, y: 90, size: 6,  delay: 0.3 },
  { x: 20, y: 45, size: 4,  delay: 1.8 },
  { x: 45, y: 55, size: 11, delay: 0.6 },
];

// ─── Main Component ────────────────────────────────────────────────────────
export default function Login() {
  const [email, setEmail]             = useState('');
  const [password, setPassword]       = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError]             = useState('');
  const [loading, setLoading]         = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [rememberMe, setRememberMe]   = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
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
        setError('User record not found. Please contact your administrator.');
      }
    } catch (err: any) {
      let msg = 'Invalid credentials. Please try again.';
      if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        msg = 'Invalid email or password.';
      } else if (err.code === 'auth/wrong-password') {
        msg = 'Incorrect password. Please try again.';
      } else if (err.code === 'auth/too-many-requests') {
        msg = 'Too many failed attempts. Please try again later.';
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex w-full overflow-hidden"
      style={{ fontFamily: "'Lato', 'Inter', sans-serif" }}
    >
      {/* ── LEFT HERO PANEL ─────────────────────────────────────────────── */}
      <motion.div
        initial={{ x: -60, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="hidden lg:flex w-1/2 xl:w-[55%] relative overflow-hidden flex-col justify-between p-12"
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 40%, #1d4ed8 70%, #312e81 100%)',
        }}
      >
        {/* Animated gradient orbs */}
        <div className="absolute inset-0 pointer-events-none">
          <motion.div
            className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(37,99,235,0.4) 0%, transparent 70%)' }}
            animate={{ scale: [1, 1.2, 1], rotate: [0, 45, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute bottom-[-20%] right-[-10%] w-[80%] h-[80%] rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.35) 0%, transparent 70%)' }}
            animate={{ scale: [1.2, 1, 1.2], rotate: [0, -30, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute top-[30%] right-[20%] w-[50%] h-[50%] rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.15) 0%, transparent 70%)' }}
            animate={{ scale: [1, 1.3, 1] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          />
        </div>

        {/* Grid pattern overlay */}
        <div
          className="absolute inset-0 pointer-events-none opacity-10"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />

        {/* Floating particles */}
        {PARTICLES.map((p, i) => <Particle key={i} {...p} />)}

        {/* ── Content ── */}
        <div className="relative z-10">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="flex items-center gap-4 mb-14"
          >
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-2xl"
              style={{ background: 'linear-gradient(135deg, #2563EB, #7C3AED)' }}
            >
              <span className="text-white font-black text-2xl">Q</span>
            </div>
            <div>
              <h1 className="text-2xl font-black text-white tracking-widest">Q-PICK</h1>
              <p className="text-blue-300 text-xs font-bold uppercase tracking-[0.25em]">Admin Portal</p>
            </div>
          </motion.div>

          {/* Headline */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.7 }}
          >
            <h2 className="text-4xl xl:text-5xl font-black text-white leading-tight mb-3">
              Manage Your Entire
              <br />
              <span
                className="text-transparent bg-clip-text"
                style={{ backgroundImage: 'linear-gradient(90deg, #60a5fa, #a78bfa)' }}
              >
                Ride-Hailing
              </span>
              <br />
              Ecosystem
            </h2>
            <p className="text-blue-200 text-lg font-medium mt-4 leading-relaxed">
              From One Powerful Dashboard
            </p>
            <p className="text-blue-300/80 text-sm mt-2 max-w-sm leading-relaxed">
              Monitor drivers, customers, trips, payments, dispatch operations,
              and analytics in real time.
            </p>
          </motion.div>

          {/* Feature list */}
          <div className="mt-10 space-y-3">
            {FEATURES.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + i * 0.12, duration: 0.5 }}
                className="flex items-center gap-4 group"
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110"
                  style={{ background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(4px)' }}
                >
                  <feature.icon size={16} className="text-blue-200" />
                </div>
                <span className="text-blue-100 font-semibold text-sm">{feature.text}</span>
                <CheckCircle2 size={15} className="text-emerald-400 ml-auto shrink-0" />
              </motion.div>
            ))}
          </div>
        </div>

        {/* ── Floating illustration card ── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="relative z-10 my-8"
        >
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="rounded-2xl p-5 border border-white/10"
            style={{
              background: 'rgba(255,255,255,0.07)',
              backdropFilter: 'blur(12px)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-white/80 text-xs font-bold uppercase tracking-widest">Live Operations</span>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-emerald-400 text-xs font-bold">LIVE</span>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {STAT_CARDS.map((stat, i) => (
                <div
                  key={i}
                  className="rounded-xl p-3 text-center"
                  style={{ background: 'rgba(255,255,255,0.07)' }}
                >
                  <stat.icon size={16} className="mx-auto mb-1.5" style={{ color: stat.color }} />
                  <p className="text-white font-black text-lg leading-none">{stat.value}</p>
                  <p className="text-blue-300/70 text-[10px] mt-1 font-medium leading-tight">{stat.label}</p>
                </div>
              ))}
            </div>
            {/* Animated route line */}
            <div className="mt-4 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-400 shrink-0" />
              <motion.div
                className="h-0.5 rounded-full flex-1"
                style={{ background: 'linear-gradient(90deg, #60a5fa, #a78bfa)' }}
                animate={{ scaleX: [0.6, 1, 0.6] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
              />
              <motion.div
                animate={{ scale: [1, 1.4, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="w-2.5 h-2.5 rounded-full bg-purple-400 shrink-0"
              />
              <div className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
            </div>
          </motion.div>
        </motion.div>

        {/* Footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.6 }}
          className="relative z-10 text-blue-400/60 text-xs"
        >
          © {new Date().getFullYear()} Q-Pick. All rights reserved.
        </motion.p>
      </motion.div>

      {/* ── RIGHT LOGIN PANEL ────────────────────────────────────────────── */}
      <motion.div
        initial={{ x: 60, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut', delay: 0.1 }}
        className="w-full lg:w-1/2 xl:w-[45%] flex items-center justify-center p-6 sm:p-10 relative overflow-hidden"
        style={{ background: 'linear-gradient(160deg, #f0f6ff 0%, #e8f0fe 40%, #f5f0ff 100%)' }}
      >
        {/* Soft background glow */}
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-40 pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)' }} />
        <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full opacity-30 pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(37,99,235,0.15) 0%, transparent 70%)' }} />

        {/* ── Glass Card ── */}
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.7, ease: 'easeOut' }}
          className="w-full max-w-md relative"
        >
          <div
            className="rounded-3xl p-8 sm:p-10"
            style={{
              background: 'rgba(255,255,255,0.85)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.6)',
              boxShadow: '0 20px 60px rgba(37,99,235,0.12), 0 4px 20px rgba(0,0,0,0.06)',
            }}
          >
            {/* Logo (mobile) + Header */}
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.6, type: 'spring', stiffness: 200 }}
                className="w-16 h-16 rounded-2xl mx-auto mb-5 flex items-center justify-center shadow-lg shadow-blue-500/25"
                style={{ background: 'linear-gradient(135deg, #2563EB, #7C3AED)' }}
              >
                <span className="text-white font-black text-2xl">Q</span>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.75 }}
              >
                <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
                  Welcome Back 👋
                </h2>
                <p className="text-slate-500 text-sm mt-2 leading-relaxed">
                  Sign in to access the Q-Pick Admin Control Center
                </p>
              </motion.div>
            </div>

            {/* Error Alert */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.97 }}
                  className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-100 flex items-start gap-3 text-sm text-red-600"
                >
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse mt-1.5 shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleLogin} className="space-y-5">
              {/* Email Field */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.85 }}
              >
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-widest mb-2">
                  Email Address
                </label>
                <div className="relative group">
                  <Mail
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-200"
                    style={{ color: emailFocused ? '#2563EB' : '#94a3b8' }}
                  />
                  <input
                    id="email"
                    type="email"
                    placeholder="admin@qpick.lk"
                    className="w-full pl-11 pr-4 py-3.5 rounded-xl text-slate-800 text-sm font-medium outline-none transition-all duration-200 placeholder:text-slate-400"
                    style={{
                      background: emailFocused ? '#fff' : 'rgba(248,250,252,0.8)',
                      border: emailFocused ? '1.5px solid #2563EB' : '1.5px solid #e2e8f0',
                      boxShadow: emailFocused ? '0 0 0 4px rgba(37,99,235,0.08)' : 'none',
                    }}
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    onFocus={() => setEmailFocused(true)}
                    onBlur={() => setEmailFocused(false)}
                    required
                  />
                </div>
              </motion.div>

              {/* Password Field */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.95 }}
              >
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-widest mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-200"
                    style={{ color: passwordFocused ? '#2563EB' : '#94a3b8' }}
                  />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    className="w-full pl-11 pr-12 py-3.5 rounded-xl text-slate-800 text-sm font-medium outline-none transition-all duration-200 placeholder:text-slate-400"
                    style={{
                      background: passwordFocused ? '#fff' : 'rgba(248,250,252,0.8)',
                      border: passwordFocused ? '1.5px solid #2563EB' : '1.5px solid #e2e8f0',
                      boxShadow: passwordFocused ? '0 0 0 4px rgba(37,99,235,0.08)' : 'none',
                    }}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    onFocus={() => setPasswordFocused(true)}
                    onBlur={() => setPasswordFocused(false)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </motion.div>

              {/* Remember me + Forgot password */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.05 }}
                className="flex items-center justify-between"
              >
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <div
                    onClick={() => setRememberMe(!rememberMe)}
                    className="w-4.5 h-4.5 rounded border-2 flex items-center justify-center transition-all duration-200 cursor-pointer"
                    style={{
                      width: 18, height: 18,
                      background: rememberMe ? '#2563EB' : 'transparent',
                      borderColor: rememberMe ? '#2563EB' : '#cbd5e1',
                    }}
                  >
                    {rememberMe && <CheckCircle2 size={12} className="text-white" />}
                  </div>
                  <span className="text-sm text-slate-600 font-semibold">Remember me</span>
                </label>
                <a
                  href="#"
                  className="text-sm font-bold text-blue-600 hover:text-purple-600 transition-colors"
                >
                  Forgot password?
                </a>
              </motion.div>

              {/* Submit Button */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.1 }}
              >
                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={{ scale: loading ? 1 : 1.02 }}
                  whileTap={{ scale: loading ? 1 : 0.98 }}
                  className="w-full py-4 rounded-xl font-black text-white text-sm tracking-wide flex items-center justify-center gap-2.5 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed mt-1"
                  style={{
                    background: 'linear-gradient(135deg, #2563EB 0%, #1d4ed8 50%, #7C3AED 100%)',
                    boxShadow: loading ? 'none' : '0 8px 24px rgba(37,99,235,0.35)',
                  }}
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Authenticating...</span>
                    </>
                  ) : (
                    <>
                      <Zap size={17} />
                      <span>Login to Dashboard</span>
                      <ArrowRight size={17} />
                    </>
                  )}
                </motion.button>
              </motion.div>
            </form>

            {/* Divider */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
              className="flex items-center gap-3 my-6"
            >
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-xs text-slate-400 font-semibold">or</span>
              <div className="h-px flex-1 bg-slate-200" />
            </motion.div>

            {/* Setup Admin Button */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.25 }}
            >
              <Link href="/setup-admin">
                <motion.div
                  whileHover={{ scale: 1.02, borderColor: '#2563EB' }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-3.5 rounded-xl font-bold text-slate-600 text-sm flex items-center justify-center gap-2.5 transition-all duration-200 cursor-pointer"
                  style={{
                    border: '1.5px solid #e2e8f0',
                    background: 'rgba(248,250,252,0.8)',
                  }}
                >
                  <Shield size={17} className="text-blue-500" />
                  <span>Setup First Admin</span>
                </motion.div>
              </Link>
            </motion.div>

            {/* Footer note */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.35 }}
              className="text-center text-xs text-slate-400 mt-6 font-medium"
            >
              Protected by enterprise-grade security · Q-Pick {new Date().getFullYear()}
            </motion.p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
