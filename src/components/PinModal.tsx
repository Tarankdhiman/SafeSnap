import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, X, Delete } from 'lucide-react';
import { useSafeSnap } from '@/src/store/SafeSnapContext';

export function PinModal() {
  const { pinModalOpen, setPinModalOpen, submitPin } = useSafeSnap();
  const [digits, setDigits] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [tries, setTries] = useState<number>(0);
  const [shaking, setShaking] = useState<boolean>(false);

  useEffect(() => {
    if (pinModalOpen) {
      setDigits('');
      setErrorMsg('');
      setTries(0);
      setShaking(false);
    }
  }, [pinModalOpen]);

  const handleDigit = (d: string) => {
    if (digits.length >= 4 || tries >= 3) return;
    const next = digits + d;
    setDigits(next);
    setErrorMsg('');

    if (next.length === 4) {
      setTimeout(() => {
        const res = submitPin(next);
        if (res === 'wrong') {
          setShaking(true);
          const nextTries = tries + 1;
          setTries(nextTries);
          setErrorMsg(
            nextTries >= 3
              ? 'Too many incorrect attempts (3/3). Try again later.'
              : `Incorrect PIN (${nextTries}/3 tries)`
          );
          setTimeout(() => {
            setShaking(false);
            setDigits('');
          }, 420);
        }
      }, 120);
    }
  };

  const handleBackspace = () => {
    if (digits.length > 0) {
      setDigits(digits.slice(0, -1));
      setErrorMsg('');
    }
  };

  return (
    <AnimatePresence>
      {pinModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-40 flex items-end sm:items-center justify-center bg-black/50 dark:bg-black/75 backdrop-blur-md p-4"
        >
          <motion.div
            initial={{ y: 40, scale: 0.96, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 40, scale: 0.96, opacity: 0 }}
            transition={{ type: 'spring', damping: 24, stiffness: 300 }}
            className="w-full max-w-[360px] rounded-[28px] bg-white dark:bg-[#16161D] border border-[#DB2777]/15 dark:border-white/10 p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FCE7F3] dark:bg-[#EC4899]/20 border border-[#F472B6]/40 dark:border-[#F472B6]/30">
                  <Lock className="h-4 w-4 text-[#DB2777] dark:text-[#F9A8D4]" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[#1F1218] dark:text-white">
                    Enter Safe PIN
                  </h3>
                  <p className="text-[11px] text-[#6B4C5B] dark:text-white/50">
                    Required to turn off live GPS
                  </p>
                </div>
              </div>
              <button
                onClick={() => setPinModalOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FCE7F3] dark:bg-white/5 text-[#9D174D] dark:text-white/70 hover:text-[#1F1218] dark:hover:text-white cursor-pointer"
                aria-label="Close PIN modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Masked PIN Dots */}
            <div className={`my-6 flex items-center justify-center gap-4 ${shaking ? 'animate-shake' : ''}`}>
              {[0, 1, 2, 3].map((i) => {
                const filled = i < digits.length;
                return (
                  <div
                    key={i}
                    className={`h-4 w-4 rounded-full border transition-all duration-150 ${
                      filled
                        ? 'scale-110 bg-[#EC4899] border-[#F9A8D4] shadow-[0_0_12px_rgba(236,72,153,0.6)]'
                        : 'bg-[#FCE7F3]/50 dark:bg-white/5 border-[#DB2777]/30 dark:border-white/25'
                    }`}
                  />
                );
              })}
            </div>

            {errorMsg ? (
              <p className="mb-4 text-center text-xs font-medium text-[#DC2626] dark:text-[#FCA5A5]">
                {errorMsg}
              </p>
            ) : (
              <p className="mb-4 text-center text-xs text-[#6B4C5B] dark:text-white/45">
                Enter your 4-digit PIN to unlock &amp; mark Reached Home
              </p>
            )}

            {/* Numeric Keypad */}
            <div className="grid grid-cols-3 gap-3">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                <button
                  key={num}
                  type="button"
                  disabled={tries >= 3}
                  onClick={() => handleDigit(num)}
                  className="flex h-14 items-center justify-center rounded-2xl bg-[#FFF5F8] dark:bg-[#1F1F29] border border-[#DB2777]/15 dark:border-white/8 text-lg font-semibold text-[#1F1218] dark:text-white hover:bg-[#FCE7F3] dark:hover:bg-[#2A2A38] active:scale-95 transition-all cursor-pointer disabled:opacity-40"
                >
                  {num}
                </button>
              ))}
              <div />
              <button
                type="button"
                disabled={tries >= 3}
                onClick={() => handleDigit('0')}
                className="flex h-14 items-center justify-center rounded-2xl bg-[#FFF5F8] dark:bg-[#1F1F29] border border-[#DB2777]/15 dark:border-white/8 text-lg font-semibold text-[#1F1218] dark:text-white hover:bg-[#FCE7F3] dark:hover:bg-[#2A2A38] active:scale-95 transition-all cursor-pointer disabled:opacity-40"
              >
                0
              </button>
              <button
                type="button"
                onClick={handleBackspace}
                aria-label="Backspace"
                className="flex h-14 items-center justify-center rounded-2xl bg-[#FCE7F3]/70 dark:bg-white/5 border border-[#DB2777]/15 dark:border-white/8 text-[#9D174D] dark:text-white/80 hover:bg-[#FCE7F3] dark:hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
              >
                <Delete className="h-5 w-5" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
