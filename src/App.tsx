import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sun, Moon } from 'lucide-react';
import { SafeSnapProvider, useSafeSnap } from '@/src/store/SafeSnapContext';
import { HerPhone } from '@/src/components/HerPhone';
import { MomPhone } from '@/src/components/MomPhone';
import { PreTripSheet } from '@/src/components/PreTripSheet';
import { SnapCamera } from '@/src/components/SnapCamera';
import { PinModal } from '@/src/components/PinModal';
import { FakeCall } from '@/src/components/FakeCall';
import { DemoBar } from '@/src/components/DemoBar';
import { SmsToastStack } from '@/src/components/SmsToastStack';

function SafeSnapShell() {
  const { viewMode, setViewMode, contacts, momViewingAs, theme, toggleTheme } = useSafeSnap();
  const momViewer = contacts.find((c) => c.id === momViewingAs) || contacts[0];

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center bg-[#FFF5F8] dark:bg-[#060609] sm:p-4 transition-colors duration-200">
      {/* Ambient Dark-Pink & Light-Pink Desktop Backdrop Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute top-1/2 left-1/2 h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F472B6]/20 dark:bg-[#DB2777]/12 blur-[130px]" />
        <div className="absolute top-1/4 left-1/3 h-[340px] w-[340px] rounded-full bg-[#FBCFE8]/35 dark:bg-[#F9A8D4]/8 blur-[110px]" />
      </div>

      {/* Simulated SMS Notification Toast Banners */}
      <SmsToastStack />

      {/* Centered Phone-Shaped Frame (max-w 420px) */}
      <div className="relative z-10 flex h-[100dvh] w-full max-w-[420px] flex-col overflow-hidden bg-[#FFF9FB] dark:bg-[#0B0B0F] sm:h-[844px] sm:max-h-[92vh] sm:rounded-[40px] sm:border sm:border-[#DB2777]/15 dark:sm:border-white/12 sm:shadow-[0_24px_80px_rgba(219,39,119,0.14)] dark:sm:shadow-[0_24px_80px_rgba(0,0,0,0.85)] transition-colors duration-200">
        {/* Global Control Layer 3a: Always-Visible Top View Toggle + Day/Night Switch */}
        <div className="relative z-50 flex flex-col gap-1.5 border-b border-[#DB2777]/12 dark:border-white/8 bg-white/90 dark:bg-[#121218]/95 px-3 py-2.5 backdrop-blur-md shrink-0">
          <div className="flex items-center gap-1.5">
            <div className="grid flex-1 grid-cols-2 gap-1 rounded-full bg-[#FCE7F3] dark:bg-[#1F1F29] p-1 border border-[#F472B6]/25 dark:border-white/8">
              <button
                type="button"
                onClick={() => setViewMode('her')}
                className={`rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition-all cursor-pointer truncate ${
                  viewMode === 'her'
                    ? 'bg-gradient-to-r from-[#DB2777] to-[#EC4899] text-white shadow-[0_2px_12px_rgba(236,72,153,0.4)]'
                    : 'text-[#831843]/75 hover:text-[#831843] dark:text-white/65 dark:hover:text-white'
                }`}
              >
                👩 My Phone
              </button>
              <button
                type="button"
                onClick={() => setViewMode('mom')}
                className={`rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition-all cursor-pointer truncate ${
                  viewMode === 'mom'
                    ? 'bg-gradient-to-r from-[#DB2777] to-[#EC4899] text-white shadow-[0_2px_12px_rgba(236,72,153,0.4)]'
                    : 'text-[#831843]/75 hover:text-[#831843] dark:text-white/65 dark:hover:text-white'
                }`}
              >
                👵 Mom&apos;s Phone View
              </button>
            </div>

            {/* Day / Night Mode Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to Day Mode' : 'Switch to Night Mode'}
              title={theme === 'dark' ? 'Switch to Day Mode' : 'Switch to Night Mode'}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FCE7F3] dark:bg-[#1F1F29] border border-[#F472B6]/30 dark:border-white/10 text-[#DB2777] dark:text-[#F9A8D4] hover:brightness-95 dark:hover:bg-[#2A2A38] active:scale-95 transition-all cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>

          {viewMode === 'mom' && (
            <div className="flex items-center justify-center">
              <span className="rounded-full bg-[#FCE7F3] dark:bg-[#F472B6]/15 border border-[#F472B6]/40 dark:border-[#F472B6]/30 px-2.5 py-0.5 text-[10px] font-semibold text-[#9D174D] dark:text-[#FBCFE8]">
                Viewing as: {momViewer.name}
              </span>
            </div>
          )}
        </div>

        {/* Phone Screen Viewport (Contains Active View + Modals so Top Toggle Always Works) */}
        <div className="relative flex-1 overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            {viewMode === 'her' ? (
              <motion.div
                key="her-view"
                initial={{ opacity: 0, x: -18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.18 }}
                className="h-full w-full"
              >
                <HerPhone />
              </motion.div>
            ) : (
              <motion.div
                key="mom-view"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 18 }}
                transition={{ duration: 0.18 }}
                className="h-full w-full"
              >
                <MomPhone />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Her View Interactive Overlays (Scoped Inside Screen Below Top Toggle, kept mounted mid-call) */}
          <div className={viewMode === 'her' ? 'contents' : 'hidden'}>
            <PreTripSheet />
            <SnapCamera />
            <PinModal />
            <FakeCall />
          </div>
        </div>
      </div>

      {/* Global Control Layer 3b: Collapsible Floating Presenter Demo Bar */}
      <DemoBar />
    </div>
  );
}

export default function App() {
  return (
    <SafeSnapProvider>
      <SafeSnapShell />
    </SafeSnapProvider>
  );
}
