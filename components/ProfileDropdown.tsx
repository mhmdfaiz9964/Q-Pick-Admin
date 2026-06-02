"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Settings, FileText, LogOut, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebaseConfig';
import { signOut } from 'firebase/auth';
import ConfirmationModal from './modals/ConfirmationModal';

export default function ProfileDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Handle click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await signOut(auth);
      // Clear storage
      localStorage.clear();
      sessionStorage.clear();
      setIsLogoutModalOpen(false);
      setIsOpen(false);
      // Redirect
      router.push('/login');
      // Toast would go here (e.g. toast.success('Logged out successfully'))
      alert("Logged out successfully"); // Basic fallback if toast library not defined
    } catch (error) {
      console.error("Logout error", error);
      alert("Failed to logout. Please try again.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  const userEmail = auth.currentUser?.email || 'admin@q-pick.com';
  const userName = auth.currentUser?.displayName || 'Admin User';

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Profile Trigger */}
      <div 
        className="flex items-center gap-3 cursor-pointer hover:bg-slate-50 p-1.5 rounded-full transition-colors"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center overflow-hidden border border-slate-200 shadow-sm shrink-0">
          <User className="text-blue-500" size={20} />
        </div>
        <div className="hidden sm:block">
          <p className="text-sm font-bold text-slate-800 leading-tight">{userName}</p>
          <p className="text-[11px] text-slate-500">Super Admin</p>
        </div>
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50">
            <p className="text-sm font-bold text-slate-800">{userName}</p>
            <p className="text-xs text-slate-500 truncate">{userEmail}</p>
            <span className="inline-block mt-2 px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-bold rounded-full uppercase tracking-wider">
              Super Admin
            </span>
          </div>
          
          <div className="p-2">
            <button 
              onClick={() => { router.push('/settings'); setIsOpen(false); }}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-600 rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors"
            >
              <Settings size={16} />
              Profile / Settings
            </button>
            <button 
              onClick={() => { router.push('/system-logs'); setIsOpen(false); }}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-600 rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors"
            >
              <FileText size={16} />
              Activity Logs
            </button>
            
            <div className="h-px bg-slate-100 my-2 mx-2"></div>
            
            <button 
              onClick={() => { setIsLogoutModalOpen(true); setIsOpen(false); }}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-red-600 rounded-lg hover:bg-red-50 transition-colors"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      )}

      {/* Logout Confirmation Modal */}
      <ConfirmationModal
        isOpen={isLogoutModalOpen}
        title="Confirm Logout"
        message="Are you sure you want to logout from Q-Pick Admin Portal?"
        confirmText={isLoggingOut ? "Logging out..." : "Logout"}
        cancelText="Cancel"
        onConfirm={handleLogout}
        onCancel={() => setIsLogoutModalOpen(false)}
        isLoading={isLoggingOut}
        type="danger"
      />
    </div>
  );
}
