import Link from 'next/link';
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
  MessageCircle
} from 'lucide-react';
import { auth } from '@/lib/firebaseConfig';
import { signOut } from 'firebase/auth';
import { useRouter, usePathname } from 'next/navigation';

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    sessionStorage.removeItem('qpick_demo_mode');
    await signOut(auth);
    router.push('/login');
  };

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Drivers', icon: UserSquare2, path: '/drivers' },
    { name: 'Customers', icon: Users, path: '/customers' },
    { name: 'Vehicle Types', icon: Car, path: '/vehicles' },
    { name: 'Commission', icon: DollarSign, path: '/commission' },
    { name: 'Trips', icon: MapPin, path: '/trips' },
    { name: 'Chats', icon: MessageCircle, path: '/chats' },
    { name: 'Earnings', icon: BarChart3, path: '/earnings' },
    { name: 'Notifications', icon: Bell, path: '/notifications' },
    { name: 'Settings', icon: Settings, path: '/settings' },
  ];

  return (
    <div className="w-64 bg-slate-900 text-white flex flex-col h-screen fixed">
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="w-9 h-9 bg-blue-600 rounded-[5px] flex items-center justify-center font-black text-sm">Q</div>
        <div>
          <p className="text-sm font-bold tracking-wider text-white">Q-PICK</p>
          <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Admin Control</p>
        </div>
      </div>
      <div className="flex-1 py-4 flex flex-col gap-1 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = pathname === item.path || (item.path !== '/' && pathname?.startsWith(item.path));
          return (
            <Link 
              key={item.name} 
              href={item.path}
              className={`flex items-center gap-3 px-6 py-3 transition-all rounded-r-[5px] mr-4 text-sm ${
                isActive 
                  ? 'bg-blue-600/10 text-blue-400 border-l-2 border-blue-500 font-bold' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <item.icon size={18} />
              <span className="font-medium">{item.name}</span>
            </Link>
          );
        })}
      </div>
      <div className="p-6 border-t border-slate-800">
        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 text-slate-500 hover:text-red-400 transition-all w-full text-sm"
        >
          <LogOut size={18} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
}
