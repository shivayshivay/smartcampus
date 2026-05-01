import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { motion } from 'motion/react';
import { 
  TrendingUp, 
  Calendar, 
  BookOpen, 
  Bell, 
  ChevronRight, 
  Clock, 
  MapPin, 
  FileText,
  MessageSquare,
  Bus,
  Library as LibraryIcon,
  User as UserIcon,
  Settings as SettingsIcon,
  LogOut as LogOutIcon,
  Menu as MenuIcon,
  X as XIcon,
  Bell as BellIcon
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { formatDistanceToNow } from 'date-fns';

export const Dashboard: React.FC = () => {
  const { profile } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    const unsubscribe = api.notifications.subscribe((data) => {
      setNotifications(data);
    });
    return () => unsubscribe();
  }, []);

  const quickLinks = [
    { label: 'Attendance', icon: Calendar, path: '/attendance', color: 'bg-red-500/10 text-red-500' },
    { label: 'Chat', icon: MessageSquare, path: '/chat', color: 'bg-blue-500/10 text-blue-500' },
    { label: 'Notes', icon: FileText, path: '/notes', color: 'bg-purple-500/10 text-purple-500' },
    { label: 'Bus', icon: Bus, path: '/bus', color: 'bg-orange-500/10 text-orange-500' },
    { label: 'Library', icon: LibraryIcon, path: '/library', color: 'bg-pink-500/10 text-pink-500' },
    { label: 'Profile', icon: UserIcon, path: '/profile', color: 'bg-indigo-500/10 text-indigo-500' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Welcome Section */}
      <section className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Hello, <span className="text-[#ef4444]">{profile?.name.split(' ')[0]}</span>!
          </h2>
          <p className="text-slate-500 text-sm font-medium">
            Welcome back to your campus dashboard.
          </p>
        </div>
        <div className="w-12 h-12 rounded-2xl glass-card flex items-center justify-center shadow-sm">
          <TrendingUp className="w-6 h-6 text-[#ef4444]" />
        </div>
      </section>

      {/* Stats Section */}
      <section className="grid grid-cols-2 gap-4">
        <motion.div 
          whileHover={{ scale: 1.02 }}
          className="glass-card p-5 rounded-3xl flex flex-col gap-4 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-xl bg-[#ef4444]/10 text-[#ef4444]">
              <Calendar className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Attendance</span>
          </div>
          <div>
            <h3 className="text-3xl font-bold tracking-tighter text-slate-900">85%</h3>
            <div className="w-full h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
              <div className="w-[85%] h-full red-gradient rounded-full" />
            </div>
          </div>
        </motion.div>

        <motion.div 
          whileHover={{ scale: 1.02 }}
          className="glass-card p-5 rounded-3xl flex flex-col gap-4 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500">
              <BookOpen className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">CGPA</span>
          </div>
          <div>
            <h3 className="text-3xl font-bold tracking-tighter text-slate-900">3.82</h3>
            <p className="text-[10px] text-slate-400 mt-2 font-bold uppercase tracking-widest">Dean's List</p>
          </div>
        </motion.div>
      </section>

      {/* Quick Access Grid */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400">Quick Access</h3>
          <button className="text-xs font-bold text-[#ef4444] flex items-center gap-1">
            View All <ChevronRight className="w-3 h-3" />
          </button>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {quickLinks.map((link) => (
            <Link 
              key={link.path} 
              to={link.path}
              className="flex flex-col items-center gap-3 p-4 glass-card rounded-3xl hover:bg-slate-50 transition-colors group shadow-sm"
            >
              <div className={`p-3 rounded-2xl ${link.color} group-hover:scale-110 transition-transform`}>
                <link.icon className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{link.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Campus Pulse / News */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400">Campus Pulse</h3>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            <span className="text-[10px] font-bold uppercase text-red-500 tracking-widest">Live Updates</span>
          </div>
        </div>
        <div className="space-y-4">
          {notifications.length === 0 ? (
            <div className="glass-card p-8 text-center rounded-3xl shadow-sm">
              <p className="text-slate-400 text-sm font-medium">No recent updates</p>
            </div>
          ) : (
            notifications.map((notification) => (
              <div key={notification.id} className="glass-card p-4 rounded-3xl flex gap-4 items-start shadow-sm hover:bg-slate-50 transition-colors">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                  notification.type === 'exam' ? 'bg-purple-500/10 text-purple-500' :
                  notification.type === 'bus' ? 'bg-orange-500/10 text-orange-500' :
                  'bg-[#ef4444]/10 text-[#ef4444]'
                }`}>
                  {notification.type === 'exam' ? <Bell className="w-6 h-6" /> :
                   notification.type === 'bus' ? <Bus className="w-6 h-6" /> :
                   <Bell className="w-6 h-6" />}
                </div>
                <div>
                  <h4 className="font-bold text-sm mb-1 text-slate-900">{notification.title}</h4>
                  <p className="text-xs text-slate-500 line-clamp-2">{notification.content}</p>
                  <div className="flex items-center gap-4 mt-3">
                    <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase">
                      <Clock className="w-3 h-3" /> {notification.timestamp ? formatDistanceToNow(notification.timestamp.toDate ? notification.timestamp.toDate() : new Date(notification.timestamp)) + ' ago' : 'just now'}
                    </div>
                    {notification.link && (
                      <a href={notification.link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[10px] font-bold text-[#ef4444] uppercase">
                        <FileText className="w-3 h-3" /> View Details
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
