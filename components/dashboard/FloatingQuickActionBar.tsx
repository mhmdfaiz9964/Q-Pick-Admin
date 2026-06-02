"use client";

import React from 'react';
import { UserPlus, Car, Navigation, Bell, Map } from 'lucide-react';
import Link from 'next/link';

export default function FloatingQuickActionBar() {
  const actions = [
    {
      label: 'Add Driver',
      icon: <Car size={20} />,
      href: '/drivers', // Link to drivers page where they can add a driver
      color: 'bg-emerald-100 text-emerald-600 hover:bg-emerald-500 hover:text-white',
    },
    {
      label: 'Add Customer',
      icon: <UserPlus size={20} />,
      href: '/customers',
      color: 'bg-blue-100 text-blue-600 hover:bg-blue-500 hover:text-white',
    },
    {
      label: 'Manual Dispatch',
      icon: <Navigation size={20} />,
      href: '/dispatch',
      color: 'bg-orange-100 text-orange-600 hover:bg-orange-500 hover:text-white',
    },
    {
      label: 'Send Notification',
      icon: <Bell size={20} />,
      href: '/notifications',
      color: 'bg-purple-100 text-purple-600 hover:bg-purple-500 hover:text-white',
    },
    {
      label: 'Live Map',
      icon: <Map size={20} />,
      href: '/trips/live',
      color: 'bg-indigo-100 text-indigo-600 hover:bg-indigo-500 hover:text-white',
    },
  ];

  return (
    <div className="fixed bottom-4 right-4 md:bottom-10 md:right-10 z-[100]">
      {/* 
        Responsive behavior: 
        On mobile, it expands horizontally at the bottom.
        On desktop, it stacks vertically or horizontally inside a neat floating card.
      */}
      <div className="bg-white/90 backdrop-blur-md border border-slate-200/50 shadow-2xl p-2 md:p-3 rounded-full md:rounded-2xl flex md:flex-col gap-2 items-center">
        {actions.map((action, index) => (
          <div key={index} className="group relative">
            <Link 
              href={action.href}
              className={`w-12 h-12 flex items-center justify-center rounded-full transition-all duration-300 shadow-sm ${action.color}`}
            >
              {action.icon}
            </Link>
            
            {/* Tooltip */}
            <div className="absolute right-full mr-4 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-slate-800 text-white text-xs font-bold rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap hidden md:block">
              {action.label}
              <div className="absolute top-1/2 -right-1 -translate-y-1/2 w-2 h-2 bg-slate-800 rotate-45"></div>
            </div>
            
            {/* Mobile Tooltip (appears above) */}
            <div className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-slate-800 text-white text-xs font-bold rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap block md:hidden pointer-events-none">
              {action.label}
              <div className="absolute bottom-[-3px] left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-800 rotate-45"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
