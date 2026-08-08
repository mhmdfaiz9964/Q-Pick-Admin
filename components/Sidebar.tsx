import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Users, 
  UserSquare2, 
  Car, 
  MapPin, 
  Bell,
  Settings,
  LogOut,
  DollarSign,
  BarChart3,
  MessageCircle,
  Clock,
  Navigation,
  Ban,
  Radio,
  Map,
  CreditCard,
  Wallet,
  ArrowDownToLine,
  RefreshCcw,
  Star,
  MessageSquareWarning,
  Ticket,
  Megaphone,
  Gift,
  PieChart,
  Shield,
  Key,
  Database,
  ChevronLeft,
  Compass,
  Activity,
  BookOpen,
  CalendarCheck
} from 'lucide-react';
import { auth } from '@/lib/firebaseConfig';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';

const MENU_CATEGORIES = [
  {
    title: 'Dashboard',
    items: [
      { name: 'Overview', icon: LayoutDashboard, path: '/' },
    ]
  },
  {
    title: 'TRAVEL MANAGEMENT',
    items: [
      { name: 'Tours', icon: Compass, path: '/tours' },
      { name: 'Activities', icon: Activity, path: '/activities' },
      { name: 'Tour Bookings', icon: BookOpen, path: '/tours/bookings' },
      { name: 'Activity Bookings', icon: CalendarCheck, path: '/activities/bookings' },
    ]
  },
  {
    title: 'FLEET MANAGEMENT',
    items: [
      { name: 'Drivers', icon: UserSquare2, path: '/drivers' },
      { name: 'Customers', icon: Users, path: '/customers' },
      { name: 'Vehicles', icon: Car, path: '/vehicles' },
      { name: 'Vehicle Categories', icon: Database, path: '/vehicle-categories' },
    ]
  },
  {
    title: 'RIDE OPERATIONS',
    items: [
      { name: 'Live Trips', icon: Navigation, path: '/trips/live' },
      { name: 'Trip History', icon: Clock, path: '/trips/history' },
      { name: 'Dispatch Center', icon: Radio, path: '/dispatch' },
      { name: 'Ride Requests', icon: MessageCircle, path: '/ride-requests' },
      { name: 'Cancelled Trips', icon: Ban, path: '/trips/cancelled' },
    ]
  },
  {
    title: 'TRACKING',
    items: [
      { name: 'Live Driver Tracking', icon: MapPin, path: '/tracking/drivers' },
      { name: 'Customer Tracking', icon: Map, path: '/tracking/customers' },
      { name: 'Heat Maps', icon: PieChart, path: '/tracking/heatmap' },
      { name: 'Service Zones', icon: Map, path: '/service-zones' },
    ]
  },
  {
    title: 'FINANCE',
    items: [
      { name: 'Payments', icon: CreditCard, path: '/payments' },
      { name: 'Driver Earnings', icon: DollarSign, path: '/earnings' },
      { name: 'Commission Reports', icon: BarChart3, path: '/commission' },
      { name: 'Wallet Management', icon: Wallet, path: '/wallets' },
      { name: 'Withdraw Requests', icon: ArrowDownToLine, path: '/withdrawals' },
      { name: 'Refunds', icon: RefreshCcw, path: '/refunds' },
    ]
  },
  {
    title: 'REVIEWS',
    items: [
      { name: 'Driver Ratings', icon: Star, path: '/ratings/drivers' },
      { name: 'Customer Ratings', icon: Star, path: '/ratings/customers' },
      { name: 'Complaints', icon: MessageSquareWarning, path: '/complaints' },
      { name: 'Support Tickets', icon: Ticket, path: '/support' },
    ]
  },
  {
    title: 'NOTIFICATIONS',
    items: [
      { name: 'Push Notifications', icon: Bell, path: '/notifications' },
      { name: 'Announcements', icon: Megaphone, path: '/announcements' },
      { name: 'Campaigns', icon: Gift, path: '/campaigns' },
    ]
  },
  {
    title: 'ANALYTICS',
    items: [
      { name: 'Reports', icon: BarChart3, path: '/reports' },
      { name: 'Revenue Analytics', icon: DollarSign, path: '/analytics/revenue' },
      { name: 'Trip Analytics', icon: Navigation, path: '/analytics/trips' },
    ]
  },
  {
    title: 'SETTINGS',
    items: [
      { name: 'App Settings', icon: Settings, path: '/settings' },
      { name: 'Roles & Permissions', icon: Key, path: '/roles' },
      { name: 'System Logs', icon: Database, path: '/logs' },
    ]
  }
];

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  return (
    <div className="w-64 bg-blue-600 text-white flex flex-col h-screen fixed top-0 left-0 shadow-xl overflow-hidden">
      {/* Brand Header */}
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center font-black text-xl text-blue-600 shadow-md">
          Q
        </div>
        <div>
          <p className="text-lg font-bold tracking-wider text-white leading-tight">Q-PICK</p>
          <p className="text-[10px] text-blue-200 font-bold uppercase tracking-widest leading-none">Admin Portal</p>
        </div>
      </div>

      {/* Menu List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar px-4 pb-10">
        {MENU_CATEGORIES.map((category, idx) => (
          <div key={idx} className="mb-6">
            {category.title !== 'Dashboard' && (
              <p className="text-[10px] text-blue-300 font-bold uppercase tracking-widest mb-3 ml-2">
                {category.title}
              </p>
            )}
            <div className="flex flex-col gap-1">
              {category.items.map((item) => {
                const isActive = pathname === item.path || (item.path !== '/' && pathname?.startsWith(item.path));
                return (
                  <Link 
                    key={item.name} 
                    href={item.path}
                    className={`flex items-center gap-3 px-3 py-2.5 transition-all rounded-lg text-sm ${
                      isActive 
                        ? 'bg-blue-700 text-white font-bold shadow-inner' 
                        : 'text-blue-100 hover:text-white hover:bg-blue-700/50'
                    }`}
                  >
                    <item.icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                    <span>{item.name}</span>
                    {item.name === 'Ride Requests' && (
                      <span className="ml-auto bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">12</span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Footer / Collapse */}
      <div className="p-4 bg-blue-700 flex justify-between items-center">
        <button className="flex items-center gap-2 text-blue-200 hover:text-white text-sm font-medium transition-colors">
          <ChevronLeft size={18} />
          Collapse Menu
        </button>
        <button 
          onClick={handleLogout}
          className="w-8 h-8 rounded-full bg-blue-800 flex items-center justify-center text-blue-200 hover:text-white hover:bg-red-500 transition-colors"
          title="Logout"
        >
          <LogOut size={16} />
        </button>
      </div>
    </div>
  );
}
