"use client";

import React, { useState, useEffect } from 'react';
import DataTable from '@/components/DataTable';
import { db } from '@/lib/firebaseConfig';
import { collection, getDocs, query, limit, orderBy } from 'firebase/firestore';

export default function LogsPage() {
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const q = query(collection(db, 'system_logs'), orderBy('createdAt', 'desc'), limit(50));
        const snapshot = await getDocs(q);
        setData(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const columns = [
    { key: 'action', header: 'Action' },
    { key: 'module', header: 'Module' },
    { key: 'performedBy', header: 'Performed By' }
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6 text-slate-800">System Logs</h1>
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
