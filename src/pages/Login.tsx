import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../App';
import { GraduationCap, Loader2, LogIn, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Login: React.FC = () => {
  const { loginWithGoogle, loading, error, clearError } = useAuth();
  const [localLoading, setLocalLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setLocalLoading(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      console.error(err);
    } finally {
      setLocalLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center justify-center p-6 text-slate-900 overflow-hidden relative">
      {/* Background Glow */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#ef4444]/10 blur-[120px] rounded-full" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#3b82f6]/10 blur-[120px] rounded-full" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md glass-card p-8 rounded-3xl z-10"
      >
        <div className="flex flex-col items-center mb-10">
          <div className="w-16 h-16 red-gradient rounded-2xl flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(239,68,68,0.4)]">
            <GraduationCap className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">
            Smart<span className="text-[#ef4444]">Campus</span>
          </h1>
          <p className="text-slate-500 text-sm font-medium uppercase tracking-widest">
            Digital Ivory Tower
          </p>
        </div>

        <div className="space-y-6">
          {error && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="p-4 bg-red-50 border border-red-100 rounded-2xl text-xs text-red-600 relative overflow-hidden"
            >
              <div className="pr-6 whitespace-pre-line font-medium leading-relaxed">
                {error}
              </div>
              <button 
                onClick={clearError}
                className="absolute top-4 right-4 text-red-400 hover:text-red-600 p-1"
              >
                ×
              </button>
            </motion.div>
          )}

          <div className="space-y-4">
            <button
              onClick={handleGoogleLogin}
              disabled={localLoading || loading}
              className="w-full py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold shadow-sm hover:bg-slate-50 transition-all flex items-center justify-center gap-3 disabled:opacity-70"
            >
              {localLoading ? (
                <Loader2 className="w-5 h-5 animate-spin text-[#ef4444]" />
              ) : (
                <>
                  <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
                  Continue with Google
                </>
              )}
            </button>

            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-[#f8fafc] px-2 text-slate-400 font-bold tracking-widest">Secure Access</span>
              </div>
            </div>

            <p className="text-center text-sm text-slate-500">
              By continuing, you agree to our terms and conditions.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
