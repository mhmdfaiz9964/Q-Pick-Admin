import React from 'react';
import { 
  Users, UserCheck, Car, MapPin, Search, CheckCircle, 
  Ban, DollarSign, PieChart, Star, Clock 
} from 'lucide-react';

export default function KPICards({ data, loading }: { data: any, loading: boolean }) {
  const cards = [
    { label: 'Online Drivers', value: data.onlineDrivers, icon: UserCheck, color: 'text-emerald-500', bg: 'bg-emerald-50', border: 'border-emerald-100', trend: '+18.5%' },
    { label: 'Available Drivers', value: data.availableDrivers, icon: Car, color: 'text-blue-500', bg: 'bg-blue-50', border: 'border-blue-100', trend: '+12.3%' },
    { label: 'Active Trips', value: data.activeTrips, icon: MapPin, color: 'text-purple-500', bg: 'bg-purple-50', border: 'border-purple-100', trend: '+8.7%' },
    { label: 'Searching Trips', value: data.searchingTrips, icon: Search, color: 'text-orange-500', bg: 'bg-orange-50', border: 'border-orange-100', trend: '+5.2%' },
    { label: 'Completed Today', value: data.completedToday, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100', trend: '+15.4%' },
    { label: 'Cancelled Today', value: data.cancelledToday, icon: Ban, color: 'text-red-500', bg: 'bg-red-50', border: 'border-red-100', trend: '-3.1%' },
    { label: 'Revenue Today', value: `Rs. ${data.revenueToday.toLocaleString()}`, icon: DollarSign, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-100', trend: '+22.6%' },
    { label: 'Platform Commission', value: `Rs. ${data.commissionToday.toLocaleString()}`, icon: PieChart, color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-100', trend: '+18.1%' },
    { label: 'Total Customers', value: data.totalCustomers, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50', border: 'border-blue-100', trend: '+11.7%' },
    { label: 'New Registrations', value: data.newRegistrations, icon: UserCheck, color: 'text-orange-500', bg: 'bg-orange-50', border: 'border-orange-100', trend: '+9.3%' },
    { label: 'Pending Approvals', value: data.pendingApprovals, icon: Clock, color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-100', trend: '-1.4%' },
    { label: 'Average Rating', value: data.averageRating.toFixed(1), icon: Star, color: 'text-yellow-500', bg: 'bg-yellow-50', border: 'border-yellow-100', trend: '+0.2' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cards.map((card, idx) => (
        <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 ${card.bg} ${card.border} border rounded-full flex items-center justify-center`}>
              <card.icon size={20} className={card.color} />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 mb-1">{card.label}</p>
              <h3 className="text-xl font-bold text-slate-800">
                {loading ? '...' : card.value}
              </h3>
            </div>
          </div>
          <div className={`text-[10px] font-bold px-2 py-1 rounded-full ${card.trend.startsWith('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
            {card.trend}
          </div>
        </div>
      ))}
    </div>
  );
}
