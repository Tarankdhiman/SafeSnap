import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BatteryWarning, ShieldAlert, X, MapPin, Car } from 'lucide-react';
import { useSafeSnap, getInterpolatedPosition } from '@/src/store/SafeSnapContext';
import { Button } from './ui/button';

export function BatteryAlert() {
  const {
    viewMode,
    momViewingAs,
    contacts,
    battery,
    lowPowerMode,
    tripProgress,
    vehiclePlate,
    herBatteryPopup,
    dismissHerBatteryPopup,
    familyBatteryPopup,
    dismissFamilyBatteryPopup,
    setBatteryLevel,
  } = useSafeSnap();

  const currentMomViewer = contacts.find((c) => c.id === momViewingAs) || contacts[0];
  const viewerPermitsLowBattery = currentMomViewer?.permissions.lowBattery ?? false;

  const pos =
    battery <= 5 && tripProgress >= 0.75
      ? { landmark: 'Sector 35 Crossing', coordsLabel: '30.7210° N, 76.7650° E' }
      : getInterpolatedPosition(tripProgress);

  return (
    <>
      {/* 1. Her Phone Low-Power Lifeline Mode (at <= 5%, intentionally near-black to preserve battery) */}
      {viewMode === 'her' && lowPowerMode && (
        <div className="absolute inset-0 z-30 flex flex-col justify-between bg-[#050507] px-6 py-8 text-white">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-[#EF4444]/15 border border-[#EF4444]/40 px-3 py-1 text-xs font-semibold text-[#FCA5A5]">
              🔋 {battery}% · Critical
            </span>
            <span className="text-[11px] text-white/40">Camera &amp; animations paused</span>
          </div>

          <div className="my-auto space-y-5 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#EF4444]/15 border border-[#EF4444]/35">
              <BatteryWarning className="h-8 w-8 text-[#EF4444]" />
            </div>

            <div>
              <h2 className="text-2xl font-bold tracking-tight text-white">Lifeline active</h2>
              <p className="mt-2 text-xs text-white/60 leading-relaxed">
                Low-Power Lifeline Mode enabled to preserve battery. Your last live pin and vehicle
                details remain safely shared with Mom &amp; Bhaiya.
              </p>
            </div>

            <div className="rounded-3xl bg-[#111116] border border-white/10 p-4 text-left space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-white/50 flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#F472B6]" /> Last GPS Pin
                </span>
                <span className="font-semibold text-white">{pos.landmark}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-white/50">Coordinates</span>
                <span className="font-mono-tabular text-[#FBCFE8]">{pos.coordsLabel}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-white/50 flex items-center gap-1.5">
                  <Car className="h-3.5 w-3.5 text-[#F472B6]" /> Vehicle Plate
                </span>
                <span className="font-mono-tabular font-bold text-[#F9A8D4]">{vehiclePlate}</span>
              </div>
            </div>
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={() => setBatteryLevel(78)}
              className="text-xs font-medium text-[#F9A8D4] underline underline-offset-4 cursor-pointer"
            >
              Simulate Charger Connected (Restore 78%)
            </button>
          </div>
        </div>
      )}

      {/* 2. Two-Way Pop-Up on Her Phone (15% or 5%) */}
      <AnimatePresence>
        {viewMode === 'her' && herBatteryPopup && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-14 left-3 right-3 z-40 rounded-3xl bg-white/95 dark:bg-[#1F1F29]/95 border border-[#F59E0B]/55 dark:border-[#F59E0B]/45 p-4 shadow-2xl backdrop-blur-md"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F59E0B]/20 text-lg shrink-0">
                🔋
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-[#1F1218] dark:text-white">
                  Battery at {herBatteryPopup}%. Your location was shared with your circle.
                </h4>
                <p className="mt-1 text-xs text-[#6B4C5B] dark:text-white/70">
                  {herBatteryPopup === 5
                    ? 'Entering Low-Power Lifeline Mode to keep your last pin alive.'
                    : 'Mom & Bhaiya received your live location and vehicle plate.'}
                </p>
              </div>
              <button
                onClick={dismissHerBatteryPopup}
                className="text-[#6B4C5B] hover:text-[#1F1218] dark:text-white/50 dark:hover:text-white cursor-pointer"
                aria-label="Dismiss battery alert"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. Two-Way Pop-Up on Family Phone (ONLY if contact has lowBattery permission!) */}
      <AnimatePresence>
        {viewMode === 'mom' && familyBatteryPopup && viewerPermitsLowBattery && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="absolute inset-x-3 top-14 z-40 rounded-3xl bg-white/98 dark:bg-[#1F1F29]/98 border border-[#EF4444]/50 p-4 shadow-[0_12px_40px_rgba(239,68,68,0.22)] backdrop-blur-md"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EF4444]/15 dark:bg-[#EF4444]/20 shrink-0">
                <ShieldAlert className="h-5 w-5 text-[#DC2626] dark:text-[#EF4444]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-[#B91C1C] dark:text-[#FCA5A5]">
                  🔋 Ananya&apos;s battery is at {familyBatteryPopup}%
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#4A2B3A] dark:text-white/85">
                  Last GPS pin: {pos.landmark} ({pos.coordsLabel}). Vehicle: {vehiclePlate} (Auto).{' '}
                  {familyBatteryPopup === 5 ? 'Phone may switch off soon.' : ''}
                </p>
                <div className="mt-2.5 flex justify-end">
                  <Button variant="secondary" size="sm" onClick={dismissFamilyBatteryPopup}>
                    Acknowledge
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
