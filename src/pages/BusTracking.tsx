import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bus, 
  MapPin, 
  Navigation, 
  Clock, 
  Users, 
  ChevronRight, 
  Search, 
  Filter,
  Loader2,
  RefreshCw,
  Info
} from 'lucide-react';
import { api } from '../api';
import { format } from 'date-fns';

export const BusTracking: React.FC = () => {
  const { profile } = useAuth();
  const [buses, setBuses] = useState<any[]>([]);
  const [selectedBus, setSelectedBus] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = api.bus.subscribeLocations((data) => {
      setBuses(data || []);
      if (data && data.length > 0 && !selectedBus) {
        setSelectedBus(data[0]);
      }
    });

    return () => unsubscribe();
  }, [selectedBus]);

  // Mock data initialization if empty
  useEffect(() => {
    const initMockData = async () => {
      if (buses.length === 0) {
        // In a real app, this would be handled by a backend or admin
      }
    };
    initMockData();
  }, [buses]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Bus Tracking</h2>
        <button className="p-3 glass-card rounded-2xl text-[#ef4444] hover:bg-slate-50 transition-colors shadow-sm">
          <RefreshCw className="w-5 h-5" />
        </button>
      </header>

      {/* Map Preview (Mock) */}
      <div className="relative h-64 w-full glass-card rounded-[40px] overflow-hidden border border-slate-100 shadow-sm">
        <div className="absolute inset-0 bg-slate-50 opacity-40" />
        {/* Grid lines for map feel */}
        <div className="absolute inset-0 grid grid-cols-6 grid-rows-4 pointer-events-none opacity-10">
          {Array.from({ length: 24 }).map((_, i) => (
            <div key={i} className="border border-slate-200" />
          ))}
        </div>
        
        {/* Mock Bus Markers */}
        <AnimatePresence>
          {buses.map((bus) => (
            <motion.div
              key={bus.id}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute"
              style={{ 
                left: `${(bus.lng + 180) % 100}%`, 
                top: `${(bus.lat + 90) % 100}%` 
              }}
            >
              <div className={`p-2 rounded-full ${selectedBus?.id === bus.id ? 'red-gradient scale-125' : 'bg-slate-300'} shadow-lg transition-all`}>
                <Bus className="w-4 h-4 text-white" />
              </div>
              {selectedBus?.id === bus.id && (
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-white/90 backdrop-blur-md rounded-md text-[8px] font-bold uppercase whitespace-nowrap text-slate-900 shadow-sm border border-slate-100">
                  {bus.routeName}
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between pointer-events-none">
          <div className="px-4 py-2 bg-white/80 backdrop-blur-md rounded-2xl text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 text-slate-900 shadow-sm border border-slate-100">
            <Navigation className="w-3 h-3 text-[#ef4444]" /> Live Tracking Active
          </div>
          <button className="p-3 bg-white/80 backdrop-blur-md rounded-2xl pointer-events-auto text-slate-900 shadow-sm border border-slate-100">
            <MapPin className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Bus List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400">Available Routes</h3>
          <span className="text-[10px] font-bold text-[#ef4444] uppercase">{buses.length} Buses Online</span>
        </div>

        {buses.length === 0 ? (
          <div className="py-12 text-center space-y-4 glass-card rounded-3xl shadow-sm">
            <Loader2 className="w-8 h-8 text-[#ef4444] animate-spin mx-auto" />
            <p className="text-slate-500 font-medium">Connecting to GPS network...</p>
          </div>
        ) : (
          buses.map((bus) => (
            <motion.button
              key={bus.id}
              onClick={() => setSelectedBus(bus)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`w-full p-5 rounded-[32px] flex items-center justify-between transition-all ${selectedBus?.id === bus.id ? 'red-gradient shadow-lg shadow-red-500/30' : 'glass-card hover:bg-slate-50 shadow-sm'}`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${selectedBus?.id === bus.id ? 'bg-white/20' : 'bg-orange-500/10 text-orange-500'}`}>
                  <Bus className="w-7 h-7" />
                </div>
                <div className="text-left">
                  <h4 className={`font-bold text-sm mb-1 ${selectedBus?.id === bus.id ? 'text-white' : 'text-slate-900'}`}>{bus.routeName}</h4>
                  <div className="flex items-center gap-3">
                    <span className={`text-[10px] font-bold uppercase flex items-center gap-1 ${selectedBus?.id === bus.id ? 'text-white/80' : 'text-slate-400'}`}>
                      <Clock className="w-3 h-3" /> {bus.eta || '5 mins'}
                    </span>
                    <span className={`text-[10px] font-bold uppercase flex items-center gap-1 ${selectedBus?.id === bus.id ? 'text-white/80' : 'text-slate-400'}`}>
                      <Users className="w-3 h-3" /> 80% Full
                    </span>
                  </div>
                </div>
              </div>
              <ChevronRight className={`w-5 h-5 ${selectedBus?.id === bus.id ? 'text-white' : 'text-slate-300'}`} />
            </motion.button>
          ))
        )}
      </div>

      {/* Route Info Card */}
      <AnimatePresence>
        {selectedBus && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="glass-card p-6 rounded-[40px] border-t-4 border-[#ef4444] shadow-sm"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#ef4444]/10 flex items-center justify-center text-[#ef4444]">
                  <Info className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900">Route Details</h3>
              </div>
              <span className="px-3 py-1 bg-green-500/10 text-green-500 text-[10px] font-bold uppercase rounded-full">On Schedule</span>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400 font-medium">Current Stop</span>
                <span className="font-bold text-slate-900">Main Gate</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400 font-medium">Next Stop</span>
                <span className="font-bold text-slate-900">Library Square</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400 font-medium">Driver</span>
                <span className="font-bold text-slate-900">Mr. Rajesh K.</span>
              </div>
            </div>
            <button className="w-full mt-6 py-4 bg-slate-50 rounded-2xl font-bold text-sm hover:bg-slate-100 transition-colors text-slate-900">
              Notify me on arrival
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
