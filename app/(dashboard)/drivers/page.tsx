"use client";

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { Search, CheckCircle2, XCircle, Clock, Mail, Phone, ExternalLink } from 'lucide-react';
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
}

export default function DriversList() {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [filteredDrivers, setFilteredDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const q = query(collection(db, "users"), where("role", "==", "driver"));
    
    // PRODUCTION: Real-time Listener (onSnapshot)
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() })) as Driver[];
      setDrivers(data);
      setLoading(false);
    }, (error) => {
      console.error("Error listening to drivers:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    let result = drivers;
    if (statusFilter !== 'all') result = result.filter(d => d.status === statusFilter);
    if (searchTerm) {
      const lowSearch = searchTerm.toLowerCase();
      result = result.filter(d => 
        d.personalInfo.firstName.toLowerCase().includes(lowSearch) ||
        d.personalInfo.lastName.toLowerCase().includes(lowSearch) ||
        d.personalInfo.email.toLowerCase().includes(lowSearch)
      );
    }
    setFilteredDrivers(result);
  }, [searchTerm, statusFilter, drivers]);

  const handleStatusUpdate = async (uid: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, 'users', uid), { status: newStatus });
    } catch (e) {
      console.error("Error updating status:", e);
    }
  };

  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Driver Registry</h1>
          <div className="flex items-center gap-2 mt-1">
             <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
             <p className="text-slate-500 text-sm">Live Monitoring Active</p>
          </div>
        </div>
        <div className="flex gap-3">
          <input 
            type="text"
            placeholder="Search drivers..."
            className="pl-4 pr-4 py-2 bg-white border border-slate-200 rounded-[5px] outline-none focus:border-blue-500 text-sm w-64"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select 
            className="px-4 py-2 bg-white border border-slate-200 rounded-[5px] outline-none text-sm font-medium"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="approved">Approved</option>
            <option value="pending_verification">Pending</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-[5px] border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-20 text-center text-slate-400">Syncing with database...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100 uppercase text-[10px] font-bold text-slate-400 tracking-widest">
                  <th className="p-6">Driver</th>
                  <th className="p-6">Contact</th>
                  <th className="p-6">Status</th>
                  <th className="p-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredDrivers.map((driver) => (
                  <tr key={driver.uid} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-6">
                      <div className="flex items-center gap-4">
                        <img 
                          src={driver.personalInfo?.profileUrl || 'https://ui-avatars.com/api/?name=Driver'} 
                          className="w-10 h-10 rounded-[5px] object-cover"
                        />
                        <p className="font-bold text-slate-900">{driver.personalInfo?.firstName} {driver.personalInfo?.lastName}</p>
                      </div>
                    </td>
                    <td className="p-6 text-sm text-slate-600">
                      <p>{driver.personalInfo?.email}</p>
                      <p className="text-xs text-slate-400">{driver.personalInfo?.mobile}</p>
                    </td>
                    <td className="p-6">
                      <span className={`px-2 py-1 rounded-[3px] text-[10px] font-bold uppercase ${
                        driver.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {driver.status}
                      </span>
                    </td>
                    <td className="p-6 text-right">
                      <div className="flex justify-end gap-2">
                         {driver.status !== 'approved' && (
                           <button onClick={() => handleStatusUpdate(driver.uid, 'approved')} className="p-1.5 text-green-600 hover:bg-green-50 rounded-[4px]"><CheckCircle2 size={16}/></button>
                         )}
                         <Link href={`/drivers/${driver.uid}`} className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-[4px]"><ExternalLink size={16}/></Link>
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
