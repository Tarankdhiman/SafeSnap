import React from 'react';
import { Lock, Clock, BatteryCharging, ShieldCheck, PowerOff } from 'lucide-react';
import { useSafeSnap, formatSimTime } from '@/src/store/SafeSnapContext';
import { StylizedMap } from './StylizedMap';
import { Button } from './ui/button';

export function MapView() {
  const {
    tripProgress,
    tripStatus,
    gpsLocked,
    lockUntilMinutes,
    gpsVisibleOnHerScreen,
    battery,
    vehiclePlate,
    extendLock30Mins,
    setPinModalOpen,
    setPreTripOpen,
  } = useSafeSnap();

  const lockUntilStr = formatSimTime(lockUntilMinutes);
  const etaMins = Math.max(1, Math.round((1 - tripProgress) * 22));

  return (
    <div className="flex flex-col gap-4 px-4 pt-3 pb-24">
      {/* Top Status Strip */}
      <div className="flex items-center justify-between gap-2">
        {gpsVisibleOnHerScreen ? (
          gpsLocked ? (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FCE7F3] dark:bg-gradient-to-r dark:from-[#DB2777]/25 dark:to-[#F472B6]/20 border border-[#F472B6]/50 dark:border-[#F472B6]/40 px-3.5 py-1.5 text-xs font-semibold text-[#9D174D] dark:text-[#FBCFE8]">
              <Lock className="h-3.5 w-3.5 text-[#DB2777] dark:text-[#F472B6]" />
              <span>🔒 GPS Locked until {lockUntilStr}</span>
            </div>
          ) : (
            <button
              onClick={() => setPreTripOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-[#1F1F29] border border-[#DB2777]/20 dark:border-white/10 px-3.5 py-1.5 text-xs font-medium text-[#1F1218] dark:text-white/80 hover:border-[#DB2777]/50 dark:hover:border-[#F472B6]/40 transition-colors cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5 text-[#DB2777] dark:text-[#F472B6]" />
              <span>GPS Unlocked · Tap to lock</span>
            </button>
          )
        ) : (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FCE7F3]/70 dark:bg-white/5 border border-[#DB2777]/15 dark:border-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#6B4C5B] dark:text-white/70">
            <PowerOff className="h-3.5 w-3.5 text-[#9D174D] dark:text-white/60" />
            <span>GPS Turned Off ✅</span>
          </div>
        )}

        <div
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono-tabular text-xs font-semibold border ${
            battery <= 15
              ? 'bg-[#EF4444]/10 text-[#B91C1C] border-[#EF4444]/35 dark:bg-[#EF4444]/15 dark:text-[#FCA5A5] dark:border-[#EF4444]/30'
              : 'bg-white text-[#1F1218] border-[#DB2777]/15 dark:bg-[#16161D] dark:text-white/85 dark:border-white/10'
          }`}
        >
          <BatteryCharging className="h-3.5 w-3.5 text-[#DB2777] dark:text-[#F472B6]" />
          <span>{battery}%</span>
        </div>
      </div>

      {/* Map Card */}
      {/* CRITICAL: When gpsVisibleOnHerScreen is false (whether Real 1234 OR Duress 9999),
          Her screen renders the exact same calm dimmed "GPS Turned Off" state with zero difference! */}
      <StylizedMap
        progress={tripProgress}
        visible={gpsVisibleOnHerScreen}
        duressRed={false}
        reached={tripStatus === 'reached' && gpsVisibleOnHerScreen}
        heightClass="h-[300px]"
      />

      {/* Route & Vehicle Info Card */}
      {gpsVisibleOnHerScreen ? (
        <div className="rounded-3xl bg-white dark:bg-[#16161D] border border-[#DB2777]/12 dark:border-white/8 p-4 space-y-3 shadow-sm dark:shadow-none">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-[#6B4C5B] dark:text-white/50">Active Route</p>
              <p className="text-sm font-semibold text-[#1F1218] dark:text-white">
                Sector 17 Market → Home, Sector 35
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#6B4C5B] dark:text-white/50">ETA</p>
              <p className="font-mono-tabular text-sm font-semibold text-[#DB2777] dark:text-[#F9A8D4]">
                {tripStatus === 'reached' ? 'Arrived' : `${etaMins} min`}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#DB2777]/10 dark:border-white/8 text-xs">
            <span className="text-[#6B4C5B] dark:text-white/60">Auto 🛺 · Plate</span>
            <span className="font-mono-tabular font-semibold text-[#9D174D] dark:text-[#FBCFE8]">
              {vehiclePlate}
            </span>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <Button
              variant="secondary"
              size="md"
              onClick={extendLock30Mins}
              className="w-full text-xs"
            >
              <Clock className="h-4 w-4 text-[#DB2777] dark:text-[#F472B6]" />
              <span>+30 Mins</span>
            </Button>

            <Button
              variant="danger"
              size="md"
              onClick={() => setPinModalOpen(true)}
              className="w-full text-xs"
            >
              <PowerOff className="h-4 w-4" />
              <span>Turn Off Location</span>
            </Button>
          </div>

          {gpsLocked && (
            <p className="text-center text-[11px] text-[#6B4C5B] dark:text-white/45">
              Time-lock active until {lockUntilStr}. 4-digit PIN required to turn off tracking.
            </p>
          )}
        </div>
      ) : (
        /* Identical calm GPS Turned Off card on Her Screen after 1234 or 9999 */
        <div className="rounded-3xl bg-white dark:bg-[#16161D] border border-[#DB2777]/12 dark:border-white/8 p-5 text-center space-y-3 shadow-sm dark:shadow-none">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#22C55E]/15 border border-[#22C55E]/30">
            <ShieldCheck className="h-6 w-6 text-[#16A34A] dark:text-[#22C55E]" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#1F1218] dark:text-white">
              GPS Turned Off ✅
            </h3>
            <p className="mt-1 text-xs text-[#6B4C5B] dark:text-white/60">
              Location sharing has stopped. You are marked as Reached Home ✅.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setPreTripOpen(true)}
            className="mx-auto"
          >
            Start a new trip lock
          </Button>
        </div>
      )}
    </div>
  );
}
