import Link from 'next/link';
import { 
  LayoutDashboard, 
  Users, 
  UserSquare2, 
  ShieldCheck, 
  Car, 
  CarFront, 
  MapPin, 
  Bell,
  Settings,
  LogOut 
} from 'lucide-react';
import { auth } from '@/lib/firebaseConfig';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';

export default function Sidebar() {
  const router = useRouter();

  const handleLogout = async () => {
    sessionStorage.removeItem('qpick_demo_mode');
    await signOut(auth);
    router.push('/login');
  };

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Drivers', icon: UserSquare2, path: '/drivers' },
    { name: 'Customers', icon: Users, path: '/customers' },
    { name: 'KYC Verifications', icon: ShieldCheck, path: '/kyc' },
    { name: 'Vehicles', icon: Car, path: '/vehicles' },
    { name: 'Vehicle Categories', icon: CarFront, path: '/categories' },
    { name: 'Trips', icon: MapPin, path: '/trips' },
    { name: 'Notifications', icon: Bell, path: '/notifications' },
    { name: 'Settings', icon: Settings, path: '/settings' },
  ];

  return (
    <div className="w-64 bg-slate-900 text-white flex flex-col h-screen fixed">
      <div className="p-6 text-2xl font-bold tracking-wider text-blue-400 border-b border-slate-800">
        Q-Pick Admin
      </div>
      <div className="flex-1 py-6 flex flex-col gap-2">
        {menuItems.map((item) => (
          <Link 
            key={item.name} 
            href={item.path}
            className="flex items-center gap-4 px-6 py-3 text-slate-300 hover:text-white hover:bg-slate-800 transition-all rounded-r-[5px] mr-4"
          >
            <item.icon size={20} />
            <span className="font-medium">{item.name}</span>
          </Link>
        ))}
      </div>
      <div className="p-6 border-t border-slate-800">
        <button 
          onClick={handleLogout}
          className="flex items-center gap-4 text-slate-400 hover:text-red-400 transition-all w-full"
        >
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
}
