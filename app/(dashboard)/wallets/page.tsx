"use client";

import React, { useState, useEffect } from 'react';
import DataTable from '@/components/DataTable';
import { db } from '@/lib/firebaseConfig';
import { collection, getDocs, query, limit, orderBy, startAfter, getCountFromServer } from 'firebase/firestore';
import WalletAdjustmentModal from '@/components/modals/WalletAdjustmentModal';
import { Wallet, History } from 'lucide-react';
import Link from 'next/link';

export default function WalletsPage() {
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [totalItems, setTotalItems] = useState(0);
  const [lastVisibleDocs, setLastVisibleDocs] = useState<any[]>([]);
  
  const [selectedUser, setSelectedUser] = useState<any>(null);

  const fetchWallets = async (currentPage: number, currentSearch: string) => {
    setIsLoading(true);
    try {
      let qBase = collection(db, 'users');
      let constraints: any[] = [orderBy('createdAt', 'desc')];

      try {
        const countSnap = await getCountFromServer(query(qBase, ...constraints));
        setTotalItems(countSnap.data().count);
      } catch (e) {
        console.warn("Count query failed:", e);
      }

      let finalConstraints = [...constraints];
      
      if (currentPage > 1 && lastVisibleDocs[currentPage - 2]) {
        finalConstraints.push(startAfter(lastVisibleDocs[currentPage - 2]));
      }
      
      finalConstraints.push(limit(pageSize));

      const q = query(qBase, ...finalConstraints);
      const snapshot = await getDocs(q);
      
      const docsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() as any }));
      
      if (snapshot.docs.length > 0) {
        const newCursors = [...lastVisibleDocs];
        newCursors[currentPage - 1] = snapshot.docs[snapshot.docs.length - 1];
        setLastVisibleDocs(newCursors);
      }

      const filteredData = currentSearch 
        ? docsData.filter(d => 
            d.fullName?.toLowerCase().includes(currentSearch.toLowerCase()) ||
            d.personalInfo?.fullName?.toLowerCase().includes(currentSearch.toLowerCase()) ||
            d.id.includes(currentSearch)
          )
        : docsData;

      setData(filteredData);
    } catch (error: any) {
      console.error("Failed to fetch wallets:", error);
      alert("Failed to load wallets. " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWallets(page, searchTerm);
  }, [page, pageSize, searchTerm]);

  const handleSearch = (query: string) => {
    setSearchTerm(query);
    setPage(1);
    setLastVisibleDocs([]);
  };

  const columns = [
    { 
      key: 'user', 
      header: 'User',
      render: (user: any) => {
        const name = user.fullName || user.personalInfo?.fullName || 'Unknown User';
        return (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden flex-shrink-0 border border-slate-200">
              <img src={user.profileImage || user.personalInfo?.profileImage || `https://ui-avatars.com/api/?name=${name}&background=e2e8f0`} alt="Avatar" className="w-full h-full object-cover" />
            </div>
            <div>
              <p className="font-bold text-slate-800">{name}</p>
              <p className="text-xs text-slate-500 font-mono">#{user.id.substring(0, 8)}</p>
            </div>
          </div>
        );
      }
    },
    { 
      key: 'role', 
      header: 'Role',
      render: (user: any) => (
        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold uppercase tracking-wider border border-slate-200">
          {user.role || 'customer'}
        </span>
      )
    },
    { 
      key: 'walletBalance', 
      header: 'Balance',
      render: (user: any) => {
        const bal = user.walletBalance?.totalEarnings || user.walletBalance || 0;
        return (
          <span className={`font-bold ${bal < 0 ? 'text-red-600' : 'text-emerald-600'}`}>
            Rs. {bal}
          </span>
        );
      }
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (user: any) => (
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setSelectedUser(user)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-xs font-bold transition-colors"
          >
            <Wallet size={14} /> Adjust
          </button>
          <button className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 text-slate-600 hover:bg-slate-100 rounded-lg text-xs font-bold transition-colors">
            <History size={14} /> History
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="max-w-[1200px] mx-auto pb-12 p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Wallet Management</h1>
          <p className="text-slate-500 text-sm">Manage user balances, process credits, and debit adjustments.</p>
        </div>
      </div>

      <DataTable 
        columns={columns}
        data={data}
        totalItems={totalItems}
        page={page}
        limit={pageSize}
        onPageChange={setPage}
        onLimitChange={(l) => { setPageSize(l); setPage(1); setLastVisibleDocs([]); }}
        onSearch={handleSearch}
        searchPlaceholder="Search by name or ID..."
        isLoading={isLoading}
      />

      <WalletAdjustmentModal 
        isOpen={!!selectedUser}
        user={selectedUser}
        onClose={() => setSelectedUser(null)}
        onSuccess={() => {
          setPage(1);
          setLastVisibleDocs([]);
          fetchWallets(1, searchTerm);
        }}
      />
    </div>
  );
}
