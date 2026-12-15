import React, { useState } from 'react';
import { Eye, EyeOff, Camera, CheckCircle, Save } from 'lucide-react';

export default function Profile() {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">My Profile</h1>
          <p className="text-sm text-slate-500">Manage your officer account details and security settings</p>
        </div>
        <div className="flex items-center gap-2 bg-green-50 text-green-700 px-4 py-1.5 rounded-full text-sm font-medium border border-green-200">
          <CheckCircle size={16} /> Verified Staff
        </div>
      </div>

      {/* Profile Header Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex items-center justify-between">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-full bg-[#F3E8FF] text-[#6B21A8] flex items-center justify-center text-2xl font-bold border-4 border-white shadow-sm">
            NW
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#0F172A]">Dr. Nimal Wijesinghe</h2>
            <div className="flex gap-2 mt-2">
              <span className="px-2 py-1 bg-purple-100 text-[#6B21A8] text-xs font-medium rounded-md">Chairperson</span>
              <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs font-medium rounded-md">Faculty of Science • DCSC</span>
            </div>
          </div>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
          <Camera size={16} /> Edit Photo
        </button>
      </div>

      {/* Personal & Staff Details Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <div className="mb-6">
          <h3 className="text-lg font-bold text-[#0F172A]">Personal & Staff Details</h3>
          <p className="text-xs text-slate-500">Update your contact information displayed across grievance records.</p>
        </div>
        
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">Full Name</label>
            <input type="text" defaultValue="Dr. Nimal Wijesinghe" className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#6B21A8]" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">Email Address</label>
            <input type="email" defaultValue="nimal.wijesinghe@sci.ruh.ac.lk" className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#6B21A8]" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">Phone Number</label>
            <input type="text" defaultValue="+94 41 222 7014" className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#6B21A8]" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">Staff ID</label>
            <input type="text" defaultValue="UOR-SCI-1042" className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#6B21A8]" />
          </div>
        </div>
      </div>

      {/* Change Password Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <div className="mb-6">
          <h3 className="text-lg font-bold text-[#0F172A]">Change Password</h3>
          <p className="text-xs text-slate-500">Use a strong password with at least 8 characters to keep your officer account secure.</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">Current Password</label>
            <div className="relative">
              <input type={showCurrent ? "text" : "password"} placeholder="Enter current password" className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#6B21A8]" />
              <button onClick={() => setShowCurrent(!showCurrent)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">New Password</label>
              <div className="relative">
                <input type={showNew ? "text" : "password"} placeholder="Enter new password" className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#6B21A8]" />
                <button onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Confirm Password</label>
              <div className="relative">
                <input type={showConfirm ? "text" : "password"} placeholder="Re-enter new password" className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#6B21A8]" />
                <button onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Action */}
      <div className="flex justify-between items-center pt-2 pb-10">
        <p className="text-xs text-slate-400">Last updated Dec 10, 2026</p>
        <button className="flex items-center gap-2 px-6 py-2.5 bg-[#6B21A8] text-white rounded-lg text-sm font-medium hover:bg-[#581C87] transition-colors shadow-sm">
          <Save size={18} /> Save Changes
        </button>
      </div>
    </div>
  );
}