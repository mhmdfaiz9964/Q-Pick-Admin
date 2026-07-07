"use client";

import React, { useEffect, useState } from 'react';
import { db } from '@/lib/firebaseConfig';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { Shield, Settings, User, FileText, CheckCircle, XCircle } from 'lucide-react';
import DataTable from '@/components/DataTable';

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const q = query(collection(db, 'system_logs'), orderBy('createdAt', 'desc'), limit(100));
        const snap = await getDocs(q);
        setLogs(snap.docs.map(doc => ({ id: doc.id, ...doc.data() as any })));
      } catch (err) {
        console.error('Failed to fetch logs:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  const getActionIcon = (action: string) => {
    if (!action) return <Settings size={16} className="text-slate-500" />;
    if (action.includes('REJECT')) return <XCircle size={16} className="text-red-500" />;
    if (action.includes('APPROVE') || action.includes('VERIFIED')) return <CheckCircle size={16} className="text-emerald-500" />;
    if (action.includes('STATUS')) return <Shield size={16} className="text-blue-500" />;
    if (action.includes('DOC')) return <FileText size={16} className="text-orange-500" />;
    return <Settings size={16} className="text-slate-500" />;
  };

  const columns = [
    {
      key: 'date',
      header: 'Timestamp',
      render: (log: any) => {
        if (!log.createdAt) return <span>N/A</span>;
        const date = log.createdAt?.toDate ? log.createdAt.toDate() : new Date(log.createdAt);
        return (
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-slate-700">{date.toLocaleDateString()}</span>
            <span className="text-xs text-slate-500 font-mono">{date.toLocaleTimeString()}</span>
          </div>
        );
      }
    },
    {
      key: 'action',
      header: 'Action',
      render: (log: any) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0 border border-slate-200">
            {getActionIcon(log.action)}
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-slate-800 text-sm tracking-wide">{(log.action || 'UNKNOWN').replace(/_/g, ' ')}</span>
            <span className="text-xs text-slate-500">{log.module || 'System'}</span>
          </div>
        </div>
      )
    },
    {
      key: 'admin',
      header: 'Performed By',
      render: (log: any) => (
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
            <User size={12} className="text-blue-600" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-slate-700">{log.adminName || 'Admin'}</span>
            <span className="text-[10px] text-slate-400 font-mono">{log.ipAddress || 'Unknown IP'}</span>
          </div>
        </div>
      )
    },
    {
      key: 'details',
      header: 'Details',
      render: (log: any) => (
        <div className="text-xs text-slate-600 max-w-sm whitespace-pre-wrap font-mono bg-slate-50 p-2 rounded border border-slate-100 max-h-24 overflow-y-auto">
          {log.details ? JSON.stringify(log.details, null, 2) : 'No additional details'}
        </div>
      )
    }
  ];

  return (
    <div className="max-w-[1600px] mx-auto pb-12">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">System Activity Logs</h1>
          <p className="text-slate-500 text-sm">Monitor all administrative actions and security events.</p>
        </div>
      </div>

      <DataTable 
        columns={columns}
        data={logs}
        totalItems={logs.length}
        page={1}
        limit={100}
        onPageChange={() => {}}
        onLimitChange={() => {}}
        onSearch={() => {}}
        isLoading={loading}
        emptyStateTitle="No Logs Found"
        emptyStateDesc="There are no system logs recorded yet."
      />
    </div>
  );
}
