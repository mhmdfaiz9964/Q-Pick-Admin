"use client";

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { Search, User, Mail, Phone, Shield, Calendar, UserCircle } from 'lucide-react';

interface Customer {
  uid: string;
  fullName?: string;
  email?: string;
  phone?: string;
  username?: string;
  gender?: string;
  profilePic?: string;
  loginMethod?: string;
  createdAt?: string;
  personalInfo?: {
    firstName?: string;
    lastName?: string;
    email?: string;
    mobile?: string;
    profileUrl?: string;
  };
}

export default function CustomersList() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const q = query(collection(db, "users"), where("role", "==", "customer"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() })) as Customer[];
      setCustomers(data);
      setLoading(false);
    }, () => setLoading(false));
    return () => unsubscribe();
  }, []);

  // Get display values (handle both old and new data structures)
  const getName = (c: Customer) => c.fullName || `${c.personalInfo?.firstName || ''} ${c.personalInfo?.lastName || ''}`.trim() || 'Unknown';
  const getEmail = (c: Customer) => c.email || c.personalInfo?.email || '-';
  const getPhone = (c: Customer) => c.phone || c.personalInfo?.mobile || '-';
  const getAvatar = (c: Customer) => c.profilePic || c.personalInfo?.profileUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(getName(c))}&background=007bfa&color=fff&bold=true`;

  const filteredCustomers = customers.filter(c => {
    if (!searchTerm) return true;
    const s = searchTerm.toLowerCase();
    return getName(c).toLowerCase().includes(s) || getEmail(c).toLowerCase().includes(s) || getPhone(c).includes(s);
  });

  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Customer Database</h1>
          <p className="text-slate-500 mt-1">{customers.length} registered customers</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search customers..."
            className="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-[5px] outline-none focus:border-blue-500 transition-all w-64 text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-20 text-center text-slate-400">Loading customers...</div>
        ) : filteredCustomers.length === 0 ? (
          <div className="col-span-full py-20 text-center bg-white rounded-[5px] border border-slate-200">
            <User size={48} className="mx-auto text-slate-200 mb-4" />
            <p className="text-slate-500 font-medium">No customers found</p>
          </div>
        ) : (
          filteredCustomers.map((customer) => (
            <div key={customer.uid} className="bg-white p-6 rounded-[5px] border border-slate-200 shadow-sm hover:shadow-md transition-all group">
              <div className="flex items-start gap-4 mb-4">
                <img 
                  src={getAvatar(customer)} 
                  alt="Profile" 
                  className="w-14 h-14 rounded-[5px] object-cover shadow-sm"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-slate-900 text-base truncate">{getName(customer)}</h3>
                  {customer.username && (
                    <p className="text-xs text-blue-500 font-bold">@{customer.username}</p>
                  )}
                  {customer.gender && (
                    <span className="inline-block text-[9px] font-bold uppercase bg-slate-100 text-slate-500 px-2 py-0.5 rounded-[3px] mt-1">{customer.gender}</span>
                  )}
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Mail size={14} className="text-slate-300 flex-shrink-0" />
                  <span className="truncate">{getEmail(customer)}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Phone size={14} className="text-slate-300 flex-shrink-0" />
                  <span>{getPhone(customer)}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Calendar size={14} className="text-slate-300 flex-shrink-0" />
                  <span>{customer.createdAt?.split('T')[0] || 'Unknown'}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-slate-50">
                <span className={`flex items-center gap-1 px-2.5 py-1 rounded-[3px] text-[9px] font-bold uppercase ${
                  customer.loginMethod === 'google' ? 'bg-red-50 text-red-600' :
                  customer.loginMethod === 'apple' ? 'bg-slate-100 text-slate-700' :
                  'bg-blue-50 text-blue-600'
                }`}>
                  {customer.loginMethod === 'google' ? '🔑 Google' : 
                   customer.loginMethod === 'apple' ? '🍎 Apple' : 
                   '📧 Email'}
                </span>
                <span className="flex items-center gap-1 px-2.5 py-1 rounded-[3px] text-[9px] font-bold uppercase bg-green-50 text-green-600">
                  <Shield size={10} /> Verified
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
