"use client";

import React, { useState, useEffect } from 'react';
import DataTable from '@/components/DataTable';
import { db } from '@/lib/firebaseConfig';
import { collection, getDocs, query, limit, orderBy } from 'firebase/firestore';

export default function RolesPage() {
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'), limit(50));
        const snapshot = await getDocs(q);
        setData(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any)).filter((u: any) => u.role === 'admin' || u.role === 'super_admin'));
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const columns = [
    { key: 'id', header: 'User ID' },
    { key: 'role', header: 'Role' },
    { key: 'email', header: 'Email' }
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6 text-slate-800">Roles & Permissions</h1>
      <DataTable 
        columns={columns}
        data={data}
        page={1}
        limit={25}
        onPageChange={() => {}}
        onLimitChange={() => {}}
        onSearch={() => {}}
        isLoading={isLoading}
      />
    </div>
  );
}
