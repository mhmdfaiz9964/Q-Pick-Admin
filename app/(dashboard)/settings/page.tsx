"use client";

import React, { useState } from 'react';
import { Save, Shield, Settings as SettingsIcon, CreditCard, Building, MapPin } from 'lucide-react';

export default function Settings() {
  const [activeTab, setActiveTab] = useState('general');

  return (
    <div className="max-w-[1200px] mx-auto pb-12">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">System Settings</h1>
        <p className="text-slate-500 text-sm">Configure core platform parameters and preferences.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Left Sidebar Nav */}
        <div className="w-full md:w-64 shrink-0">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            {[
              { id: 'general', label: 'General', icon: SettingsIcon },
              { id: 'pricing', label: 'Pricing & Commission', icon: CreditCard },
              { id: 'company', label: 'Company Info', icon: Building },
              { id: 'security', label: 'Security & Roles', icon: Shield },
              { id: 'zones', label: 'Service Zones', icon: MapPin },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-4 py-3 text-sm transition-colors border-l-2 ${
                  activeTab === tab.id 
                    ? 'border-blue-600 bg-blue-50 text-blue-700 font-bold' 
                    : 'border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-800 font-medium'
                }`}
              >
                <tab.icon size={18} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Right Content Area */}
        <div className="flex-1">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-6 border-b border-slate-100 pb-4">
              {activeTab === 'general' ? 'General Settings' : 
               activeTab === 'pricing' ? 'Pricing & Commission' : 
               activeTab === 'company' ? 'Company Information' : 
               activeTab === 'security' ? 'Security & Access Control' : 'Service Zones'}
            </h2>

            {activeTab === 'pricing' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Default Platform Commission (%)</label>
                    <input type="number" defaultValue="15" className="w-full border border-slate-200 rounded-lg p-3 focus:border-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Tax Rate (%)</label>
                    <input type="number" defaultValue="2" className="w-full border border-slate-200 rounded-lg p-3 focus:border-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Fixed App Charges (Rs.)</label>
                    <input type="number" defaultValue="20" className="w-full border border-slate-200 rounded-lg p-3 focus:border-blue-500 outline-none" />
                  </div>
                  <div className="col-span-full border-t border-slate-100 pt-4 mt-2">
                    <h3 className="font-bold text-slate-800 mb-4">Time Multipliers</h3>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Normal Multiplier</label>
                    <input type="number" step="0.1" defaultValue="1.0" className="w-full border border-slate-200 rounded-lg p-3 focus:border-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Peak Time Multiplier</label>
                    <input type="number" step="0.1" defaultValue="1.25" className="w-full border border-slate-200 rounded-lg p-3 focus:border-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Night Time Multiplier</label>
                    <input type="number" step="0.1" defaultValue="1.15" className="w-full border border-slate-200 rounded-lg p-3 focus:border-blue-500 outline-none" />
                  </div>
                  
                  <div className="col-span-full border-t border-slate-100 pt-4 mt-2">
                    <h3 className="font-bold text-slate-800 mb-4">Cancellation Rules</h3>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Free Cancellation (Mins)</label>
                    <input type="number" defaultValue="2" className="w-full border border-slate-200 rounded-lg p-3 focus:border-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Driver Minimum Withdrawal (Rs.)</label>
                    <input type="number" defaultValue="1000" className="w-full border border-slate-200 rounded-lg p-3 focus:border-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Customer Cancellation Fee (Rs.)</label>
                    <input type="number" defaultValue="150" className="w-full border border-slate-200 rounded-lg p-3 focus:border-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Driver Cancellation Penalty (Rs.)</label>
                    <input type="number" defaultValue="100" className="w-full border border-slate-200 rounded-lg p-3 focus:border-blue-500 outline-none" />
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-slate-100 flex justify-end">
                  <button className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-lg flex items-center gap-2 transition-all">
                    <Save size={16} /> Save Changes
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'zones' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-slate-50 p-4 border border-slate-200 rounded-xl">
                    <h4 className="font-bold text-slate-800 mb-2">Airport Zone</h4>
                    <p className="text-xs text-slate-500 mb-4">Applies to trips starting/ending at CMB Airport.</p>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Zone Multiplier</label>
                    <input type="number" step="0.1" defaultValue="1.4" className="w-full border border-slate-200 rounded-lg p-2 focus:border-blue-500 outline-none" />
                  </div>
                  <div className="bg-slate-50 p-4 border border-slate-200 rounded-xl">
                    <h4 className="font-bold text-slate-800 mb-2">City Center Zone</h4>
                    <p className="text-xs text-slate-500 mb-4">High traffic downtown areas.</p>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Zone Multiplier</label>
                    <input type="number" step="0.1" defaultValue="1.2" className="w-full border border-slate-200 rounded-lg p-2 focus:border-blue-500 outline-none" />
                  </div>
                  <div className="bg-slate-50 p-4 border border-slate-200 rounded-xl">
                    <h4 className="font-bold text-slate-800 mb-2">Tourist Zone</h4>
                    <p className="text-xs text-slate-500 mb-4">Coastal and heritage sites.</p>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Zone Multiplier</label>
                    <input type="number" step="0.1" defaultValue="1.1" className="w-full border border-slate-200 rounded-lg p-2 focus:border-blue-500 outline-none" />
                  </div>
                </div>
                <div className="pt-6 mt-6 border-t border-slate-100 flex justify-end">
                  <button className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-lg flex items-center gap-2 transition-all">
                    <Save size={16} /> Save Zones
                  </button>
                </div>
              </div>
            )}

            {activeTab !== 'pricing' && activeTab !== 'zones' && (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-4">
                  <SettingsIcon size={24} />
                </div>
                <h3 className="text-lg font-bold text-slate-800">Coming Soon</h3>
                <p className="text-slate-500 mt-2 max-w-sm">These settings are being configured for the next release.</p>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
