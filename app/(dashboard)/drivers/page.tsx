"use client";

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';
import { Search, Filter, MoreVertical, CheckCircle2, XCircle, Clock, User, Mail, Phone, ExternalLink } from 'lucide-react';
import Link from 'next/link';

interface Driver {
  uid: string;
  status: string;
  personalInfo: {
    firstName: string;
    lastName: string;
    email: string;
    mobile: string;
    profileUrl?: string;
  };
  createdAt: string;
}

export default function DriversList() {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [filteredDrivers, setFilteredDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchDrivers();
  }, []);

  useEffect(() => {
    let result = drivers;
    
    if (statusFilter !== 'all') {
      result = result.filter(d => d.status === statusFilter);
    }
    
    if (searchTerm) {
      const lowSearch = searchTerm.toLowerCase();
      result = result.filter(d => 
        d.personalInfo.firstName.toLowerCase().includes(lowSearch) ||
        d.personalInfo.lastName.toLowerCase().includes(lowSearch) ||
        d.personalInfo.email.toLowerCase().includes(lowSearch) ||
        d.personalInfo.mobile.toLowerCase().includes(lowSearch)
      );
    }
    
    setFilteredDrivers(result);
  }, [searchTerm, statusFilter, drivers]);

  const fetchDrivers = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, "users"), where("role", "==", "driver"));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() })) as Driver[];
      setDrivers(data);
      setFilteredDrivers(data);
    } catch (error) {
      console.error("Error fetching drivers:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (uid: string, newStatus: string) => {
    try {
      const driverRef = doc(db, 'users', uid);
      await updateDoc(driverRef, { status: newStatus });
      fetchDrivers(); // refresh list
    } catch (e) {
      console.error("Error updating status:", e);
    }
  };

  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Driver Registry</h1>
          <p className="text-slate-500 mt-1">Manage driver applications and active fleet members</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text"
              placeholder="Search name, email, phone..."
              className="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-[5px] outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all w-64 text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            className="px-4 py-2.5 bg-white border border-slate-200 rounded-[5px] outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-sm font-medium text-slate-600"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="approved">Approved</option>
            <option value="pending_verification">Pending</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-[5px] border border-slate-200 shadow-xl shadow-slate-200/40 overflow-hidden">
        {loading ? (
          <div className="p-20 text-center">
            <div className="flex justify-center mb-4">
              <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-[5px] animate-spin" />
            </div>
            <p className="text-slate-500 font-medium tracking-wide">Retrieving fleet data...</p>
          </div>
        ) : filteredDrivers.length === 0 ? (
          <div className="p-20 text-center">
            <div className="bg-slate-100 w-16 h-16 rounded-[5px] flex items-center justify-center text-slate-400 mx-auto mb-4">
              <User size={32} />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No Drivers Found</h3>
            <p className="text-slate-500">No drivers match your current search or filter criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="p-6 font-bold text-slate-400 text-xs uppercase tracking-widest">Driver</th>
                  <th className="p-6 font-bold text-slate-400 text-xs uppercase tracking-widest">Contact Information</th>
                  <th className="p-6 font-bold text-slate-400 text-xs uppercase tracking-widest">Registration Status</th>
                  <th className="p-6 font-bold text-slate-400 text-xs uppercase tracking-widest text-right">Management</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredDrivers.map((driver) => (
                  <tr key={driver.uid} className="hover:bg-blue-50/30 transition-colors group">
                    <td className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <img 
                            src={driver.personalInfo?.profileUrl || 'https://ui-avatars.com/api/?name=' + driver.personalInfo?.firstName + '&background=009afc&color=fff'} 
                            alt="Profile" 
                            className="w-12 h-12 rounded-[5px] object-cover shadow-sm group-hover:scale-105 transition-transform"
                          />
                          <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-[5px] border-2 border-white ${
                            driver.status === 'approved' ? 'bg-green-500' : 'bg-amber-500'
                          }`} />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{driver.personalInfo?.firstName} {driver.personalInfo?.lastName}</p>
                          <p className="text-xs text-slate-400 font-medium">ID: {driver.uid.slice(0, 8)}...</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-6">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-slate-600 font-medium">
                          <Mail size={14} className="text-slate-300" />
                          {driver.personalInfo?.email}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-600 font-medium">
                          <Phone size={14} className="text-slate-300" />
                          {driver.personalInfo?.mobile}
                        </div>
                      </div>
                    </td>
                    <td className="p-6">
                      <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-[5px] text-xs font-bold ${
                        driver.status === 'approved' ? 'bg-green-100 text-green-700' : 
                        driver.status === 'pending_verification' ? 'bg-amber-100 text-amber-700' : 
                        'bg-red-100 text-red-700'
                      }`}>
                        {driver.status === 'approved' ? <CheckCircle2 size={14} /> : 
                         driver.status === 'pending_verification' ? <Clock size={14} /> : <XCircle size={14} />}
                        {driver.status.replace('_', ' ').toUpperCase()}
                      </div>
                    </td>
                    <td className="p-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {driver.status === 'pending_verification' && (
                          <div className="flex gap-2">
                            <button 
                              onClick={() => handleStatusUpdate(driver.uid, 'approved')}
                              className="bg-green-600 hover:bg-green-700 text-white p-2 rounded-[4px] transition-all shadow-lg shadow-green-600/20"
                              title="Approve Driver"
                            >
                              <CheckCircle2 size={16} />
                            </button>
                            <button 
                              onClick={() => handleStatusUpdate(driver.uid, 'rejected')}
                              className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-[4px] transition-all shadow-lg shadow-red-500/20"
                              title="Reject Driver"
                            >
                              <XCircle size={16} />
                            </button>
                          </div>
                        )}
                        <Link 
                          href={`/drivers/${driver.uid}`}
                          className="bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-600 p-2 rounded-[4px] transition-all"
                          title="View Details"
                        >
                          <ExternalLink size={16} />
                        </Link>
                      </div>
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
