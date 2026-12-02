import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Phone, PhoneOff, Volume2, VolumeX, Mic, MicOff, ShieldCheck } from 'lucide-react';
import { useSafeSnap } from '@/src/store/SafeSnapContext';
import { startRingtoneLoop } from '@/src/lib/utils';

const VOICE_PROMPTS = [
  "Hey, I see your Safe Snap and live location on the map. You're 4 minutes away.",
  "Main gate pe hi hoon, I'll meet you at the corner. Stay on the line.",
  'Almost there, don’t hang up. Is the driver still on the same road?',
];

const QUICK_REPLIES = [
  'Yes, almost there',
  'Stay on the line',
  'Haan Bhaiya, 2 min',
  'Not sure…',
];

interface CaptionLine {
  id: string;
  speaker: 'Bhaiya' | 'You';
  text: string;
}

export function FakeCall() {
  const {
    fakeCallState,
    acceptFakeCall,
    closeFakeCall,
    triggerDeadMansSwitchAlert,
  } = useSafeSnap();

  const [callSeconds, setCallSeconds] = useState<number>(0);
  const [speakerOn, setSpeakerOn] = useState<boolean>(true);
  const [muted, setMuted] = useState<boolean>(false);
  const [countdown, setCountdown] = useState<number>(15);
  const [captions, setCaptions] = useState<CaptionLine[]>([]);
  const [deadmanTriggered, setDeadmanTriggered] = useState<boolean>(false);

  const speakerOnRef = useRef(speakerOn);
  speakerOnRef.current = speakerOn;
  const deadmanFiredRef = useRef<boolean>(false);

  // Incoming ringtone effect
  useEffect(() => {
    if (fakeCallState !== 'incoming') return;
    const stopRing = startRingtoneLoop();
    return () => {
      stopRing();
    };
  }, [fakeCallState]);

  // Active call setup: timer, dead-man's countdown, and sequential Web Speech prompts
  useEffect(() => {
    if (fakeCallState !== 'active') {
      setCallSeconds(0);
      setCountdown(15);
      setCaptions([]);
      setDeadmanTriggered(false);
      deadmanFiredRef.current = false;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return;
    }

    const speakLine = (text: string) => {
      setCaptions((prev) => [
        ...prev,
        { id: `cap-${Date.now()}-${Math.random()}`, speaker: 'Bhaiya', text },
      ]);
      if (
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        speakerOnRef.current
      ) {
        try {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(text);
          const voices = window.speechSynthesis.getVoices();
          const enIn =
            voices.find((v) => v.lang.toLowerCase().includes('en-in')) ||
            voices.find((v) => v.lang.toLowerCase().startsWith('en'));
          if (enIn) utter.voice = enIn;
          utter.rate = 0.96;
          utter.pitch = 0.95;
          window.speechSynthesis.speak(utter);
        } catch {
          // Caption fallback is already visible
        }
      }
    };

    // Prompt 1 immediately, then ~7s apart
    speakLine(VOICE_PROMPTS[0]);
    const t2 = setTimeout(() => speakLine(VOICE_PROMPTS[1]), 6800);
    const t3 = setTimeout(() => speakLine(VOICE_PROMPTS[2]), 13600);

    const secTimer = setInterval(() => {
      setCallSeconds((s) => s + 1);
      setCountdown((c) => {
        if (c <= 1) {
          if (!deadmanFiredRef.current) {
            deadmanFiredRef.current = true;
            setDeadmanTriggered(true);
            setTimeout(() => triggerDeadMansSwitchAlert(), 0);
          }
          return 0;
        }
        return c - 1;
      });
    }, 1000);

    return () => {
      clearTimeout(t2);
      clearTimeout(t3);
      clearInterval(secTimer);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [fakeCallState, triggerDeadMansSwitchAlert]);

  const resetDeadMansSwitch = () => {
    setCountdown(15);
    setDeadmanTriggered(false);
    deadmanFiredRef.current = false;
  };

  const handleQuickReply = (reply: string) => {
    resetDeadMansSwitch();
    setCaptions((prev) => [
      ...prev,
      { id: `you-${Date.now()}`, speaker: 'You', text: reply },
    ]);
  };

  const mins = Math.floor(callSeconds / 60)
    .toString()
    .padStart(2, '0');
  const secs = (callSeconds % 60).toString().padStart(2, '0');
  const ringRadius = 38;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - countdown / 15);

  return (
    <AnimatePresence>
      {fakeCallState !== 'closed' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-40 flex flex-col justify-between overflow-hidden bg-gradient-to-b from-[#FFF0F6] via-[#FFF8FA] to-[#FCE7F3] dark:from-[#16161D] dark:via-[#0E0E14] dark:to-[#0B0B0F] px-6 py-6 text-[#1F1218] dark:text-white"
        >
            {fakeCallState === 'incoming' ? (
              /* STEP 1: INCOMING CALL SCREEN */
              <>
                <div className="pt-8 text-center">
                  <span className="rounded-full bg-[#FCE7F3] dark:bg-[#EC4899]/15 border border-[#F472B6]/40 dark:border-[#F472B6]/30 px-3 py-1 text-[11px] font-medium text-[#9D174D] dark:text-[#FBCFE8]">
                    Fake Call Shield · Audio Decoy
                  </span>

                  <div className="relative mx-auto mt-10 flex h-28 w-28 items-center justify-center">
                    <span className="absolute inset-0 rounded-full bg-[#EC4899]/25 dark:bg-[#EC4899]/30 animate-ping" />
                    <span className="relative flex h-24 w-24 items-center justify-center rounded-full bg-white dark:bg-[#1F1F29] border-2 border-[#EC4899]/60 dark:border-[#F9A8D4]/50 text-5xl shadow-[0_0_30px_rgba(236,72,153,0.3)]">
                      👦
                    </span>
                  </div>

                  <h2 className="mt-6 text-2xl font-bold">Bhaiya ❤️</h2>
                  <p className="mt-1 text-sm text-[#6B4C5B] dark:text-white/65">
                    Mobile · Incoming call…
                  </p>
                </div>

                <div className="flex items-center justify-around pb-8">
                  <div className="flex flex-col items-center gap-2">
                    <button
                      type="button"
                      onClick={closeFakeCall}
                      className="flex h-16 w-16 items-center justify-center rounded-full bg-[#EF4444] text-white shadow-[0_6px_24px_rgba(239,68,68,0.45)] active:scale-95 transition-transform cursor-pointer"
                      aria-label="Decline call"
                    >
                      <PhoneOff className="h-7 w-7" />
                    </button>
                    <span className="text-xs text-[#6B4C5B] dark:text-white/70">Decline</span>
                  </div>

                  <div className="flex flex-col items-center gap-2">
                    <button
                      type="button"
                      onClick={acceptFakeCall}
                      className="flex h-16 w-16 items-center justify-center rounded-full bg-[#22C55E] text-[#052E16] shadow-[0_6px_24px_rgba(34,197,94,0.45)] active:scale-95 transition-transform cursor-pointer animate-bounce"
                      aria-label="Accept call"
                    >
                      <Phone className="h-7 w-7" />
                    </button>
                    <span className="text-xs font-semibold text-[#15803D] dark:text-[#86EFAC]">
                      Accept
                    </span>
                  </div>
                </div>
              </>
            ) : (
              /* STEP 2: ACTIVE CALL + DEAD-MAN'S SWITCH */
              <>
                {/* Top Caller Header */}
                <div className="flex flex-col items-center text-center pt-1">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white dark:bg-[#1F1F29] border border-[#F472B6]/40 text-2xl">
                      👦
                    </div>
                    <div className="text-left">
                      <h2 className="text-lg font-bold">Bhaiya ❤️</h2>
                      <p className="font-mono-tabular text-xs font-semibold text-[#15803D] dark:text-[#86EFAC]">
                        Connected · {mins}:{secs}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Live Voice Captions Log */}
                <div className="my-3 flex-1 overflow-y-auto no-scrollbar rounded-3xl bg-white/90 dark:bg-[#16161D]/90 border border-[#DB2777]/12 dark:border-white/8 p-3.5 space-y-2.5">
                  <p className="text-[10px] font-medium uppercase tracking-wider text-[#6B4C5B] dark:text-white/40">
                    Live Voice &amp; Silent Reply Log
                  </p>
                  {captions.map((c) => (
                    <div
                      key={c.id}
                      className={`flex flex-col ${
                        c.speaker === 'You' ? 'items-end' : 'items-start'
                      }`}
                    >
                      <span className="mb-0.5 text-[10px] text-[#6B4C5B] dark:text-white/45">
                        {c.speaker}
                      </span>
                      <div
                        className={`max-w-[85%] rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                          c.speaker === 'You'
                            ? 'bg-gradient-to-r from-[#DB2777] to-[#EC4899] text-white'
                            : 'bg-[#FFF5F8] dark:bg-[#1F1F29] text-[#1F1218] dark:text-white/90 border border-[#DB2777]/12 dark:border-white/8'
                        }`}
                      >
                        {c.text}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Silent Quick-Tap Response Chips */}
                <div className="space-y-2">
                  <p className="text-[11px] text-[#6B4C5B] dark:text-white/55 text-center">
                    Silent quick-tap replies (no speaking needed)
                  </p>
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {QUICK_REPLIES.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => handleQuickReply(chip)}
                        className="rounded-full bg-white dark:bg-[#1F1F29] border border-[#F472B6]/45 dark:border-[#F472B6]/30 px-3 py-1.5 text-xs font-medium text-[#9D174D] dark:text-[#FBCFE8] hover:bg-[#FCE7F3] dark:hover:bg-[#EC4899]/25 active:scale-95 transition-all cursor-pointer"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Dead-Man's Switch Countdown Ring */}
                <div className="my-3 flex flex-col items-center">
                  <button
                    type="button"
                    onClick={resetDeadMansSwitch}
                    className="group relative flex items-center gap-3 rounded-3xl bg-white dark:bg-[#16161D] border border-[#DB2777]/15 dark:border-white/10 px-4 py-2.5 hover:border-[#F472B6]/60 active:scale-[0.98] transition-all cursor-pointer shadow-sm dark:shadow-none"
                  >
                    <div className="relative flex h-20 w-20 items-center justify-center shrink-0">
                      <svg className="h-20 w-20 -rotate-90" viewBox="0 0 90 90">
                        <circle
                          cx="45"
                          cy="45"
                          r={ringRadius}
                          fill="none"
                          stroke="rgba(219,39,119,0.15)"
                          strokeWidth="6"
                        />
                        <circle
                          cx="45"
                          cy="45"
                          r={ringRadius}
                          fill="none"
                          stroke={countdown <= 5 ? '#EF4444' : '#EC4899'}
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeDasharray={ringCircumference}
                          strokeDashoffset={ringOffset}
                          className="transition-all duration-500"
                        />
                      </svg>
                      <span
                        className={`absolute font-mono-tabular text-lg font-bold ${
                          countdown <= 5
                            ? 'text-[#DC2626] dark:text-[#FCA5A5]'
                            : 'text-[#1F1218] dark:text-white'
                        }`}
                      >
                        {countdown}s
                      </span>
                    </div>

                    <div className="text-left">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#DB2777] dark:text-[#F9A8D4]">
                        <ShieldCheck className="h-4 w-4" />
                        <span>Tap to confirm I&apos;m OK</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#6B4C5B] dark:text-white/55">
                        {deadmanTriggered
                          ? '⚠️ Alert sent to your circle! Tap to reset.'
                          : 'Auto-alerts Mom & Bhaiya if timer hits 0'}
                      </p>
                    </div>
                  </button>
                </div>

                {/* Call Action Controls: Speaker, Mute, End */}
                <div className="flex items-center justify-around pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !speakerOn;
                      setSpeakerOn(next);
                      if (!next && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                        window.speechSynthesis.cancel();
                      }
                    }}
                    className={`flex h-12 w-12 flex-col items-center justify-center rounded-full border cursor-pointer ${
                      speakerOn
                        ? 'bg-[#FCE7F3] dark:bg-[#EC4899]/20 border-[#F472B6]/50 text-[#DB2777] dark:text-[#FBCFE8]'
                        : 'bg-white dark:bg-[#1F1F29] border-[#DB2777]/15 dark:border-white/10 text-[#6B4C5B] dark:text-white/60'
                    }`}
                    aria-label="Toggle speaker"
                  >
                    {speakerOn ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
                  </button>

                  <button
                    type="button"
                    onClick={closeFakeCall}
                    className="flex h-14 w-14 items-center justify-center rounded-full bg-[#EF4444] text-white shadow-[0_6px_20px_rgba(239,68,68,0.45)] active:scale-95 transition-transform cursor-pointer"
                    aria-label="End call"
                  >
                    <PhoneOff className="h-6 w-6" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    className={`flex h-12 w-12 flex-col items-center justify-center rounded-full border cursor-pointer ${
                      muted
                        ? 'bg-[#DB2777] text-white border-[#DB2777] dark:bg-white dark:text-[#0B0B0F] dark:border-white'
                        : 'bg-white dark:bg-[#1F1F29] border-[#DB2777]/15 dark:border-white/10 text-[#1F1218] dark:text-white/80'
                    }`}
                    aria-label="Toggle mute"
                  >
                    {muted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                  </button>
                </div>
              </>
            )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
