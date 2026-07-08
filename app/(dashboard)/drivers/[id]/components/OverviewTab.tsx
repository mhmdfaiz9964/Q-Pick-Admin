import React, { useState } from 'react';
import { User, MapPin, Phone, Mail, Car, ShieldAlert, BadgeCheck, CheckCircle, Activity, Star, CreditCard, Copy, Check, Bell, KeyRound, Ban, IdCard, TrendingUp, Shield, FileWarning } from 'lucide-react';

export default function OverviewTab({ driver, trips, onApprove, onReject, onSuspend, onDelete, onResetPassword, onNotify, onLiveLocation, missingItems = [], isReadyToApprove = false, setActiveTab }: any) {
  const [copied, setCopied] = useState(false);

  const getValue = (paths: any[]) => paths.find(v => v !== undefined && v !== null && v !== '') || 'Not provided';

  // Fallback Extraction
  const fullName = driver.personalInfo?.fullName || driver.fullName || 'Not provided';
  const mobile = driver.personalInfo?.mobile || driver.mobile || 'Not provided';
  const whatsapp = driver.personalInfo?.whatsapp || driver.whatsapp || 'Not provided';
  const email = driver.personalInfo?.email || driver.email || 'Not provided';
  const nic = driver.personalInfo?.nic || driver.nic || 'Not provided';
  
  const currentAddress = getValue([
    driver.personalInfo?.currAddress,
    driver.currAddress,
    driver.personalInfo?.currentAddress,
    driver.currentAddress,
    driver.address?.current,
  ]);
  
  const permanentAddress = getValue([
    driver.personalInfo?.permAddress,
    driver.permAddress,
    driver.personalInfo?.permanentAddress,
    driver.permanentAddress,
    driver.address?.permanent,
  ]);
  
  const profilePic = driver.personalInfo?.profilePicUrl || driver.profilePhotoUrl || null;
  const createdAt = driver.createdAt?.toDate ? driver.createdAt.toDate().toLocaleDateString() : (driver.createdAt ? new Date(driver.createdAt).toLocaleDateString() : 'N/A');

  const vehicleType = driver.vehicleDetails?.vehicleTypeName || driver.vehicleDetails?.vehicleType || driver.vehicleType || 'Not provided';
  const vehicleNo = driver.vehicleDetails?.vehicleNo || driver.vehicleNo || 'Not provided';
  const vehicleModel = getValue([driver.vehicleDetails?.vehicleModel, driver.vehicleModel]);
  const vehicleYear = driver.vehicleDetails?.manufactureYear || driver.vehicleDetails?.vehicleYear || 'N/A';
  const vehicleColor = driver.vehicleDetails?.color || driver.vehicleDetails?.vehicleColor || 'N/A';
  const registeredOwner = driver.vehicleDetails?.registeredOwner || driver.vehicleDetails?.owner || 'N/A';
  const vehiclePhoto = driver.vehicleDetails?.vehiclePhoto?.url || driver.vehicleDetails?.vehiclePhoto || driver.vehiclePhoto || null;
  
  const insuranceStatus = driver.kycDetails?.insurance?.status || 'Pending';
  const revenueStatus = driver.kycDetails?.revenueLicense?.status || 'Pending';
  const verificationStatus = driver.verificationStatus || 'pending';

  const statusColors: any = {
    pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    approved: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    active: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    suspended: 'bg-red-100 text-red-800 border-red-200',
    rejected: 'bg-red-100 text-red-800 border-red-200'
  };

  const currentStatus = driver.status || 'pending';
  const isOnline = driver.isOnline || false;

  const totalTrips = trips?.length || 0;
  const completedTrips = trips?.filter((t: any) => t.status === 'completed').length || 0;
  const cancelledTrips = trips?.filter((t: any) => t.status === 'cancelled').length || 0;
  const rejectedTrips = trips?.filter((t: any) => t.status === 'rejected').length || 0;
  
  const walletBalance = driver.walletBalance?.balance || driver.walletBalance || 0;

  const handleCopyId = () => {
    if (driver.id) {
      navigator.clipboard.writeText(driver.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const shortenId = (id: string) => {
    if (!id) return 'N/A';
    if (id.length <= 8) return id;
    return `${id.substring(0, 4)}...${id.substring(id.length - 3)}`;
  };

  return (
    <div className="w-full space-y-6">
      
      {/* Top Action Bar */}
      <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#E5E7EB] w-full">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Quick Actions</h3>
        <div className="flex flex-wrap items-center gap-3">
          <button 
            onClick={onApprove} 
            disabled={!isReadyToApprove}
            className={`px-5 py-3 text-white text-sm font-bold rounded-xl flex items-center gap-2 shadow-sm transition-all ${
              isReadyToApprove 
                ? 'bg-emerald-600 hover:bg-emerald-700 hover:-translate-y-0.5' 
                : 'bg-emerald-300 cursor-not-allowed opacity-70'
            }`}
          >
            <CheckCircle size={18} /> Approve
          </button>
          <button onClick={onReject} className="px-5 py-3 bg-white text-red-600 text-sm font-bold rounded-xl hover:bg-red-50 hover:-translate-y-0.5 transition-all border border-red-200 flex items-center gap-2 shadow-sm">
            <ShieldAlert size={18} /> Reject
          </button>
          <button onClick={onSuspend} className="px-5 py-3 bg-white text-orange-600 text-sm font-bold rounded-xl hover:bg-orange-50 hover:-translate-y-0.5 transition-all border border-orange-200 flex items-center gap-2 shadow-sm">
            <Ban size={18} /> Suspend
          </button>
          <button onClick={onResetPassword} className="px-5 py-3 bg-white text-slate-700 text-sm font-bold rounded-xl hover:bg-slate-50 hover:-translate-y-0.5 transition-all border border-[#E5E7EB] flex items-center gap-2 shadow-sm">
            <KeyRound size={18} className="text-slate-500" /> Reset Password
          </button>
          <button onClick={onNotify} className="px-5 py-3 bg-white text-slate-700 text-sm font-bold rounded-xl hover:bg-slate-50 hover:-translate-y-0.5 transition-all border border-[#E5E7EB] flex items-center gap-2 shadow-sm">
            <Bell size={18} className="text-[#2563EB]" /> Notify
          </button>
          <button onClick={onLiveLocation} className="px-5 py-3 bg-[#2563EB] text-white text-sm font-bold rounded-xl hover:bg-blue-700 hover:-translate-y-0.5 transition-all flex items-center gap-2 shadow-sm">
            <MapPin size={18} /> Live Location
          </button>
          <button onClick={onDelete} className="px-5 py-3 bg-red-50 text-red-600 text-sm font-bold rounded-xl hover:bg-red-100 hover:-translate-y-0.5 transition-all border border-red-200 flex items-center gap-2 shadow-sm ml-auto">
            <Ban size={18} /> Delete Driver
          </button>
        </div>
      </div>

      {/* 2-Column Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
        
        {/* Pre-Approval Check Block */}
        {!isReadyToApprove && missingItems?.length > 0 && (
          <div className="bg-orange-50 border border-orange-200 rounded-[24px] p-6 w-full lg:col-span-2 shadow-sm">
            <div className="flex items-start gap-4">
              <ShieldAlert size={28} className="text-orange-600 shrink-0" />
              <div className="flex-1">
                <h3 className="text-lg font-bold text-orange-800">Cannot Approve Driver</h3>
                <p className="text-orange-700 text-sm mt-1 mb-4">The following items must be completed or approved before this driver can be approved:</p>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-orange-800 font-medium">
                  {missingItems.map((item: string, i: number) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-orange-600 shrink-0"></span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* 1. Profile Card */}
        <div className="bg-white rounded-[24px] shadow-sm border border-[#E5E7EB] w-full p-7 lg:col-span-2">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="w-[120px] h-[120px] rounded-full bg-slate-100 border-4 border-[#E5E7EB] overflow-hidden shrink-0 flex items-center justify-center">
              {profilePic ? (
                <img src={profilePic} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <User size={48} className="text-slate-400" />
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <h2 className="text-3xl font-black text-slate-800 break-words whitespace-normal leading-tight mb-2">{fullName}</h2>
              <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-[#E5E7EB] w-max group relative">
                <span className="text-sm font-mono font-bold text-slate-700">{shortenId(driver.id)}</span>
                <button onClick={handleCopyId} className="text-slate-400 hover:text-[#2563EB] transition p-1">
                  {copied ? <Check size={16} className="text-emerald-500" /> : <Copy size={16} />}
                </button>
                {copied && (
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] py-1 px-2 rounded font-medium whitespace-nowrap">
                    Copied!
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-3 md:items-end w-full md:w-auto">
              <div className="flex gap-2 flex-wrap">
                <span className={`px-4 py-1.5 text-xs font-black uppercase tracking-wider rounded-lg border ${statusColors[currentStatus] || statusColors.pending}`}>
                  {currentStatus}
                </span>
                <span className={`px-4 py-1.5 text-xs font-black uppercase tracking-wider rounded-lg border ${isOnline ? 'bg-blue-50 text-blue-600 border-blue-200' : 'bg-slate-50 text-slate-500 border-[#E5E7EB]'}`}>
                  {isOnline ? 'Online' : 'Offline'}
                </span>
                <span className={`px-4 py-1.5 text-xs font-black uppercase tracking-wider rounded-lg border ${verificationStatus === 'verified' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-50 text-slate-500 border-[#E5E7EB]'}`}>
                  {verificationStatus}
                </span>
              </div>
              <div className="text-sm font-medium text-slate-500 bg-slate-50 px-4 py-2 rounded-xl border border-slate-200">
                Joined: <span className="text-slate-800 font-bold">{createdAt}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Contact Card */}
        <div className="bg-white p-7 rounded-[24px] shadow-sm border border-[#E5E7EB] w-full">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-2">
            <User size={20} /> Contact Details
          </h3>
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                <Phone size={22} className="text-[#2563EB]" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Mobile Number</p>
                <p className="text-lg font-semibold text-slate-800 break-words whitespace-normal">{mobile}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center shrink-0">
                <Phone size={22} className="text-green-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">WhatsApp</p>
                <p className="text-lg font-semibold text-slate-800 break-words whitespace-normal">{whatsapp}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center shrink-0">
                <Mail size={22} className="text-purple-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Email Address</p>
                <p className="text-lg font-semibold text-slate-800 break-words whitespace-normal">{email}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center shrink-0 border border-slate-200">
                <IdCard size={22} className="text-slate-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">NIC</p>
                <p className="text-lg font-semibold text-slate-800 break-words whitespace-normal">{nic}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center shrink-0">
                <MapPin size={22} className="text-orange-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Current Address</p>
                <p className="text-base font-semibold text-slate-800 break-words whitespace-normal leading-relaxed">{currentAddress}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-teal-50 flex items-center justify-center shrink-0">
                <MapPin size={22} className="text-teal-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Permanent Address</p>
                <p className="text-base font-semibold text-slate-800 break-words whitespace-normal leading-relaxed">{permanentAddress}</p>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Vehicle Card */}
        <div className="bg-white p-7 rounded-[24px] shadow-sm border border-[#E5E7EB] w-full">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-2">
            <Car size={20} /> Vehicle Profile
          </h3>
          
          <div className="w-full h-48 bg-slate-50 rounded-[20px] mb-8 overflow-hidden flex items-center justify-center border border-[#E5E7EB]">
            {vehiclePhoto ? (
               <img src={vehiclePhoto} alt="Vehicle" className="w-full h-full object-cover" />
            ) : (
               <Car size={64} className="text-slate-300" />
            )}
          </div>
          
          <div className="space-y-6">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Vehicle Model</p>
              <p className="text-2xl font-black text-slate-800 break-words whitespace-normal leading-tight">{vehicleModel}</p>
            </div>
            
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Registration Number</p>
              <p className="text-xl font-bold text-[#2563EB] break-words whitespace-normal">{vehicleNo}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Type</span>
                <span className="text-lg font-semibold text-slate-800 break-words whitespace-normal">{vehicleType}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Year & Color</span>
                <span className="text-lg font-semibold text-slate-800 break-words whitespace-normal">{vehicleYear} • {vehicleColor}</span>
              </div>
              <div className="flex flex-col gap-1 sm:col-span-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Registered Owner</span>
                <span className="text-lg font-semibold text-slate-800 break-words whitespace-normal">{registeredOwner}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
              <div className={`p-4 rounded-xl border ${insuranceStatus.toLowerCase() === 'approved' ? 'bg-emerald-50 border-emerald-200' : 'bg-orange-50 border-orange-200'}`}>
                <div className="flex items-center gap-2 mb-1">
                  <Shield size={16} className={insuranceStatus.toLowerCase() === 'approved' ? 'text-emerald-600' : 'text-orange-600'} />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-600">Insurance</span>
                </div>
                <span className={`text-sm font-bold uppercase ${insuranceStatus.toLowerCase() === 'approved' ? 'text-emerald-700' : 'text-orange-700'}`}>
                  {insuranceStatus}
                </span>
              </div>

              <div className={`p-4 rounded-xl border ${revenueStatus.toLowerCase() === 'approved' ? 'bg-emerald-50 border-emerald-200' : 'bg-orange-50 border-orange-200'}`}>
                <div className="flex items-center gap-2 mb-1">
                  <FileWarning size={16} className={revenueStatus.toLowerCase() === 'approved' ? 'text-emerald-600' : 'text-orange-600'} />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-600">Revenue License</span>
                </div>
                <span className={`text-sm font-bold uppercase ${revenueStatus.toLowerCase() === 'approved' ? 'text-emerald-700' : 'text-orange-700'}`}>
                  {revenueStatus}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 4. Statistics Card */}
        <div className="bg-white p-7 rounded-[24px] shadow-sm border border-[#E5E7EB] w-full lg:col-span-2">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-2">
            <TrendingUp size={20} /> Performance & Earnings
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            
            {/* KPI Cards */}
            <div className="bg-blue-50 p-6 rounded-[20px] border border-blue-100 flex flex-col justify-center">
              <div className="flex items-center gap-2 mb-2">
                <Activity size={20} className="text-[#2563EB]" />
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Trips</span>
              </div>
              <span className="text-3xl font-black text-slate-800 break-words whitespace-normal">{totalTrips}</span>
            </div>

            <div className="bg-emerald-50 p-6 rounded-[20px] border border-emerald-100 flex flex-col justify-center">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle size={20} className="text-emerald-600" />
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Completed</span>
              </div>
              <span className="text-3xl font-black text-slate-800 break-words whitespace-normal">{completedTrips}</span>
            </div>

            <div className="bg-red-50 p-6 rounded-[20px] border border-red-100 flex flex-col justify-center">
              <div className="flex items-center gap-2 mb-2">
                <Ban size={20} className="text-red-500" />
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Cancelled</span>
              </div>
              <span className="text-3xl font-black text-slate-800 break-words whitespace-normal">{cancelledTrips}</span>
            </div>

            <div className="bg-yellow-50 p-6 rounded-[20px] border border-yellow-100 flex flex-col justify-center">
              <div className="flex items-center gap-2 mb-2">
                <Star size={20} className="text-yellow-600" />
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Rating</span>
              </div>
              <span className="text-3xl font-black text-slate-800 break-words whitespace-normal">{driver.rating || 'N/A'}</span>
            </div>

            <div className="md:col-span-4 grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
              <div className="bg-slate-50 p-6 rounded-[20px] border border-slate-200">
                <div className="flex items-center gap-2 mb-4">
                  <CreditCard size={20} className="text-slate-500" />
                  <span className="text-sm font-bold text-slate-600 uppercase tracking-wider">Current Wallet Balance</span>
                </div>
                <span className="text-4xl font-black text-emerald-600 break-words whitespace-normal">Rs. {parseFloat(walletBalance).toFixed(2)}</span>
              </div>
              
              <div className="bg-slate-50 p-6 rounded-[20px] border border-slate-200 space-y-4">
                <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                   <span className="text-sm font-medium text-slate-600">Today's Earnings</span>
                   <span className="text-base font-bold text-slate-800">Rs. 0.00</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                   <span className="text-sm font-medium text-slate-600">Weekly Earnings</span>
                   <span className="text-base font-bold text-slate-800">Rs. 0.00</span>
                </div>
                <div className="flex justify-between items-center">
                   <span className="text-sm font-medium text-slate-600">Total Earnings</span>
                   <span className="text-base font-bold text-slate-800">Rs. 0.00</span>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
