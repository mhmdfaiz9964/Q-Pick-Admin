import React, { useState, useEffect } from 'react';
import { Image as ImageIcon, IdCard, Car, Shield, CheckCircle, XCircle, Clock, FileText, PenLine, History } from 'lucide-react';
import { db } from '@/lib/firebaseConfig';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';
import DocumentActionButtons from './DocumentActionButtons';
  
export default function DocumentsTab({ driver, onApproveDoc, onRejectDoc }: any) {
  const [historyLogs, setHistoryLogs] = useState<any[]>([]);

  useEffect(() => {
    if (!driver?.id) return;
    const fetchHistory = async () => {
      try {
        const q = query(
          collection(db, 'users', driver.id, 'document_history'),
          orderBy('changedAt', 'desc')
        );
        const snap = await getDocs(q);
        setHistoryLogs(snap.docs.map(d => d.data()));
      } catch (err) {
        console.error('Failed to fetch document history:', err);
      }
    };
    fetchHistory();
  }, [driver?.id]);

  // Consolidate documents from fallbacks
  const documents = [
    {
      key: 'nicFront',
      title: 'NIC Front',
      titleSI: 'ජාතික හැඳුනුම්පත (ඉදිරිපස)',
      icon: IdCard,
      data: { ...(driver.kycDetails?.nicFront || {}), url: driver.kycDetails?.nicFront?.url || driver.kycDetails?.nicFront?.imageUrl || driver.personalInfo?.nicFrontUrl || driver.nicFront || driver.nicFrontUrl }
    },
    {
      key: 'nicBack',
      title: 'NIC Back',
      titleSI: 'ජාතික හැඳුනුම්පත (පිටුපස)',
      icon: IdCard,
      data: { ...(driver.kycDetails?.nicBack || {}), url: driver.kycDetails?.nicBack?.url || driver.kycDetails?.nicBack?.imageUrl || driver.personalInfo?.nicBackUrl || driver.nicBack || driver.nicBackUrl }
    },
    {
      key: 'license',
      title: 'Driving License',
      titleSI: 'රියදුරු බලපත්රය',
      icon: Car,
      data: { ...(driver.kycDetails?.license || {}), url: driver.kycDetails?.license?.url || driver.kycDetails?.license?.imageUrl || driver.driverDetails?.licenseDoc?.url || driver.driverDetails?.licenseDocUrl || driver.driverDetails?.licenseDoc || driver.licenseFront || driver.licenseFrontUrl }
    },
    {
      key: 'insurance',
      title: 'Insurance Document',
      titleSI: 'රක්ෂණ ලියවිල්ල',
      icon: Shield,
      data: { ...(driver.kycDetails?.insurance || {}), url: driver.kycDetails?.insurance?.url || driver.kycDetails?.insurance?.imageUrl || driver.vehicleDetails?.insuranceDoc?.url || driver.vehicleDetails?.insuranceDocUrl || driver.vehicleDetails?.insuranceDoc || driver.vehicleInsurance || driver.vehicleInsuranceUrl }
    },
    {
      key: 'revenueLicense',
      title: 'Revenue License',
      titleSI: 'ආදායම් බලපත්රය',
      icon: FileText,
      data: { ...(driver.kycDetails?.revenueLicense || {}), url: driver.kycDetails?.revenueLicense?.url || driver.kycDetails?.revenueLicense?.imageUrl || driver.vehicleDetails?.revenueLicensePhoto?.url || driver.vehicleDetails?.revenueLicensePhotoUrl || driver.vehicleDetails?.revenueLicensePhoto || driver.revenueLicense || driver.revenueLicenseUrl }
    },
    {
      key: 'vehiclePhoto',
      title: 'Vehicle Photo',
      titleSI: 'වාහනයේ ඡායාරූපය',
      icon: ImageIcon,
      data: { ...(driver.kycDetails?.vehiclePhoto || {}), url: driver.kycDetails?.vehiclePhoto?.url || driver.kycDetails?.vehiclePhoto?.imageUrl || driver.vehicleDetails?.vehiclePhoto || driver.vehicleDetails?.vehiclePhotoUrl || driver.vehiclePhoto || driver.vehiclePhotoUrl }
    },
    {
      key: 'signature',
      title: 'Signature',
      titleSI: 'අත්සන',
      icon: PenLine,
      data: { ...(driver.kycDetails?.signature || {}), url: driver.kycDetails?.signature?.url || driver.kycDetails?.signature?.imageUrl || driver.signatureUri || driver.declaration?.signatureUri }
    }
  ];

  const DocumentCard = ({ doc }: any) => {
    const docData = doc.data;
    const Icon = doc.icon;
    const docHistory = historyLogs.filter(h => h.docKey === doc.key);
    
    if (!docData || !docData.url) {
      return (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col items-center justify-center h-72">
          <Icon size={48} className="text-slate-200 mb-4" />
          <h3 className="text-sm font-bold text-slate-400">{doc.title} Missing</h3>
        </div>
      );
    }

    const status = docData.status || 'pending';
    const uploadDate = docData.uploadedAt ? new Date(docData.uploadedAt).toLocaleDateString() : 'N/A';

    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
        <div className="bg-slate-50 p-4 border-b border-slate-200 flex flex-col gap-2">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Icon size={18} className="text-[#2563EB]" /> {doc.title}
            </h3>
            {status === 'approved' && <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-1 rounded-full"><CheckCircle size={10}/> Approved</span>}
            {status === 'rejected' && <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-red-700 bg-red-100 px-2 py-1 rounded-full"><XCircle size={10}/> Rejected</span>}
            {status === 'pending' && <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-yellow-700 bg-yellow-100 px-2 py-1 rounded-full"><Clock size={10}/> Pending</span>}
          </div>
          <div className="flex justify-between items-center mt-1">
             <span className="text-xs text-slate-500 font-semibold">{doc.titleSI}</span>
             <span className="text-[10px] text-slate-400 font-mono">Uploaded: {uploadDate}</span>
          </div>
        </div>
        
        <div className="p-4 flex-1 bg-slate-100 flex flex-col gap-4">
          {doc.oldUrl ? (
            <div className="flex gap-4 w-full">
              {/* Previous Rejected Image */}
              <div className="flex-1">
                <p className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Previous (Rejected)</p>
                <div className="relative w-full h-40 rounded-xl overflow-hidden shadow-sm border-2 border-red-200 bg-red-50 opacity-80">
                  <img src={doc.oldUrl} alt={doc.title + ' old'} className="w-full h-full object-contain" />
                </div>
                {doc.lastRejectionReason && (
                  <p className="text-xs text-red-600 mt-2 bg-red-50 p-2 rounded-lg border border-red-100">
                    <strong>Reason:</strong> {doc.lastRejectionReason}
                  </p>
                )}
              </div>
              
              {/* Current Image */}
              <div className="flex-1">
                <p className="text-xs font-bold text-emerald-600 mb-2 uppercase tracking-wider">Current Image</p>
                <div className="relative w-full h-40 rounded-xl overflow-hidden shadow-sm border-2 border-emerald-200 bg-white">
                  <img src={doc.url} alt={doc.title} className="w-full h-full object-contain" />
                </div>
                {doc.reuploadedAt && (
                  <p className="text-xs text-blue-600 mt-2 bg-blue-50 p-2 rounded-lg border border-blue-100 font-semibold">
                    Re-uploaded: {new Date(doc.reuploadedAt).toLocaleString()}
                  </p>
                )}
                {doc.status === 'rejected' && doc.rejectionReason && (
                  <div className="mt-2 w-full bg-red-50 p-2 rounded-lg border border-red-100 text-xs text-red-700">
                    <strong>Reason:</strong> {doc.rejectionReason}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center">
              <div className="relative w-full h-48 rounded-xl overflow-hidden shadow-sm border border-slate-200 bg-white">
                 <img src={docData.url} alt={doc.title} className="w-full h-full object-contain" />
              </div>
              {status === 'rejected' && docData.rejectionReason && (
                <div className="mt-4 w-full bg-red-50 p-3 rounded-lg border border-red-100 text-sm text-red-700">
                  <strong>Reason:</strong> {docData.rejectionReason}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-100 flex gap-2">
           <DocumentActionButtons
             status={status}
             onView={() => window.open(docData.url, '_blank')}
             onApprove={() => onApproveDoc(doc.key, 'approved')}
             onReject={() => onRejectDoc(doc.key, 'rejected')}
           />
        </div>

        {/* Version History Section */}
        {docHistory.length > 0 && (
          <div className="p-4 border-t border-slate-200 bg-slate-50">
            <h4 className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2 mb-3">
              <History size={14} /> Version History
            </h4>
            <div className="space-y-3 max-h-40 overflow-y-auto pr-1">
              {docHistory.map((h: any, i: number) => (
                <div key={i} className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm text-xs relative pl-8">
                  <div className="absolute left-3 top-3 w-2 h-2 rounded-full bg-blue-500"></div>
                  <div className="absolute left-4 top-5 w-px h-[calc(100%+12px)] bg-slate-200 -z-0"></div>
                  
                  <div className="flex justify-between items-start z-10 relative">
                    <span className="font-semibold text-slate-700">
                      Status changed to <span className={h.newStatus === 'approved' ? 'text-emerald-600' : h.newStatus === 'rejected' ? 'text-red-600' : 'text-slate-600'}>{h.newStatus}</span>
                    </span>
                    <span className="text-slate-400 font-mono text-[10px]">{new Date(h.changedAt).toLocaleDateString()}</span>
                  </div>
                  {h.newReason && (
                    <div className="mt-1 text-red-600 font-medium">Reason: {h.newReason}</div>
                  )}
                  {h.previousUrl && (
                    <a href={h.previousUrl} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline mt-1 inline-block">
                      View previous image
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2">
        <ImageIcon size={24} className="text-[#2563EB]" /> All Documents
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {documents.map((doc, idx) => (
          <DocumentCard key={idx} doc={doc} />
        ))}
      </div>
    </div>
  );
}
