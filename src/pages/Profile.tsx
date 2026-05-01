import React from 'react';
import { useAuth } from '../App';
import { motion } from 'motion/react';
import { 
  User, 
  Mail, 
  Shield, 
  Calendar, 
  LogOut, 
  ChevronRight, 
  Bell, 
  Lock, 
  HelpCircle,
  Camera,
  Edit2
} from 'lucide-react';
import { format } from 'date-fns';

export const Profile: React.FC = () => {
  const { profile, logout } = useAuth();

  const settingsItems = [
    { label: 'Notifications', icon: Bell, color: 'text-blue-500 bg-blue-500/10' },
    { label: 'Privacy & Security', icon: Lock, color: 'text-purple-500 bg-purple-500/10' },
    { label: 'Help & Support', icon: HelpCircle, color: 'text-orange-500 bg-orange-500/10' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Profile Header */}
      <section className="flex flex-col items-center py-6">
        <div className="relative mb-6">
          <div className="w-32 h-32 rounded-[40px] overflow-hidden border-4 border-[#ef4444] p-1">
            <img 
              src={profile?.photoUrl || `https://ui-avatars.com/api/?name=${profile?.name}&background=ef4444&color=fff`} 
              alt="Profile" 
              className="w-full h-full rounded-[32px] object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <button className="absolute bottom-0 right-0 p-3 red-gradient rounded-2xl shadow-lg shadow-red-500/30 hover:scale-110 transition-all text-white">
            <Camera className="w-5 h-5" />
          </button>
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight mb-1 text-slate-900">{profile?.name}</h2>
          <div className="flex items-center justify-center gap-2">
            <span className="px-3 py-1 bg-[#ef4444]/10 text-[#ef4444] text-[10px] font-bold uppercase tracking-widest rounded-full">
              {profile?.role}
            </span>
            <span className="px-3 py-1 bg-green-500/10 text-green-500 text-[10px] font-bold uppercase tracking-widest rounded-full">
              Verified
            </span>
          </div>
        </div>
      </section>

      {/* Info Section */}
      <section className="glass-card p-6 rounded-[40px] space-y-6 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400">Account Details</h3>
          <button className="p-2 rounded-xl bg-slate-50 text-slate-400">
            <Edit2 className="w-4 h-4" />
          </button>
        </div>
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase text-slate-400 tracking-widest">Email Address</p>
              <p className="text-sm font-medium text-slate-900">{profile?.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase text-slate-400 tracking-widest">User ID</p>
              <p className="text-sm font-medium font-mono text-slate-900">{profile?.uid.substring(0, 12)}...</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase text-slate-400 tracking-widest">Member Since</p>
              <p className="text-sm font-medium text-slate-900">
                {profile?.createdAt 
                  ? format(profile.createdAt.toDate ? profile.createdAt.toDate() : new Date(profile.createdAt), 'MMMM d, yyyy') 
                  : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Settings Section */}
      <section className="space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 ml-1">Settings</h3>
        <div className="space-y-3">
          {settingsItems.map((item) => (
            <button 
              key={item.label}
              className="w-full p-4 glass-card rounded-3xl flex items-center justify-between hover:bg-slate-50 transition-colors group shadow-sm"
            >
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.color}`}>
                  <item.icon className="w-5 h-5" />
                </div>
                <span className="font-bold text-sm text-slate-600 group-hover:text-slate-900 transition-colors">{item.label}</span>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-300" />
            </button>
          ))}
        </div>
      </section>

      {/* Logout Section */}
      <section className="pt-4">
        <button 
          onClick={logout}
          className="w-full py-5 bg-red-500/10 text-red-500 rounded-[32px] font-bold text-lg flex items-center justify-center gap-3 hover:bg-red-500 hover:text-white transition-all shadow-lg shadow-red-500/10"
        >
          <LogOut className="w-6 h-6" />
          Sign Out
        </button>
        <p className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-8">
          SmartCampus v1.0.0 Stable
        </p>
      </section>
    </div>
  );
};
