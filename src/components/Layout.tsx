import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../App';
import { 
  Home, 
  QrCode, 
  MessageSquare, 
  FileText, 
  Bus, 
  Library, 
  User, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  Bell
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const Layout: React.FC = () => {
  const { profile, logout } = useAuth();
  const location = useLocation();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/attendance', icon: QrCode, label: 'Attendance' },
    { path: '/chat', icon: MessageSquare, label: 'Chat' },
    { path: '/notes', icon: FileText, label: 'Notes' },
    { path: '/bus', icon: Bus, label: 'Bus' },
  ];

  const drawerItems = [
    { path: '/library', icon: Library, label: 'Library' },
    { path: '/profile', icon: User, label: 'Profile' },
    ...(profile?.role === 'admin' ? [{ path: '/admin', icon: Settings, label: 'Admin Panel' }] : []),
  ];

  return (
    <div className="flex flex-col h-screen bg-[#f8fafc] text-slate-900 overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 glass-card z-20">
        <div className="flex items-center gap-3">
          <button onClick={() => setIsDrawerOpen(true)} className="p-1">
            <Menu className="w-6 h-6 text-[#ef4444]" />
          </button>
          <h1 className="text-xl font-bold tracking-tight">
            Smart<span className="text-[#ef4444]">Campus</span>
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <button className="relative p-2 rounded-full hover:bg-slate-100 transition-colors">
            <Bell className="w-5 h-5 text-slate-600" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
          </button>
          <Link to="/profile">
            <img 
              src={profile?.photoUrl || `https://ui-avatars.com/api/?name=${profile?.name}&background=ef4444&color=fff`} 
              alt="Profile" 
              className="w-8 h-8 rounded-full border border-[#ef4444]"
              referrerPolicy="no-referrer"
            />
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-24 px-4 pt-4">
        <Outlet />
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 glass-card px-4 py-3 flex justify-around items-center z-20">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link 
              key={item.path} 
              to={item.path}
              className="relative flex flex-col items-center gap-1 group"
            >
              <motion.div
                animate={{
                  scale: isActive ? 1.1 : 1,
                  color: isActive ? '#ef4444' : '#64748b'
                }}
                className={cn(
                  "p-2 rounded-xl transition-colors",
                  isActive ? "bg-[#ef4444]/10" : "group-hover:bg-slate-100"
                )}
              >
                <item.icon className="w-6 h-6" />
              </motion.div>
              <AnimatePresence>
                {isActive && (
                  <motion.span
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    className="text-[10px] font-bold text-[#ef4444] uppercase tracking-tighter"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          );
        })}
      </nav>

      {/* Side Drawer */}
      <AnimatePresence>
        {isDrawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDrawerOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 bottom-0 w-72 bg-white z-40 p-6 flex flex-col shadow-2xl"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full red-gradient flex items-center justify-center font-bold text-lg text-white">
                    {profile?.name?.[0]}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">{profile?.name}</h3>
                    <span className="text-xs text-[#ef4444] uppercase tracking-wider font-bold">
                      {profile?.role}
                    </span>
                  </div>
                </div>
                <button onClick={() => setIsDrawerOpen(false)} className="p-1">
                  <X className="w-6 h-6 text-slate-400" />
                </button>
              </div>

              <div className="flex-1 flex flex-col gap-2">
                {drawerItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsDrawerOpen(false)}
                    className={cn(
                      "flex items-center gap-4 p-3 rounded-xl transition-colors",
                      location.pathname === item.path ? "bg-[#ef4444]/10 text-[#ef4444]" : "hover:bg-slate-50 text-slate-600"
                    )}
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="font-bold text-sm">{item.label}</span>
                  </Link>
                ))}
              </div>

              <button 
                onClick={logout}
                className="mt-auto flex items-center gap-4 p-3 rounded-xl text-red-500 hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span className="font-bold text-sm">Logout</span>
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
