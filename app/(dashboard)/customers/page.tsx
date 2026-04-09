"use client";

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { Search, User, Mail, Phone, ExternalLink, Shield } from 'lucide-react';
import Link from 'next/link';

interface Customer {
  uid: string;
  personalInfo: {
    firstName: string;
    lastName: string;
    email: string;
    mobile: string;
    profileUrl?: string;
  };
  createdAt?: any;
}

export default function CustomersList() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchCustomers();
  }, []);

  useEffect(() => {
    if (!searchTerm) {
      setFilteredCustomers(customers);
      return;
    }
    const lowSearch = searchTerm.toLowerCase();
    const result = customers.filter(c => 
      c.personalInfo?.firstName?.toLowerCase().includes(lowSearch) ||
      c.personalInfo?.lastName?.toLowerCase().includes(lowSearch) ||
      c.personalInfo?.email?.toLowerCase().includes(lowSearch) ||
      c.personalInfo?.mobile?.toLowerCase().includes(lowSearch)
    );
    setFilteredCustomers(result);
  }, [searchTerm, customers]);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, "users"), where("role", "==", "customer"));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() })) as Customer[];
      setCustomers(data);
      setFilteredCustomers(data);
    } catch (error) {
      console.error("Error fetching customers:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Customer Database</h1>
          <p className="text-slate-500 mt-1">Monitor and manage registered platform users</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text"
              placeholder="Search customers..."
              className="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-[5px] outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all w-64 text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[5px] border border-slate-200 shadow-xl shadow-slate-200/40 overflow-hidden">
        {loading ? (
          <div className="p-20 text-center text-slate-500">
            <div className="flex justify-center mb-4">
              <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-[5px] animate-spin" />
            </div>
            Loading customers...
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="p-20 text-center">
            <div className="bg-slate-100 w-16 h-16 rounded-[5px] flex items-center justify-center text-slate-400 mx-auto mb-4">
              <User size={32} />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No Customers Found</h3>
            <p className="text-slate-500">Your search didn't return any results.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="p-6 font-bold text-slate-400 text-xs uppercase tracking-widest">Customer</th>
                  <th className="p-6 font-bold text-slate-400 text-xs uppercase tracking-widest">Contact Details</th>
                  <th className="p-6 font-bold text-slate-400 text-xs uppercase tracking-widest">Trust Status</th>
                  <th className="p-6 font-bold text-slate-400 text-xs uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredCustomers.map((customer) => (
                  <tr key={customer.uid} className="hover:bg-blue-50/30 transition-colors group">
                    <td className="p-6">
                      <div className="flex items-center gap-4">
                        <img 
                          src={customer.personalInfo?.profileUrl || 'https://ui-avatars.com/api/?name=' + customer.personalInfo?.firstName + '&background=016dfb&color=fff'} 
                          alt="Profile" 
                          className="w-12 h-12 rounded-[5px] object-cover shadow-sm group-hover:scale-105 transition-transform"
                        />
                        <div>
                          <p className="font-bold text-slate-900">{customer.personalInfo?.firstName} {customer.personalInfo?.lastName}</p>
                          <p className="text-xs text-slate-400 font-medium">Joined: {customer.createdAt ? new Date(customer.createdAt).toLocaleDateString() : 'Unknown'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-6">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-slate-600 font-medium">
                          <Mail size={14} className="text-slate-300" />
                          {customer.personalInfo?.email}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-600 font-medium">
                          <Phone size={14} className="text-slate-300" />
                          {customer.personalInfo?.mobile}
                        </div>
                      </div>
                    </td>
                    <td className="p-6">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-[5px] self-start w-fit">
                        <Shield size={14} />
                        VERIFIED
                      </div>
                    </td>
                    <td className="p-6 text-right">
                      <Link 
                        href={`/customers/${customer.uid}`}
                        className="bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-600 p-2 rounded-[4px] transition-all inline-flex"
                        title="View Customer Profile"
                      >
                        <ExternalLink size={16} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
