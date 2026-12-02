import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SlidersHorizontal, X, Play, Pause, RotateCcw, Sun, Moon } from 'lucide-react';
import { useSafeSnap, formatSimTime } from '@/src/store/SafeSnapContext';

export function DemoBar() {
  const [open, setOpen] = useState<boolean>(false);

  const {
    theme,
    toggleTheme,
    simMinutes,
    battery,
    gpsLocked,
    duressActive,
    tripStatus,
    tripSimRunning,
    dismissOnboarding,
    setPreTripOpen,
    fastForwardClock,
    toggleTripSimulation,
    setBatteryLevel,
    openFakeCall,
    toggleTimeLockExpired,
    simulateOverdueArrival,
    resetDemo,
  } = useSafeSnap();

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ type: 'spring', damping: 24, stiffness: 300 }}
            className="mb-3 w-[340px] max-w-[92vw] rounded-3xl border-2 border-dashed border-[#DB2777]/70 dark:border-[#F472B6]/70 bg-white/95 dark:bg-[#121218]/95 p-4 text-[#1F1218] dark:text-white shadow-[0_16px_48px_rgba(0,0,0,0.22)] dark:shadow-[0_16px_48px_rgba(0,0,0,0.75)] backdrop-blur-xl"
          >
            {/* Presenter Header */}
            <div className="flex items-center justify-between pb-2.5 border-b border-[#DB2777]/15 dark:border-white/10">
              <div>
                <p className="text-xs font-bold text-[#DB2777] dark:text-[#F9A8D4]">
                  🎛 Presenter Demo Controls
                </p>
                <p className="text-[10px] text-[#6B4C5B] dark:text-white/55">
                  PINs: <span className="font-mono-tabular font-semibold text-[#15803D] dark:text-[#86EFAC]">1234</span> (Real) ·{' '}
                  <span className="font-mono-tabular font-semibold text-[#B91C1C] dark:text-[#FCA5A5]">9999</span> (Silent Duress)
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={theme === 'dark' ? 'Switch to Day Mode' : 'Switch to Night Mode'}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FCE7F3] dark:bg-white/10 text-[#DB2777] dark:text-[#F9A8D4] cursor-pointer"
                >
                  {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FCE7F3] dark:bg-white/10 text-[#9D174D] dark:text-white/70 hover:text-[#1F1218] dark:hover:text-white cursor-pointer"
                  aria-label="Close demo controls"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Tiny Live Status Readout */}
            <div className="my-2.5 grid grid-cols-4 gap-1.5 rounded-2xl bg-[#FFF5F8] dark:bg-[#1F1F29] border border-[#DB2777]/10 dark:border-transparent p-2 text-center font-mono-tabular text-[10px]">
              <div>
                <span className="block text-[#6B4C5B] dark:text-white/45">Time</span>
                <span className="font-semibold text-[#9D174D] dark:text-[#FBCFE8]">
                  {formatSimTime(simMinutes)}
                </span>
              </div>
              <div>
                <span className="block text-[#6B4C5B] dark:text-white/45">Battery</span>
                <span className="font-semibold text-[#1F1218] dark:text-white">{battery}%</span>
              </div>
              <div>
                <span className="block text-[#6B4C5B] dark:text-white/45">GPS</span>
                <span className="font-semibold text-[#1F1218] dark:text-white">
                  {duressActive ? 'DURESS' : gpsLocked ? 'LOCKED' : 'OPEN'}
                </span>
              </div>
              <div>
                <span className="block text-[#6B4C5B] dark:text-white/45">Trip</span>
                <span className="font-semibold capitalize text-[#DB2777] dark:text-[#F9A8D4]">
                  {tripStatus}
                </span>
              </div>
            </div>

            {/* 8 Demo Buttons */}
            <div className="space-y-1.5 text-xs">
              <button
                type="button"
                onClick={() => {
                  dismissOnboarding();
                  setPreTripOpen(true);
                }}
                className="w-full rounded-xl bg-[#FFF5F8] dark:bg-[#1F1F29] border border-[#DB2777]/15 dark:border-white/10 px-3 py-2 text-left font-medium hover:border-[#DB2777]/50 dark:hover:border-[#F472B6]/50 cursor-pointer transition-colors"
              >
                ▶ Trigger Pre-Trip Pop-Up (&ldquo;Kitne baje jaa rahi ho?&rdquo;)
              </button>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => fastForwardClock(30)}
                  className="rounded-xl bg-[#FFF5F8] dark:bg-[#1F1F29] border border-[#DB2777]/15 dark:border-white/10 px-2.5 py-2 font-medium hover:border-[#DB2777]/50 dark:hover:border-[#F472B6]/50 cursor-pointer"
                >
                  ⏱ Clock +30 min
                </button>
                <button
                  type="button"
                  onClick={() => fastForwardClock(60)}
                  className="rounded-xl bg-[#FFF5F8] dark:bg-[#1F1F29] border border-[#DB2777]/15 dark:border-white/10 px-2.5 py-2 font-medium hover:border-[#DB2777]/50 dark:hover:border-[#F472B6]/50 cursor-pointer"
                >
                  ⏱ Clock +1 hour
                </button>
              </div>

              <button
                type="button"
                onClick={toggleTripSimulation}
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 font-semibold cursor-pointer transition-colors ${
                  tripSimRunning
                    ? 'bg-[#FCE7F3] dark:bg-[#EC4899]/25 border-[#DB2777]/50 dark:border-[#F472B6]/60 text-[#9D174D] dark:text-[#FBCFE8]'
                    : 'bg-[#FFF5F8] dark:bg-[#1F1F29] border-[#DB2777]/15 dark:border-white/10 text-[#1F1218] dark:text-white hover:border-[#DB2777]/50 dark:hover:border-[#F472B6]/50'
                }`}
              >
                <span>🚗 {tripSimRunning ? 'Pause Trip Simulation' : 'Start Trip Simulation'}</span>
                {tripSimRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </button>

              {/* Battery Quick Buttons */}
              <div className="rounded-xl bg-[#FFF5F8] dark:bg-[#1F1F29] border border-[#DB2777]/15 dark:border-white/10 p-2">
                <p className="mb-1.5 text-[10px] text-[#6B4C5B] dark:text-white/55">
                  🔋 Set Phone Battery %
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {[100, 30, 15, 5].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setBatteryLevel(lvl)}
                      className={`rounded-lg py-1.5 font-mono-tabular text-[11px] font-bold cursor-pointer border ${
                        battery === lvl
                          ? 'bg-[#EC4899] border-[#F9A8D4] text-white'
                          : 'bg-white dark:bg-[#0B0B0F] border-[#DB2777]/15 dark:border-white/10 text-[#1F1218] dark:text-white/80 hover:border-[#F472B6]/50'
                      }`}
                    >
                      {lvl}%
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={openFakeCall}
                className="w-full rounded-xl bg-[#FFF5F8] dark:bg-[#1F1F29] border border-[#DB2777]/15 dark:border-white/10 px-3 py-2 text-left font-medium hover:border-[#DB2777]/50 dark:hover:border-[#F472B6]/50 cursor-pointer"
              >
                📞 Open Fake Call Shield
              </button>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={toggleTimeLockExpired}
                  className="rounded-xl bg-[#FFF5F8] dark:bg-[#1F1F29] border border-[#DB2777]/15 dark:border-white/10 px-2.5 py-2 text-[11px] font-medium hover:border-[#F59E0B]/50 cursor-pointer"
                >
                  🔒 Time-Lock Expired
                </button>
                <button
                  type="button"
                  onClick={simulateOverdueArrival}
                  className="rounded-xl bg-[#FFF5F8] dark:bg-[#1F1F29] border border-[#DB2777]/15 dark:border-white/10 px-2.5 py-2 text-[11px] font-medium hover:border-[#EF4444]/50 cursor-pointer"
                >
                  🆘 Overdue Arrival
                </button>
              </div>

              <button
                type="button"
                onClick={resetDemo}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#FCE7F3] dark:bg-white/10 px-3 py-2 font-semibold text-[#9D174D] dark:text-white hover:bg-[#FBCFE8] dark:hover:bg-white/15 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>🔄 Reset Demo</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collapsible Floating Handle */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full border-2 border-dashed border-[#DB2777] dark:border-[#F472B6] bg-white/95 dark:bg-[#16161D]/95 px-4 py-2.5 text-xs font-bold text-[#9D174D] dark:text-[#FBCFE8] shadow-[0_8px_28px_rgba(236,72,153,0.25)] backdrop-blur-md hover:bg-[#FFF5F8] dark:hover:bg-[#1F1F29] active:scale-95 transition-all cursor-pointer"
      >
        <SlidersHorizontal className="h-3.5 w-3.5 text-[#DB2777] dark:text-[#EC4899]" />
        <span>🎛 Demo</span>
      </button>
    </div>
  );
}
