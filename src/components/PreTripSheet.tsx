import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, Clock, X } from 'lucide-react';
import { useSafeSnap, formatSimTime } from '@/src/store/SafeSnapContext';
import { Button } from './ui/button';
import { Switch } from './ui/switch';

const PRESET_TIMES = [
  { label: '7:30 PM', minutes: 19 * 60 + 30 },
  { label: '8:00 PM', minutes: 20 * 60 },
  { label: '8:30 PM', minutes: 20 * 60 + 30 },
];

export function PreTripSheet() {
  const { preTripOpen, setPreTripOpen, confirmPreTrip, remindSafeSnaps } = useSafeSnap();
  const [selectedMins, setSelectedMins] = useState<number>(20 * 60);
  const [isCustom, setIsCustom] = useState<boolean>(false);
  const [customTimeStr, setCustomTimeStr] = useState<string>('21:00');
  const [remind, setRemind] = useState<boolean>(remindSafeSnaps);

  const handleConfirm = () => {
    let finalMins = selectedMins;
    if (isCustom && customTimeStr) {
      const [hh, mm] = customTimeStr.split(':').map(Number);
      if (!Number.isNaN(hh) && !Number.isNaN(mm)) {
        finalMins = hh * 60 + mm;
      }
    }
    confirmPreTrip(finalMins, remind);
  };

  return (
    <AnimatePresence>
      {preTripOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-40 flex items-end justify-center bg-black/50 dark:bg-black/65 backdrop-blur-sm"
          onClick={() => setPreTripOpen(false)}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] rounded-t-[28px] bg-white dark:bg-[#16161D] border-t border-x border-[#DB2777]/15 dark:border-white/10 px-5 pt-3 pb-7 shadow-[0_-10px_40px_rgba(0,0,0,0.25)] dark:shadow-[0_-10px_40px_rgba(0,0,0,0.6)]"
          >
            {/* Drag Handle */}
            <div className="mx-auto mb-3 h-1.5 w-11 rounded-full bg-[#DB2777]/20 dark:bg-white/20" />

            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-[#1F1218] dark:text-white">
                  Kitne baje jaa rahi ho? 💛
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#6B4C5B] dark:text-white/65">
                  What time are you heading out? We&apos;ll keep your people in the loop.
                </p>
              </div>
              <button
                onClick={() => setPreTripOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FCE7F3] dark:bg-white/5 text-[#9D174D] dark:text-white/60 hover:text-[#1F1218] dark:hover:text-white cursor-pointer shrink-0"
                aria-label="Close pre-trip prompt"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 1-Tap Return Time Chips */}
            <div className="mt-5">
              <p className="mb-2.5 text-xs font-medium text-[#DB2777] dark:text-[#F9A8D4]">
                Expected return / lock time
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {PRESET_TIMES.map((item) => {
                  const active = !isCustom && selectedMins === item.minutes;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        setIsCustom(false);
                        setSelectedMins(item.minutes);
                      }}
                      className={`h-11 rounded-2xl border text-sm font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-[#DB2777] to-[#EC4899] border-[#F9A8D4]/50 text-white shadow-[0_4px_16px_rgba(236,72,153,0.35)]'
                          : 'bg-[#FFF5F8] dark:bg-[#1F1F29] border-[#DB2777]/15 dark:border-white/10 text-[#1F1218] dark:text-white/80 hover:border-[#DB2777]/45 dark:hover:border-[#F472B6]/40'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setIsCustom(true)}
                  className={`h-11 rounded-2xl border text-sm font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    isCustom
                      ? 'bg-gradient-to-r from-[#DB2777] to-[#EC4899] border-[#F9A8D4]/50 text-white shadow-[0_4px_16px_rgba(236,72,153,0.35)]'
                      : 'bg-[#FFF5F8] dark:bg-[#1F1F29] border-[#DB2777]/15 dark:border-white/10 text-[#1F1218] dark:text-white/80 hover:border-[#DB2777]/45 dark:hover:border-[#F472B6]/40'
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" />
                  <span>Custom ⏰</span>
                </button>
              </div>

              {isCustom && (
                <div className="mt-3 flex items-center justify-between rounded-2xl bg-[#FFF5F8] dark:bg-[#1F1F29] border border-[#F472B6]/40 px-4 py-2.5">
                  <span className="text-xs font-medium text-[#9D174D] dark:text-[#FBCFE8]">
                    Choose time
                  </span>
                  <input
                    type="time"
                    value={customTimeStr}
                    onChange={(e) => setCustomTimeStr(e.target.value)}
                    className="rounded-lg bg-white dark:bg-[#0B0B0F] px-3 py-1.5 font-mono-tabular text-sm text-[#1F1218] dark:text-white border border-[#DB2777]/25 dark:border-white/15 focus:outline-none focus:border-[#EC4899]"
                  />
                </div>
              )}
            </div>

            {/* Safe Snap Reminder Toggle */}
            <div className="mt-5 flex items-center justify-between rounded-2xl bg-[#FFF5F8] dark:bg-[#1F1F29] border border-[#DB2777]/12 dark:border-white/8 px-4 py-3">
              <div className="pr-3">
                <p className="text-sm font-medium text-[#1F1218] dark:text-white">
                  Remind me to send Safe Snaps
                </p>
                <p className="text-[11px] text-[#6B4C5B] dark:text-white/50">
                  2 gentle check-in nudges during your ride
                </p>
              </div>
              <Switch
                checked={remind}
                onCheckedChange={setRemind}
                ariaLabel="Remind me to send Safe Snaps"
              />
            </div>

            {/* Primary CTA */}
            <div className="mt-5">
              <Button variant="primary" size="lg" onClick={handleConfirm} className="w-full">
                <Lock className="h-4 w-4" />
                <span>
                  Lock my Live GPS 🔒 (
                  {isCustom
                    ? formatSimTime(
                        Number(customTimeStr.split(':')[0] || 21) * 60 +
                          Number(customTimeStr.split(':')[1] || 0)
                      )
                    : formatSimTime(selectedMins)}
                  )
                </span>
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
