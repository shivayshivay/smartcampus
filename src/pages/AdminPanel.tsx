import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { motion, AnimatePresence } from 'motion/react';
import { 
  UserCheck, 
  UserX, 
  Shield, 
  Search, 
  Filter, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  ChevronRight,
  MoreVertical,
  Mail,
  Phone,
  Calendar,
  ShieldAlert
} from 'lucide-react';
import { api } from '../api';
import { format } from 'date-fns';

export const AdminPanel: React.FC = () => {
  const { profile } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'pending' | 'approved'>('pending');

  useEffect(() => {
    const unsubscribe = api.admin.subscribeUsers((data) => {
      setUsers(data || []);
    });
    return () => unsubscribe();
  }, []);

  const handleApproval = async (uid: string, approved: boolean) => {
    setLoading(true);
    try {
      await api.admin.approveUser(uid);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (uid: string, role: string) => {
    setLoading(true);
    try {
      await api.admin.updateRole(uid, role);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(u => 
    (u.name.toLowerCase().includes(search.toLowerCase()) || 
     (u.email && u.email.toLowerCase().includes(search.toLowerCase())) ||
     (u.phoneNumber && u.phoneNumber.includes(search))) &&
    (tab === 'pending' ? !u.approved : u.approved)
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Admin Panel</h2>
        <div className="flex bg-slate-100 p-1 rounded-2xl">
          <button 
            onClick={() => setTab('pending')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${tab === 'pending' ? 'red-gradient text-white shadow-lg shadow-red-500/30' : 'text-slate-500'}`}
          >
            Pending
          </button>
          <button 
            onClick={() => setTab('approved')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${tab === 'approved' ? 'red-gradient text-white shadow-lg shadow-red-500/30' : 'text-slate-500'}`}
          >
            Approved
          </button>
        </div>
      </header>

      <div className="flex items-center gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-slate-100 border-none rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#ef4444]/20 transition-all text-slate-900"
          />
        </div>
        <button className="p-4 glass-card rounded-2xl text-slate-400 shadow-sm">
          <Filter className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-4">
        {filteredUsers.length === 0 ? (
          <div className="py-20 text-center space-y-4">
            <div className="w-16 h-16 mx-auto bg-slate-50 rounded-2xl flex items-center justify-center">
              <Shield className="w-8 h-8 text-slate-300" />
            </div>
            <p className="text-slate-500 font-medium">No users found in this category.</p>
          </div>
        ) : (
          filteredUsers.map((user) => (
            <motion.div 
              key={user.id} 
              layout
              className="glass-card p-5 rounded-3xl flex flex-col gap-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <img 
                    src={user.photoUrl || `https://ui-avatars.com/api/?name=${user.name}&background=ef4444&color=fff`} 
                    alt={user.name}
                    className="w-12 h-12 rounded-2xl object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">{user.name}</h4>
                    <div className="flex flex-col gap-1 mt-1">
                      {user.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="w-3 h-3 text-slate-400" />
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{user.email}</span>
                        </div>
                      )}
                      {user.phoneNumber && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-3 h-3 text-slate-400" />
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{user.phoneNumber}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-[8px] font-bold uppercase tracking-widest ${user.role === 'admin' ? 'bg-purple-500/10 text-purple-500' : user.role === 'faculty' ? 'bg-blue-500/10 text-blue-500' : 'bg-[#ef4444]/10 text-[#ef4444]'}`}>
                  {user.role}
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Joined: {user.createdAt ? format(user.createdAt.toDate ? user.createdAt.toDate() : new Date(user.createdAt), 'MMM d, yyyy') : 'N/A'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {tab === 'pending' ? (
                    <>
                      <button 
                        onClick={() => handleApproval(user.uid, true)}
                        disabled={loading}
                        className="p-2 rounded-xl bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-white transition-all"
                      >
                        <UserCheck className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => handleApproval(user.uid, false)}
                        disabled={loading}
                        className="p-2 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all"
                      >
                        <UserX className="w-5 h-5" />
                      </button>
                    </>
                  ) : (
                    <div className="flex items-center gap-2">
                      <select 
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.uid, e.target.value)}
                        className="bg-slate-50 border border-slate-100 rounded-xl px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest focus:outline-none focus:border-[#ef4444] text-slate-900"
                      >
                        <option value="student">Student</option>
                        <option value="faculty">Faculty</option>
                        <option value="admin">Admin</option>
                      </select>
                      <button 
                        onClick={() => handleApproval(user.uid, false)}
                        className="p-2 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all"
                      >
                        <ShieldAlert className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};
