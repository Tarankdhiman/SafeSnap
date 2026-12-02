import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { useSafeSnap } from '@/src/store/SafeSnapContext';

export function SmsToastStack() {
  const { smsToasts, dismissSmsToast } = useSafeSnap();

  return (
    <div className="pointer-events-none fixed top-3 left-1/2 z-[70] flex w-full max-w-[400px] -translate-x-1/2 flex-col gap-2 px-3">
      <AnimatePresence>
        {smsToasts.map((toast) => {
          const borderCls =
            toast.tone === 'danger'
              ? 'border-[#EF4444]/60 bg-[#FEF2F2]/95 text-[#7F1D1D] dark:bg-[#1B1014]/95 dark:text-white'
              : toast.tone === 'warning'
                ? 'border-[#F59E0B]/55 bg-[#FFFBEB]/95 text-[#78350F] dark:bg-[#1B1710]/95 dark:text-white'
                : toast.tone === 'safe'
                  ? 'border-[#22C55E]/50 bg-[#F0FDF4]/95 text-[#14532D] dark:bg-[#101B14]/95 dark:text-white'
                  : 'border-[#F472B6]/50 bg-white/95 text-[#1F1218] dark:bg-[#18121B]/95 dark:text-white';

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.96 }}
              transition={{ type: 'spring', damping: 24, stiffness: 320 }}
              className={`pointer-events-auto flex items-start justify-between gap-2.5 rounded-2xl border px-3.5 py-2.5 shadow-2xl backdrop-blur-xl ${borderCls}`}
            >
              <div className="min-w-0">
                <p className="text-xs font-bold truncate">{toast.title}</p>
                <p className="mt-0.5 text-[11px] leading-snug opacity-85">{toast.body}</p>
              </div>
              <button
                type="button"
                onClick={() => dismissSmsToast(toast.id)}
                className="opacity-55 hover:opacity-100 cursor-pointer shrink-0 pt-0.5"
                aria-label="Dismiss SMS notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
