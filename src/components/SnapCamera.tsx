import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Zap, RefreshCw, MapPin, Clock, Car, Send, RotateCcw } from 'lucide-react';
import {
  useSafeSnap,
  SnapSticker,
  getInterpolatedPosition,
  formatSimTime,
} from '@/src/store/SafeSnapContext';
import { playShutterSound } from '@/src/lib/utils';
import { Button } from './ui/button';

const SAMPLE_SCENES = [
  {
    label: 'Auto Ride POV',
    url: '/src/assets/images/auto_rickshaw_evening_1796222556417.jpg',
    defaultSticker: 'In Auto 🛺' as SnapSticker,
  },
  {
    label: 'Auto Number Plate',
    url: '/src/assets/images/market_auto_plate_1796222557678.jpg',
    defaultSticker: 'In Auto 🛺' as SnapSticker,
  },
  {
    label: 'Walking Home',
    url: '/src/assets/images/walking_home_evening_1796222557506.jpg',
    defaultSticker: 'Walking Home 🚶‍♀️' as SnapSticker,
  },
];

const STICKERS: SnapSticker[] = ['In Auto 🛺', 'Walking Home 🚶‍♀️', 'Reached Safely ✅'];

export function SnapCamera() {
  const {
    snapCameraOpen,
    setSnapCameraOpen,
    tripProgress,
    simMinutes,
    vehiclePlate,
    contacts,
    sendSafeSnap,
  } = useSafeSnap();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraReady, setCameraReady] = useState<boolean>(false);
  const [usingFallback, setUsingFallback] = useState<boolean>(false);
  const [fallbackIdx, setFallbackIdx] = useState<number>(0);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [flashOn, setFlashOn] = useState<boolean>(false);
  const [flashPulse, setFlashPulse] = useState<boolean>(false);

  const [capturedUrl, setCapturedUrl] = useState<string | null>(null);
  const [selectedSticker, setSelectedSticker] = useState<SnapSticker>('In Auto 🛺');
  const [plateInput, setPlateInput] = useState<string>(vehiclePlate);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraReady(false);
  };

  useEffect(() => {
    if (!snapCameraOpen) {
      stopCamera();
      setCapturedUrl(null);
      return;
    }

    setPlateInput(vehiclePlate);
    let cancelled = false;

    async function initCam() {
      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        setUsingFallback(true);
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setCameraReady(true);
        setUsingFallback(false);
      } catch {
        if (!cancelled) {
          setUsingFallback(true);
          setCameraReady(false);
        }
      }
    }

    initCam();

    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [snapCameraOpen, facingMode, vehiclePlate]);

  const handleCapture = () => {
    playShutterSound();
    if (flashOn) {
      setFlashPulse(true);
      setTimeout(() => setFlashPulse(false), 180);
    }

    if (cameraReady && videoRef.current && videoRef.current.videoWidth > 0) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        setCapturedUrl(canvas.toDataURL('image/jpeg', 0.85));
        return;
      }
    }

    // Fallback photo capture
    const scene = SAMPLE_SCENES[fallbackIdx];
    setSelectedSticker(scene.defaultSticker);
    setCapturedUrl(scene.url);
  };

  const handleFlipOrCycle = () => {
    if (usingFallback) {
      setFallbackIdx((prev) => (prev + 1) % SAMPLE_SCENES.length);
    } else {
      setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
    }
  };

  const permittedSnapContacts = contacts.filter((c) => c.permissions.safeSnaps);
  const pos = getInterpolatedPosition(tripProgress);
  const timeStr = formatSimTime(simMinutes);

  return (
    <AnimatePresence>
      {snapCameraOpen && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 z-40 flex flex-col overflow-hidden bg-[#0B0B0F]"
        >
            {/* White screen flash pulse */}
            {flashPulse && (
              <div className="pointer-events-none absolute inset-0 z-50 bg-white/80" />
            )}

            {!capturedUrl ? (
              /* VIEWFINDER MODE */
              <>
                <div className="relative flex-1 overflow-hidden bg-black">
                  {!usingFallback ? (
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      autoPlay
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <img
                      src={SAMPLE_SCENES[fallbackIdx].url}
                      alt={SAMPLE_SCENES[fallbackIdx].label}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  )}

                  {/* Top Viewfinder Controls */}
                  <div className="absolute top-0 left-0 right-0 flex items-center justify-between bg-gradient-to-b from-black/75 to-transparent px-4 pt-4 pb-8">
                    <button
                      onClick={() => setSnapCameraOpen(false)}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md border border-white/15 cursor-pointer"
                      aria-label="Close camera"
                    >
                      <X className="h-5 w-5" />
                    </button>

                    {usingFallback && (
                      <span className="rounded-full bg-black/60 px-3 py-1 text-[11px] font-medium text-[#FBCFE8] backdrop-blur-md border border-[#F472B6]/30">
                        Using sample preview · {SAMPLE_SCENES[fallbackIdx].label}
                      </span>
                    )}

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setFlashOn((f) => !f)}
                        className={`flex h-10 w-10 items-center justify-center rounded-full backdrop-blur-md border cursor-pointer transition-colors ${
                          flashOn
                            ? 'bg-[#EC4899] text-white border-[#F9A8D4]'
                            : 'bg-black/50 text-white/80 border-white/15'
                        }`}
                        aria-label="Toggle flash"
                      >
                        <Zap className="h-4 w-4" />
                      </button>
                      <button
                        onClick={handleFlipOrCycle}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white/80 backdrop-blur-md border border-white/15 cursor-pointer"
                        aria-label="Flip camera or switch sample scene"
                        title={usingFallback ? 'Switch sample scene' : 'Flip camera'}
                      >
                        <RefreshCw className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Subtle Corner-Bracket Plate-Scan Frame Overlay */}
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-10">
                    <div className="relative h-44 w-full max-w-[270px]">
                      <div className="absolute top-0 left-0 h-7 w-7 rounded-tl-xl border-t-3 border-l-3 border-[#F9A8D4]" />
                      <div className="absolute top-0 right-0 h-7 w-7 rounded-tr-xl border-t-3 border-r-3 border-[#F9A8D4]" />
                      <div className="absolute bottom-0 left-0 h-7 w-7 rounded-bl-xl border-b-3 border-l-3 border-[#F9A8D4]" />
                      <div className="absolute bottom-0 right-0 h-7 w-7 rounded-br-xl border-b-3 border-r-3 border-[#F9A8D4]" />
                      <div className="absolute -bottom-8 left-0 right-0 text-center">
                        <span className="rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-[#FBCFE8] backdrop-blur-md">
                          Aim at number plate
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Shutter Dock */}
                <div className="flex flex-col items-center justify-center gap-2 bg-[#0B0B0F] px-6 py-5 border-t border-white/10">
                  <button
                    type="button"
                    onClick={handleCapture}
                    aria-label="Capture Safe Snap"
                    className="group relative flex h-20 w-20 items-center justify-center rounded-full border-4 border-[#F9A8D4] bg-gradient-to-br from-[#DB2777] to-[#EC4899] p-1 shadow-[0_0_28px_rgba(236,72,153,0.55)] active:scale-90 transition-transform cursor-pointer"
                  >
                    <span className="h-full w-full rounded-full border-2 border-white/70 bg-white/10 group-hover:bg-white/20 transition-colors" />
                  </button>
                  <p className="text-[11px] text-white/55">
                    1-Tap Safe Snap · Auto-stamps GPS &amp; plate
                  </p>
                </div>
              </>
            ) : (
              /* PREVIEW & SEND MODE */
              <div className="flex h-full flex-col bg-[#0B0B0F]">
                <div className="relative flex-1 overflow-hidden">
                  <img
                    src={capturedUrl}
                    alt="Safe Snap Preview"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/60" />

                  {/* Top Retake Bar */}
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                    <button
                      onClick={() => setCapturedUrl(null)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md border border-white/15 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Retake</span>
                    </button>

                    <span className="rounded-full bg-[#EC4899]/90 px-3.5 py-1.5 text-xs font-bold text-white shadow-lg">
                      {selectedSticker}
                    </span>
                  </div>

                  {/* Auto-stamped Info Chip Overlay */}
                  <div className="absolute bottom-4 left-4 right-4 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-xl bg-black/70 px-2.5 py-1.5 font-mono-tabular text-[11px] text-[#FBCFE8] backdrop-blur-md border border-white/10">
                        <MapPin className="h-3 w-3 text-[#F472B6]" />
                        {pos.coordsLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-xl bg-black/70 px-2.5 py-1.5 font-mono-tabular text-[11px] text-white/90 backdrop-blur-md border border-white/10">
                        <Clock className="h-3 w-3 text-[#F472B6]" />
                        {timeStr}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Sticker Picker, Plate Edit & Send */}
                <div className="space-y-4 bg-white dark:bg-[#16161D] p-4 border-t border-[#DB2777]/15 dark:border-white/10">
                  {/* 1-tap Sticker Chips */}
                  <div>
                    <p className="mb-2 text-[11px] font-medium text-[#6B4C5B] dark:text-white/55">
                      Add 1-tap status sticker
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {STICKERS.map((sticker) => {
                        const active = selectedSticker === sticker;
                        return (
                          <button
                            key={sticker}
                            type="button"
                            onClick={() => setSelectedSticker(sticker)}
                            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-all cursor-pointer ${
                              active
                                ? 'bg-gradient-to-r from-[#DB2777] to-[#EC4899] border-[#F9A8D4]/50 text-white shadow-[0_4px_12px_rgba(236,72,153,0.35)]'
                                : 'bg-[#FFF5F8] dark:bg-[#1F1F29] border-[#DB2777]/15 dark:border-white/10 text-[#1F1218] dark:text-white/75 hover:border-[#F472B6]/50'
                            }`}
                          >
                            {sticker}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Editable Plate Number */}
                  <div className="flex items-center gap-2 rounded-2xl bg-[#FFF5F8] dark:bg-[#1F1F29] border border-[#DB2777]/15 dark:border-white/10 px-3.5 py-2">
                    <Car className="h-4 w-4 text-[#DB2777] dark:text-[#F472B6] shrink-0" />
                    <span className="text-xs text-[#6B4C5B] dark:text-white/55 shrink-0">Plate</span>
                    <input
                      type="text"
                      value={plateInput}
                      onChange={(e) => setPlateInput(e.target.value.toUpperCase())}
                      placeholder="PB 10 XX 1234"
                      className="w-full bg-transparent font-mono-tabular text-sm font-semibold text-[#9D174D] dark:text-[#FBCFE8] focus:outline-none"
                    />
                  </div>

                  {/* Send to my circle CTA with permitted avatars */}
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={() => sendSafeSnap(capturedUrl, selectedSticker, plateInput)}
                    className="w-full justify-between px-4"
                  >
                    <span className="flex items-center gap-2">
                      <Send className="h-4 w-4" />
                      <span>Send to my circle</span>
                    </span>
                    <span className="flex items-center -space-x-1.5">
                      {permittedSnapContacts.map((c) => (
                        <span
                          key={c.id}
                          title={c.name}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-white dark:bg-[#16161D] border border-[#F9A8D4]/80 text-sm"
                        >
                          {c.avatar}
                        </span>
                      ))}
                    </span>
                  </Button>
                </div>
              </div>
            )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
