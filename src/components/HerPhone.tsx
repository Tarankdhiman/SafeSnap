import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Phone,
  Home,
  Camera,
  MapPin,
  Users,
  Lock,
  BatteryCharging,
  ChevronRight,
  X,
  Sparkles,
} from 'lucide-react';
import { useSafeSnap, formatSimTime, SafeSnapItem } from '@/src/store/SafeSnapContext';
import { MapView } from './MapView';
import { PrivacyCircle } from './PrivacyCircle';
import { BatteryAlert } from './BatteryAlert';

const ONBOARDING_SLIDES = [
  {
    emoji: '🫶',
    title: 'Choose who sees what',
    desc: 'Mom & Bhaiya get live GPS and low-battery alerts. Friends only see your Safe Snaps and arrival check-ins.',
  },
  {
    emoji: '📸',
    title: 'Snap & go in 1 tap',
    desc: 'Capture your auto number plate or evening walk. GPS coordinates and timestamps stamp automatically.',
  },
  {
    emoji: '🔐',
    title: 'Time-Lock & Silent PIN',
    desc: 'Your live GPS locks until you reach home. Enter your silent emergency PIN if anyone ever forces tracking off.',
  },
];

export function HerPhone() {
  const {
    activeTab,
    setActiveTab,
    onboardingDone,
    dismissOnboarding,
    setPreTripOpen,
    setSnapCameraOpen,
    openFakeCall,
    simMinutes,
    lockUntilMinutes,
    gpsLocked,
    gpsVisibleOnHerScreen,
    battery,
    lowPowerMode,
    tripStatus,
    snaps,
    nudgeBanner,
    dismissNudgeBanner,
    herToast,
  } = useSafeSnap();

  const [slideIdx, setSlideIdx] = useState<number>(0);
  const [viewedSnap, setViewedSnap] = useState<SafeSnapItem | null>(null);

  const lockUntilStr = formatSimTime(lockUntilMinutes);
  const simTimeStr = formatSimTime(simMinutes);

  const statusBadge = !gpsVisibleOnHerScreen
    ? {
        label: 'GPS Turned Off ✅',
        cls: 'bg-[#FCE7F3] text-[#6B4C5B] border-[#DB2777]/15 dark:bg-white/10 dark:text-white/80 dark:border-white/15',
      }
    : tripStatus === 'reached'
      ? {
          label: 'Reached Home ✅',
          cls: 'bg-[#22C55E]/15 text-[#15803D] border-[#22C55E]/35 dark:text-[#86EFAC] dark:border-[#22C55E]/30',
        }
      : tripStatus === 'overdue'
        ? {
            label: 'Check-in Overdue',
            cls: 'bg-[#F59E0B]/15 text-[#B45309] border-[#F59E0B]/35 dark:text-[#FCD34D] dark:border-[#F59E0B]/30',
          }
        : tripStatus === 'travelling'
          ? {
              label: 'Travelling · Auto 🛺',
              cls: 'bg-[#FCE7F3] text-[#9D174D] border-[#F472B6]/50 dark:bg-[#EC4899]/20 dark:text-[#FBCFE8] dark:border-[#F472B6]/40',
            }
          : {
              label: 'Ready · Chandigarh',
              cls: 'bg-[#FFF5F8] text-[#6B4C5B] border-[#DB2777]/15 dark:bg-[#1F1F29] dark:text-white/75 dark:border-white/10',
            };

  return (
    <div className="relative flex h-full flex-col bg-[#FFF9FB] dark:bg-[#0B0B0F] text-[#1F1218] dark:text-white overflow-hidden transition-colors duration-200">
      {/* Top Header */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-[#DB2777]/10 dark:border-white/8 bg-white/85 dark:bg-[#0B0B0F]/90 backdrop-blur-md shrink-0 z-20">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#DB2777] to-[#F472B6] text-sm font-bold text-white shadow-[0_4px_12px_rgba(236,72,153,0.35)]">
            S
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-[#1F1218] dark:text-white leading-none">
              SafeSnap
            </h1>
            <p className="mt-0.5 font-mono-tabular text-[10px] text-[#DB2777] dark:text-[#F9A8D4]">
              {simTimeStr} · {battery}%
            </p>
          </div>
        </div>

        {/* Subtle Phone Icon in Top-Right Header -> Fake Call Shield */}
        <button
          type="button"
          onClick={openFakeCall}
          title="Fake Call Shield"
          aria-label="Open Fake Call Shield"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FCE7F3] dark:bg-[#16161D] border border-[#F472B6]/40 dark:border-[#F472B6]/30 text-[#DB2777] dark:text-[#F9A8D4] hover:bg-[#FBCFE8] dark:hover:bg-[#EC4899]/20 active:scale-95 transition-all cursor-pointer"
        >
          <Phone className="h-4 w-4" />
        </button>
      </header>

      {/* Her Toast Banner */}
      <AnimatePresence>
        {herToast && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="absolute top-16 left-3 right-3 z-30 rounded-2xl bg-white/95 dark:bg-[#1F1F29]/95 border border-[#DB2777]/30 dark:border-[#F472B6]/40 px-4 py-2.5 text-xs font-medium text-[#9D174D] dark:text-[#FBCFE8] shadow-xl backdrop-blur-md"
          >
            {herToast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Two-way Battery Popup + Lifeline Mode */}
      <BatteryAlert />

      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto no-scrollbar">
        {!onboardingDone && (
          /* First-Run 3-Card Swipeable Onboarding Overlay */
          <div className="px-4 pt-3 pb-2">
            <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#FFF0F6] via-white to-[#FCE7F3] dark:from-[#1B121C] dark:via-[#16161D] dark:to-[#1F1F29] border border-[#F472B6]/40 dark:border-[#F472B6]/30 p-4 shadow-[0_8px_30px_rgba(219,39,119,0.12)] dark:shadow-[0_8px_30px_rgba(219,39,119,0.16)]">
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#DB2777] dark:text-[#F9A8D4]">
                  <Sparkles className="h-3 w-3" /> Quick Tour ({slideIdx + 1}/3)
                </span>
                <button
                  type="button"
                  onClick={dismissOnboarding}
                  className="text-xs font-semibold text-[#6B4C5B] hover:text-[#1F1218] dark:text-white/60 dark:hover:text-white cursor-pointer px-2 py-1"
                >
                  Skip
                </button>
              </div>

              <motion.div
                key={slideIdx}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
                className="flex items-start gap-3"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EC4899]/15 dark:bg-[#EC4899]/20 border border-[#F472B6]/40 dark:border-[#F472B6]/35 text-2xl shrink-0">
                  {ONBOARDING_SLIDES[slideIdx].emoji}
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[#1F1218] dark:text-white">
                    {ONBOARDING_SLIDES[slideIdx].title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#6B4C5B] dark:text-white/65">
                    {ONBOARDING_SLIDES[slideIdx].desc}
                  </p>
                </div>
              </motion.div>

              <div className="mt-3 flex items-center justify-between">
                <div className="flex gap-1.5">
                  {ONBOARDING_SLIDES.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setSlideIdx(i)}
                      aria-label={`Slide ${i + 1}`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        i === slideIdx
                          ? 'w-5 bg-[#DB2777] dark:bg-[#EC4899]'
                          : 'w-1.5 bg-[#DB2777]/25 dark:bg-white/25'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (slideIdx < 2) setSlideIdx(slideIdx + 1);
                    else dismissOnboarding();
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#DB2777] to-[#EC4899] px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer shadow-sm"
                >
                  <span>{slideIdx < 2 ? 'Next' : 'Got it'}</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'home' && (
          <div className="flex flex-col gap-4 px-4 pt-3 pb-24">
            {/* Greeting */}
            <div>
              <h2 className="text-xl font-bold tracking-tight text-[#1F1218] dark:text-white">
                Hi Ananya 👋 Safe commute today?
              </h2>
              <p className="mt-0.5 text-xs text-[#6B4C5B] dark:text-white/55">
                Sector 17 Market → Home, Sector 35 · Chandigarh
              </p>
            </div>

            {/* Gentle Check-In Nudge Banner */}
            <AnimatePresence>
              {nudgeBanner && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="flex items-center justify-between gap-2 rounded-2xl bg-[#FCE7F3] dark:bg-[#EC4899]/15 border border-[#F472B6]/50 dark:border-[#F472B6]/40 px-3.5 py-2.5"
                >
                  <button
                    type="button"
                    onClick={() => setSnapCameraOpen(true)}
                    className="flex-1 text-left text-xs font-semibold text-[#9D174D] dark:text-[#FBCFE8] cursor-pointer"
                  >
                    {nudgeBanner} · <span className="underline">Tap to snap</span>
                  </button>
                  <button
                    type="button"
                    onClick={dismissNudgeBanner}
                    className="text-[#9D174D]/60 hover:text-[#9D174D] dark:text-white/50 dark:hover:text-white cursor-pointer"
                    aria-label="Dismiss nudge"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Primary Status Card */}
            <div className="rounded-[26px] bg-white dark:bg-[#16161D] border border-[#DB2777]/12 dark:border-white/8 p-4 space-y-3.5 shadow-sm dark:shadow-none">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${statusBadge.cls}`}
                >
                  {statusBadge.label}
                </span>
                <span className="font-mono-tabular text-xs text-[#6B4C5B] dark:text-white/60">
                  Return by <strong className="text-[#DB2777] dark:text-[#F9A8D4]">{lockUntilStr}</strong>
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl bg-[#FFF5F8] dark:bg-[#1F1F29] border border-[#DB2777]/10 dark:border-white/6 px-3 py-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#6B4C5B] dark:text-white/55">
                    <Lock className="h-3.5 w-3.5 text-[#DB2777] dark:text-[#F472B6]" />
                    <span>GPS Lock</span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-[#1F1218] dark:text-white">
                    {!gpsVisibleOnHerScreen
                      ? 'Turned Off ✅'
                      : gpsLocked
                        ? `Locked til ${lockUntilStr}`
                        : 'Unlocked'}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#FFF5F8] dark:bg-[#1F1F29] border border-[#DB2777]/10 dark:border-white/6 px-3 py-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#6B4C5B] dark:text-white/55">
                    <BatteryCharging className="h-3.5 w-3.5 text-[#DB2777] dark:text-[#F472B6]" />
                    <span>Battery Shield</span>
                  </div>
                  <p className="mt-1 font-mono-tabular text-xs font-semibold text-[#1F1218] dark:text-white">
                    {battery}% · {battery <= 15 ? 'Alert Active' : 'Healthy'}
                  </p>
                </div>
              </div>
            </div>

            {/* 2x2 Quick Actions */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => !lowPowerMode && setSnapCameraOpen(true)}
                className="flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#DB2777] to-[#EC4899] p-3.5 text-left shadow-[0_6px_20px_rgba(236,72,153,0.28)] active:scale-[0.98] transition-transform cursor-pointer"
              >
                <span className="text-lg">📸</span>
                <div>
                  <p className="text-xs font-bold text-white">Send Safe Snap</p>
                  <p className="text-[10px] text-white/85">Plate &amp; GPS stamp</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPreTripOpen(true)}
                className="flex items-center gap-2.5 rounded-2xl bg-white dark:bg-[#16161D] border border-[#DB2777]/15 dark:border-white/10 p-3.5 text-left hover:border-[#DB2777]/45 dark:hover:border-[#F472B6]/40 active:scale-[0.98] transition-all cursor-pointer shadow-sm dark:shadow-none"
              >
                <span className="text-lg">🔒</span>
                <div>
                  <p className="text-xs font-bold text-[#1F1218] dark:text-white">Lock GPS</p>
                  <p className="text-[10px] text-[#DB2777] dark:text-[#F9A8D4]">Set return time</p>
                </div>
              </button>

              <button
                type="button"
                onClick={openFakeCall}
                className="flex items-center gap-2.5 rounded-2xl bg-white dark:bg-[#16161D] border border-[#DB2777]/15 dark:border-white/10 p-3.5 text-left hover:border-[#DB2777]/45 dark:hover:border-[#F472B6]/40 active:scale-[0.98] transition-all cursor-pointer shadow-sm dark:shadow-none"
              >
                <span className="text-lg">📞</span>
                <div>
                  <p className="text-xs font-bold text-[#1F1218] dark:text-white">Fake Call</p>
                  <p className="text-[10px] text-[#6B4C5B] dark:text-white/55">Bhaiya audio decoy</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('circle')}
                className="flex items-center gap-2.5 rounded-2xl bg-white dark:bg-[#16161D] border border-[#DB2777]/15 dark:border-white/10 p-3.5 text-left hover:border-[#DB2777]/45 dark:hover:border-[#F472B6]/40 active:scale-[0.98] transition-all cursor-pointer shadow-sm dark:shadow-none"
              >
                <span className="text-lg">👥</span>
                <div>
                  <p className="text-xs font-bold text-[#1F1218] dark:text-white">My Circle</p>
                  <p className="text-[10px] text-[#6B4C5B] dark:text-white/55">Who sees what</p>
                </div>
              </button>
            </div>

            {/* Recent Safe Snaps Story-Style Strip */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#1F1218] dark:text-white">Recent Safe Snaps</h3>
                <span className="text-[11px] font-medium text-[#DB2777] dark:text-[#F9A8D4]">
                  {snaps.length} shared
                </span>
              </div>

              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                {snaps.map((snap) => (
                  <button
                    key={snap.id}
                    type="button"
                    onClick={() => setViewedSnap(snap)}
                    className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group"
                  >
                    <div className="rounded-full bg-gradient-to-tr from-[#DB2777] via-[#EC4899] to-[#F9A8D4] p-[2.5px] group-active:scale-95 transition-transform">
                      <div className="h-16 w-16 overflow-hidden rounded-full border-2 border-[#FFF9FB] dark:border-[#0B0B0F] bg-[#FCE7F3] dark:bg-[#16161D]">
                        <img
                          src={snap.imageUrl}
                          alt={snap.sticker}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </div>
                    <span className="max-w-[74px] truncate text-[10px] font-medium text-[#4A2B3A] dark:text-white/80">
                      {snap.sticker}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'map' && <MapView />}
        {activeTab === 'circle' && <PrivacyCircle />}
      </div>

      {/* Bottom Tab Bar (Home, Center Pink Snap Camera Button, Map, Circle) */}
      <nav className="relative z-20 flex h-[68px] items-center justify-around border-t border-[#DB2777]/12 dark:border-white/8 bg-white/95 dark:bg-[#121218]/95 px-2 backdrop-blur-md shrink-0">
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className={`flex min-w-[56px] flex-col items-center justify-center gap-0.5 py-1 cursor-pointer transition-colors ${
            activeTab === 'home'
              ? 'text-[#DB2777] dark:text-[#F9A8D4]'
              : 'text-[#6B4C5B]/75 hover:text-[#1F1218] dark:text-white/50 dark:hover:text-white/80'
          }`}
        >
          <Home className="h-5 w-5" />
          <span className="text-[10px] font-semibold">Home</span>
        </button>

        {/* Center Big Dark-Pink & Light-Pink Camera Button */}
        <button
          type="button"
          disabled={lowPowerMode}
          onClick={() => setSnapCameraOpen(true)}
          aria-label="Open Safe Snap Camera"
          className="-mt-6 flex h-16 w-16 items-center justify-center rounded-full border-4 border-[#FFF9FB] dark:border-[#0B0B0F] bg-gradient-to-br from-[#DB2777] via-[#EC4899] to-[#F9A8D4] text-white shadow-[0_6px_24px_rgba(236,72,153,0.45)] active:scale-90 transition-transform cursor-pointer disabled:opacity-40"
        >
          <Camera className="h-7 w-7" />
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('map')}
          className={`flex min-w-[56px] flex-col items-center justify-center gap-0.5 py-1 cursor-pointer transition-colors ${
            activeTab === 'map'
              ? 'text-[#DB2777] dark:text-[#F9A8D4]'
              : 'text-[#6B4C5B]/75 hover:text-[#1F1218] dark:text-white/50 dark:hover:text-white/80'
          }`}
        >
          <MapPin className="h-5 w-5" />
          <span className="text-[10px] font-semibold">Map</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('circle')}
          className={`flex min-w-[56px] flex-col items-center justify-center gap-0.5 py-1 cursor-pointer transition-colors ${
            activeTab === 'circle'
              ? 'text-[#DB2777] dark:text-[#F9A8D4]'
              : 'text-[#6B4C5B]/75 hover:text-[#1F1218] dark:text-white/50 dark:hover:text-white/80'
          }`}
        >
          <Users className="h-5 w-5" />
          <span className="text-[10px] font-semibold">Circle</span>
        </button>
      </nav>

      {/* Story Snap Lightbox Modal */}
      <AnimatePresence>
        {viewedSnap && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setViewedSnap(null)}
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.94 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[360px] overflow-hidden rounded-3xl bg-white dark:bg-[#16161D] border border-[#DB2777]/20 dark:border-white/15"
            >
              <img
                src={viewedSnap.imageUrl}
                alt={viewedSnap.sticker}
                referrerPolicy="no-referrer"
                className="h-[360px] w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setViewedSnap(null)}
                className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="p-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#FCE7F3] dark:bg-[#EC4899]/20 border border-[#F472B6]/40 px-2.5 py-1 text-xs font-semibold text-[#9D174D] dark:text-[#FBCFE8]">
                    {viewedSnap.sticker}
                  </span>
                  <span className="font-mono-tabular text-xs font-semibold text-[#1F1218] dark:text-white">
                    {viewedSnap.plate}
                  </span>
                </div>
                <p className="font-mono-tabular text-[11px] text-[#6B4C5B] dark:text-white/60">
                  📍 {viewedSnap.coords} · 🕒 {viewedSnap.timestamp}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
