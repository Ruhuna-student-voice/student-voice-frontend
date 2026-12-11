import React from 'react';
import logo from '../assets/logo.png';

export default function Sidebar({ activeRole, activeTab, setActiveTab }) {
  const navItems = [
    { id: 'overview', label: 'Overview' },
    { id: 'assigned', label: 'Assigned Cases' },
    { id: 'messages', label: 'Messages' },
    { id: 'reports', label: 'Reports' },
    { id: 'profile', label: 'My Profile' },
  ];

  return (
    <aside className="w-64 bg-[#0F172A] text-white flex flex-col justify-between h-screen sticky top-0 shadow-xl z-10">
      <div>
        <div className="p-6 border-b border-slate-700 flex items-center gap-3">
          <img src={logo} alt="Logo" className="w-10 h-10 object-contain bg-white rounded-full p-1" />
          <div>
            <h2 className="text-sm font-bold tracking-wider text-white">Student Voice</h2>
            <p className="text-[10px] text-slate-400">University of Ruhuna</p>
          </div>
        </div>
        
        <nav className="mt-6 px-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab && setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                activeTab === item.id
                  ? 'bg-[#6B21A8] text-white'
                  : 'text-slate-400 hover:bg-slate-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-700">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center font-bold text-white">
            {activeRole?.substring(0, 2).toUpperCase() || 'OF'}
          </div>
          <div>
            <p className="text-sm font-medium text-white">Dr. Nimal</p>
            <p className="text-xs text-slate-400">{activeRole}</p>
          </div>
        </div>
        <button className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300 w-full">
          Sign out
        </button>
      </div>
    </aside>
  );
}