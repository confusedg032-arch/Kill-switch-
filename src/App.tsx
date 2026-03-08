/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { 
  Power, 
  VolumeX, 
  ShieldAlert, 
  ShieldCheck,
  Lock, 
  AppWindow, 
  Activity,
  Zap,
  ChevronRight,
  Wifi,
  Battery,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
interface SystemState {
  isLockdownActive: boolean;
  isMuted: boolean;
  appsTerminated: boolean;
  displayDimmed: boolean;
  lastTriggered: string | null;
  passcode: string;
  isUnlocked: boolean;
}

// --- Components ---

const StatusCard = ({ 
  icon: Icon, 
  label, 
  value, 
  active, 
  color = "emerald" 
}: { 
  icon: any, 
  label: string, 
  value: string, 
  active: boolean,
  color?: string
}) => (
  <div className={`p-4 rounded-2xl border transition-all duration-500 ${
    active 
      ? `bg-${color}-500/10 border-${color}-500/30 text-${color}-400` 
      : "bg-zinc-900/50 border-white/5 text-zinc-500"
  }`}>
    <div className="flex items-center gap-3 mb-2">
      <div className={`p-2 rounded-lg ${active ? `bg-${color}-500/20` : "bg-zinc-800"}`}>
        <Icon size={18} />
      </div>
      <span className="text-xs font-mono uppercase tracking-wider">{label}</span>
    </div>
    <div className="text-lg font-medium font-sans">{value}</div>
  </div>
);

export default function App() {
  const [state, setState] = useState<SystemState>({
    isLockdownActive: false,
    isMuted: false,
    appsTerminated: false,
    displayDimmed: false,
    lastTriggered: null,
    passcode: "0000",
    isUnlocked: true
  });

  const [currentTime, setCurrentTime] = useState(new Date());
  const [inputPasscode, setInputPasscode] = useState("");
  const [lockError, setLockError] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const triggerLockdown = useCallback(() => {
    if (state.isLockdownActive) {
      // Reset
      setState(prev => ({
        ...prev,
        isLockdownActive: false,
        isMuted: false,
        appsTerminated: false,
        displayDimmed: false,
        isUnlocked: true
      }));
      setInputPasscode("");
      return;
    }

    // Instant execution
    setState(prev => ({ 
      ...prev,
      isLockdownActive: true, 
      isMuted: true,
      appsTerminated: true,
      displayDimmed: true,
      isUnlocked: false,
      lastTriggered: new Date().toLocaleTimeString()
    }));
  }, [state.isLockdownActive, state.lastTriggered]);

  const handlePasscodeEntry = (num: string) => {
    if (inputPasscode.length < 4) {
      const newPasscode = inputPasscode + num;
      setInputPasscode(newPasscode);
      
      if (newPasscode.length === 4) {
        if (newPasscode === state.passcode) {
          triggerLockdown();
        } else {
          setLockError(true);
          setTimeout(() => {
            setLockError(false);
            setInputPasscode("");
          }, 500);
        }
      }
    }
  };

  // Handle escape from lockdown
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && state.isLockdownActive) {
        triggerLockdown();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state.isLockdownActive, triggerLockdown]);

  if (state.isLockdownActive) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 bg-black z-[9999] flex flex-col items-center justify-center"
      >
        <div className="max-w-xs w-full px-8 flex flex-col items-center">
          <motion.div 
            animate={lockError ? { x: [-10, 10, -10, 10, 0] } : {}}
            className="mb-12 text-center"
          >
            <Lock className="mx-auto mb-4 text-zinc-700" size={32} />
            <h2 className="text-zinc-500 font-mono text-xs uppercase tracking-[0.3em] mb-8">
              System Locked
            </h2>
            
            <div className="flex gap-4 justify-center">
              {[0, 1, 2, 3].map((i) => (
                <div 
                  key={i}
                  className={`w-3 h-3 rounded-full border border-zinc-800 transition-all duration-200 ${
                    inputPasscode.length > i ? "bg-emerald-500 border-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" : "bg-transparent"
                  }`}
                />
              ))}
            </div>
          </motion.div>

          <div className="grid grid-cols-3 gap-6 w-full">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <button
                key={num}
                onClick={() => handlePasscodeEntry(num.toString())}
                className="w-16 h-16 rounded-full border border-white/5 bg-zinc-900/30 flex items-center justify-center text-xl font-light hover:bg-zinc-800/50 active:scale-95 transition-all"
              >
                {num}
              </button>
            ))}
            <div />
            <button
              onClick={() => handlePasscodeEntry("0")}
              className="w-16 h-16 rounded-full border border-white/5 bg-zinc-900/30 flex items-center justify-center text-xl font-light hover:bg-zinc-800/50 active:scale-95 transition-all"
            >
              0
            </button>
            <button
              onClick={() => setInputPasscode("")}
              className="w-16 h-16 flex items-center justify-center text-[10px] font-mono uppercase tracking-widest text-zinc-600 hover:text-zinc-400"
            >
              Clear
            </button>
          </div>

          <div className="mt-12 text-[10px] text-zinc-800 font-mono uppercase tracking-widest">
            Default: 0000
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 font-sans selection:bg-emerald-500/30">
      {/* Header / Status Bar */}
      <header className="px-6 py-4 flex items-center justify-between border-bottom border-white/5 bg-black/20 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.4)]">
            <Zap size={18} className="text-black" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight">VOIDSWITCH <span className="text-emerald-500 text-[10px] font-mono ml-1">v2.4.0</span></h1>
            <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest">System Control Interface</p>
          </div>
        </div>
        
        <div className="flex items-center gap-6 text-zinc-500 font-mono text-[11px]">
          <div className="flex items-center gap-2">
            <Wifi size={14} />
            <span>SECURE_NET</span>
          </div>
          <div className="flex items-center gap-2">
            <Battery size={14} className="text-emerald-500" />
            <span>84%</span>
          </div>
          <div className="flex items-center gap-2 text-zinc-300">
            <Clock size={14} />
            <span>{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6 lg:p-12">
        {/* Hero Section */}
        <section className="mb-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div>
              <motion.h2 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-5xl md:text-7xl font-bold tracking-tighter mb-4"
              >
                TOTAL <span className="text-zinc-600 italic">SILENCE.</span>
              </motion.h2>
              <p className="text-zinc-400 max-w-md text-lg leading-relaxed">
                One-tap protocol to terminate non-essential user apps, mute system audio, and engage display blackout.
              </p>
            </div>
            
            <div className="flex flex-col items-end gap-2">
              <div className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest mb-2">Last Deployment</div>
              <div className="text-2xl font-mono text-zinc-300">{state.lastTriggered || "--:--:--"}</div>
            </div>
          </div>
        </section>

        {/* Control Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
          <StatusCard 
            icon={AppWindow} 
            label="App Status" 
            value={state.appsTerminated ? "User Apps Terminated" : "12 User Apps Active"} 
            active={state.appsTerminated}
            color="rose"
          />
          <StatusCard 
            icon={VolumeX} 
            label="Audio Engine" 
            value={state.isMuted ? "Muted" : "Standard"} 
            active={state.isMuted}
            color="amber"
          />
          <StatusCard 
            icon={ShieldAlert} 
            label="Privacy Shield" 
            value={state.isLockdownActive ? "Engaged" : "Standby"} 
            active={state.isLockdownActive}
            color="emerald"
          />
        </div>

        {/* Main Trigger */}
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-[2rem] blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
          <button 
            onClick={triggerLockdown}
            className="relative w-full bg-zinc-900 border border-white/10 rounded-[2rem] p-8 md:p-16 flex flex-col items-center justify-center gap-8 overflow-hidden transition-all active:scale-[0.98]"
          >
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full border-2 flex items-center justify-center transition-all duration-700 border-zinc-700 group-hover:border-emerald-500/50">
              <Power size={48} className="text-zinc-500 group-hover:text-emerald-400" />
            </div>
            
            <div className="text-center">
              <div className="text-2xl md:text-3xl font-bold tracking-tight mb-2">
                ENGAGE VOIDSWITCH
              </div>
              <p className="text-zinc-500 font-mono text-xs uppercase tracking-[0.3em]">
                Instant lockdown protocol
              </p>
            </div>

            {/* Decorative Grid */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
          </button>
        </div>

        {/* Footer Info */}
        <footer className="mt-12 pt-8 border-t border-white/5 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <div className="text-[10px] text-zinc-600 font-mono uppercase tracking-widest mb-3">System Load</div>
            <div className="flex items-center gap-2">
              <Activity size={14} className="text-emerald-500" />
              <span className="text-sm font-mono">12%</span>
            </div>
          </div>
          <div>
            <div className="text-[10px] text-zinc-600 font-mono uppercase tracking-widest mb-3">Encryption</div>
            <div className="flex items-center gap-2">
              <Lock size={14} className="text-zinc-400" />
              <span className="text-sm font-mono">AES-256</span>
            </div>
          </div>
          <div>
            <div className="text-[10px] text-zinc-600 font-mono uppercase tracking-widest mb-3">Integrity</div>
            <div className="flex items-center gap-2">
              <ShieldCheck size={14} className="text-emerald-500" />
              <span className="text-sm font-mono">System Safe</span>
            </div>
          </div>
          <div className="col-span-1 flex items-end justify-end">
            <div className="text-[10px] text-zinc-700 font-mono text-right">
              VOIDSWITCH OS // SYSTEM APPS PROTECTED<br />
              NON-DESTRUCTIVE PRIVACY PROTOCOL
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
