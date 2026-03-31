"use client";

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';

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
  kyc: {
    nicFrontUrl?: string;
    nicBackUrl?: string;
  };
  createdAt: string;
}

export default function DriversList() {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDrivers();
  }, []);

  const fetchDrivers = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, "users"), where("role", "==", "driver"));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() })) as Driver[];
      setDrivers(data);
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
    <div className="p-10 space-y-8">
      <div>
        <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">Driver Management</h1>
        <p className="text-slate-500 mt-2 text-lg">Approve, reject, and manage driver accounts.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading drivers...</div>
        ) : drivers.length === 0 ? (
          <div className="p-8 text-center text-slate-500">No drivers found.</div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="p-4 font-semibold text-slate-600">Profile</th>
                <th className="p-4 font-semibold text-slate-600">Name</th>
                <th className="p-4 font-semibold text-slate-600">Email</th>
                <th className="p-4 font-semibold text-slate-600">Status</th>
                <th className="p-4 font-semibold text-slate-600 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {drivers.map((driver) => (
                <tr key={driver.uid} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="p-4">
                    <img 
                      src={driver.personalInfo?.profileUrl || 'https://via.placeholder.com/40'} 
                      alt="Profile" 
                      className="w-10 h-10 rounded-full object-cover border border-slate-200"
                    />
                  </td>
                  <td className="p-4 font-medium text-slate-800">
                    {driver.personalInfo?.firstName} {driver.personalInfo?.lastName}
                  </td>
                  <td className="p-4 text-slate-500">{driver.personalInfo?.email}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full bg-opacity-20 ${
                      driver.status === 'approved' ? 'bg-green-500 text-green-700' : 
                      driver.status === 'pending_verification' ? 'bg-amber-500 text-amber-700' : 
                      'bg-red-500 text-red-700'
                    }`}>
                      {driver.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </td>
                  <td className="p-4 flex gap-2 justify-center">
                    {driver.status === 'pending_verification' && (
                      <>
                        <button 
                          onClick={() => handleStatusUpdate(driver.uid, 'approved')}
                          className="bg-green-100 text-green-700 hover:bg-green-200 px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors"
                        >
                          Approve
                        </button>
                        <button 
                          onClick={() => handleStatusUpdate(driver.uid, 'rejected')}
                          className="bg-red-100 text-red-700 hover:bg-red-200 px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    <button className="bg-blue-100 text-blue-700 hover:bg-blue-200 px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors">
                      View details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
