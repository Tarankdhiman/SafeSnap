import React from 'react';
import {
  Phone,
  ShieldAlert,
  Share2,
  BatteryCharging,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Car,
} from 'lucide-react';
import { useSafeSnap, formatSimTime } from '@/src/store/SafeSnapContext';
import { StylizedMap } from './StylizedMap';
import { BatteryAlert } from './BatteryAlert';
import { Button } from './ui/button';

export function MomPhone() {
  const {
    contacts,
    momViewingAs,
    setMomViewingAs,
    tripStatus,
    tripProgress,
    duressActive,
    gpsStreaming,
    gpsLocked,
    battery,
    lockUntilMinutes,
    vehiclePlate,
    snaps,
    alerts,
    triggerSmsActionToast,
  } = useSafeSnap();

  const viewer = contacts.find((c) => c.id === momViewingAs) || contacts[0];
  const perms = viewer.permissions;

  const lockUntilStr = formatSimTime(lockUntilMinutes);
  const etaMins = Math.max(1, Math.round((1 - tripProgress) * 22));

  // Filter snaps & alerts strictly by the selected contact's permissions
  const visibleSnaps = perms.safeSnaps ? snaps : [];
  const visibleAlerts = alerts.filter((a) => {
    if (a.requiresLiveGps && !perms.liveGps) return false;
    if (a.requiresLowBattery && !perms.lowBattery) return false;
    if (a.requiresArrivalStatus && !perms.arrivalStatus) return false;
    return true;
  });

  const showDuressBanner = duressActive && perms.liveGps;
  const mapVisible = perms.liveGps && (gpsStreaming || tripStatus !== 'idle');

  const headerChip = showDuressBanner
    ? {
        label: '⚠️ Silent alert',
        cls: 'bg-[#EF4444]/15 text-[#B91C1C] border-[#EF4444]/50 dark:bg-[#EF4444]/20 dark:text-[#FCA5A5] animate-pulse',
      }
    : tripStatus === 'overdue'
      ? {
          label: '⏰ Overdue',
          cls: 'bg-[#F59E0B]/15 text-[#B45309] border-[#F59E0B]/40 dark:bg-[#F59E0B]/20 dark:text-[#FCD34D]',
        }
      : tripStatus === 'reached'
        ? {
            label: 'Reached ✅',
            cls: 'bg-[#22C55E]/15 text-[#15803D] border-[#22C55E]/40 dark:bg-[#22C55E]/20 dark:text-[#86EFAC]',
          }
        : tripStatus === 'travelling' || gpsLocked
          ? {
              label: 'Travelling',
              cls: 'bg-[#FCE7F3] text-[#9D174D] border-[#F472B6]/50 dark:bg-[#EC4899]/20 dark:text-[#FBCFE8] dark:border-[#F472B6]/40',
            }
          : {
              label: 'Safe · Idle',
              cls: 'bg-[#FFF5F8] text-[#6B4C5B] border-[#DB2777]/15 dark:bg-white/10 dark:text-white/75 dark:border-white/15',
            };

  return (
    <div className="relative flex h-full flex-col bg-[#FFF9FB] dark:bg-[#0B0B0F] text-[#1F1218] dark:text-white overflow-hidden transition-colors duration-200">
      {/* Header + Contact Perspective Switcher */}
      <header className="border-b border-[#DB2777]/10 dark:border-white/8 bg-white/90 dark:bg-[#121218]/95 px-4 py-3 backdrop-blur-md shrink-0 z-20 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-base font-bold text-[#1F1218] dark:text-white">
              Ananya&apos;s Journey 💛
            </h1>
            <p className="text-[11px] text-[#6B4C5B] dark:text-white/50">
              Viewing as:{' '}
              <span className="font-semibold text-[#DB2777] dark:text-[#F9A8D4]">{viewer.name}</span>{' '}
              ({viewer.relation})
            </p>
          </div>
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${headerChip.cls}`}
          >
            {headerChip.label}
          </span>
        </div>

        {/* View-As Contact Selector */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <span className="text-[10px] text-[#6B4C5B] dark:text-white/45 shrink-0 mr-1">View as:</span>
          {contacts.map((c) => {
            const active = c.id === viewer.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setMomViewingAs(c.id)}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold border transition-all cursor-pointer shrink-0 ${
                  active
                    ? 'bg-gradient-to-r from-[#DB2777] to-[#EC4899] border-[#F9A8D4]/50 text-white'
                    : 'bg-[#FFF5F8] dark:bg-[#1F1F29] border-[#DB2777]/15 dark:border-white/8 text-[#4A2B3A] dark:text-white/65 hover:text-[#1F1218] dark:hover:text-white'
                }`}
              >
                <span>{c.avatar}</span>
                <span>{c.name === 'Simran' ? 'Best Friend' : c.name}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Two-way Family Battery Popup */}
      <BatteryAlert />

      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-3 pb-8 space-y-4">
        {/* SILENT DURESS ALERT BANNER */}
        {showDuressBanner && (
          <div className="rounded-3xl bg-[#FEF2F2] dark:bg-[#EF4444]/15 border-2 border-[#EF4444] p-4 space-y-3 shadow-[0_0_28px_rgba(239,68,68,0.22)] animate-pulse">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="h-5 w-5 text-[#DC2626] dark:text-[#EF4444] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-xs font-bold text-[#B91C1C] dark:text-[#FCA5A5]">
                  🚨 SILENT ALERT: Ananya entered her emergency PIN.
                </p>
                <p className="text-xs leading-relaxed text-[#450A0A] dark:text-white/90">
                  Her screen shows GPS off, but her live location is still streaming. Vehicle:{' '}
                  <strong className="font-mono-tabular">{vehiclePlate}</strong>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="primary"
                size="sm"
                onClick={() =>
                  triggerSmsActionToast('📞 Calling Ananya', 'Dialling +91 98765 00112…', 'danger')
                }
                className="bg-none bg-[#EF4444] hover:bg-[#DC2626] text-white shadow-none"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>Call Ananya</span>
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() =>
                  triggerSmsActionToast(
                    '🚓 Police 112 Dialled',
                    `Sharing live GPS + plate ${vehiclePlate} with Chandigarh PCR 112.`,
                    'danger'
                  )
                }
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>Call Police 112</span>
              </Button>
            </div>
          </div>
        )}

        {/* Green Reached Home State */}
        {tripStatus === 'reached' && perms.arrivalStatus && !showDuressBanner && (
          <div className="flex items-center gap-3 rounded-3xl bg-[#22C55E]/12 dark:bg-[#22C55E]/15 border border-[#22C55E]/35 p-3.5">
            <CheckCircle2 className="h-6 w-6 text-[#16A34A] dark:text-[#22C55E] shrink-0" />
            <div>
              <p className="text-sm font-bold text-[#15803D] dark:text-[#86EFAC]">
                Reached Home safely ✅
              </p>
              <p className="text-xs text-[#4A2B3A] dark:text-white/70">
                Ananya is home at Sector 35. Tracking ended smoothly.
              </p>
            </div>
          </div>
        )}

        {/* Live Map Card */}
        <div className="space-y-2">
          <StylizedMap
            progress={tripProgress}
            visible={perms.liveGps && (mapVisible || tripStatus === 'idle')}
            duressRed={showDuressBanner}
            reached={tripStatus === 'reached'}
            heightClass="h-52"
            hideNotice={!perms.liveGps ? `Live GPS is hidden for ${viewer.name}` : undefined}
          />

          {/* Arrival Countdown & Live Battery Bar */}
          <div className="flex items-center justify-between rounded-2xl bg-white dark:bg-[#16161D] border border-[#DB2777]/12 dark:border-white/8 px-3.5 py-2.5 text-xs shadow-sm dark:shadow-none">
            <div className="flex items-center gap-2 min-w-0">
              <Clock className="h-4 w-4 text-[#DB2777] dark:text-[#F472B6] shrink-0" />
              <span className="truncate font-medium text-[#1F1218] dark:text-white/90">
                {tripStatus === 'reached'
                  ? `Reached Home · Expected ${lockUntilStr}`
                  : gpsLocked || tripStatus === 'travelling'
                    ? `Arriving in ${etaMins} min · Expected ${lockUntilStr}`
                    : `Expected home by ${lockUntilStr}`}
              </span>
            </div>

            {perms.lowBattery ? (
              <span
                className={`inline-flex items-center gap-1 font-mono-tabular font-semibold shrink-0 ${
                  battery <= 15
                    ? 'text-[#DC2626] dark:text-[#FCA5A5]'
                    : 'text-[#DB2777] dark:text-[#F9A8D4]'
                }`}
              >
                <BatteryCharging className="h-3.5 w-3.5" />
                {battery}%
              </span>
            ) : (
              <span className="text-[10px] text-[#6B4C5B] dark:text-white/40 shrink-0">
                Battery hidden
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-3 gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              triggerSmsActionToast('📞 Calling Ananya', 'Connecting voice call to Ananya…', 'info')
            }
            className="text-[11px] px-2"
          >
            <Phone className="h-3.5 w-3.5 text-[#DB2777] dark:text-[#F472B6]" />
            <span>Call Ananya</span>
          </Button>

          <Button
            variant="danger"
            size="sm"
            onClick={() =>
              triggerSmsActionToast(
                '🚓 Police 112',
                `Emergency helpline ready. Plate: ${vehiclePlate}`,
                'danger'
              )
            }
            className="text-[11px] px-2"
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>Call 112</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              triggerSmsActionToast(
                '📩 Shared with Bhaiya',
                'Live route & auto plate sent to Bhaiya.',
                'safe'
              )
            }
            className="text-[11px] px-2"
          >
            <Share2 className="h-3.5 w-3.5 text-[#DB2777] dark:text-[#F472B6]" />
            <span>Share Bhaiya</span>
          </Button>
        </div>

        {/* Alerts Feed */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#1F1218] dark:text-white">Safety Alerts</h2>
            <span className="text-[11px] text-[#6B4C5B] dark:text-white/45">
              {visibleAlerts.length} items
            </span>
          </div>

          {visibleAlerts.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#16161D] border border-[#DB2777]/12 dark:border-white/8 p-4 text-center text-xs text-[#6B4C5B] dark:text-white/50">
              No permitted alerts for {viewer.name} right now.
            </div>
          ) : (
            <div className="space-y-2">
              {visibleAlerts.map((alert) => {
                const styleMap = {
                  danger:
                    'bg-[#FEF2F2] border-[#EF4444]/40 text-[#991B1B] dark:bg-[#EF4444]/15 dark:border-[#EF4444]/45 dark:text-[#FCA5A5]',
                  warning:
                    'bg-[#FFFBEB] border-[#F59E0B]/40 text-[#92400E] dark:bg-[#F59E0B]/15 dark:border-[#F59E0B]/40 dark:text-[#FCD34D]',
                  safe:
                    'bg-[#F0FDF4] border-[#22C55E]/35 text-[#166534] dark:bg-[#22C55E]/15 dark:border-[#22C55E]/35 dark:text-[#86EFAC]',
                  info:
                    'bg-white border-[#DB2777]/15 text-[#9D174D] dark:bg-[#16161D] dark:border-white/10 dark:text-[#F9A8D4]',
                };
                return (
                  <div
                    key={alert.id}
                    className={`rounded-2xl border p-3.5 space-y-1 ${styleMap[alert.severity]}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold flex items-center gap-1.5">
                        {alert.severity === 'danger' && <AlertTriangle className="h-3.5 w-3.5" />}
                        {alert.title}
                      </span>
                      <span className="font-mono-tabular text-[10px] opacity-75 shrink-0">
                        {alert.timestamp}
                      </span>
                    </div>
                    <p className="text-xs text-[#4A2B3A] dark:text-white/80 leading-relaxed">
                      {alert.message}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Safe Snaps Feed */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#1F1218] dark:text-white">Safe Snaps</h2>
            <span className="text-[11px] font-medium text-[#DB2777] dark:text-[#F9A8D4]">
              {perms.safeSnaps ? `${visibleSnaps.length} received` : 'Hidden'}
            </span>
          </div>

          {!perms.safeSnaps ? (
            <div className="rounded-2xl bg-white dark:bg-[#16161D] border border-[#DB2777]/12 dark:border-white/8 p-4 text-center text-xs text-[#6B4C5B] dark:text-white/50">
              Safe Snaps permission is turned off for {viewer.name}.
            </div>
          ) : (
            <div className="space-y-3">
              {visibleSnaps.map((snap) => (
                <div
                  key={snap.id}
                  className="overflow-hidden rounded-3xl bg-white dark:bg-[#16161D] border border-[#DB2777]/12 dark:border-white/8 shadow-sm dark:shadow-none"
                >
                  <div className="relative h-44 w-full">
                    <img
                      src={snap.imageUrl}
                      alt={snap.sticker}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute top-2.5 left-2.5">
                      <span className="rounded-full bg-gradient-to-r from-[#DB2777] to-[#EC4899] px-3 py-1 text-[11px] font-bold text-white shadow">
                        {snap.sticker}
                      </span>
                    </div>
                    <div className="absolute bottom-2.5 right-2.5">
                      <span className="rounded-xl bg-black/70 px-2.5 py-1 font-mono-tabular text-[11px] font-semibold text-[#FBCFE8] backdrop-blur-md">
                        <Car className="mr-1 inline h-3 w-3 text-[#F472B6]" />
                        {snap.plate}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2.5 text-[11px] text-[#6B4C5B] dark:text-white/65">
                    <span className="font-mono-tabular">📍 {snap.coords}</span>
                    <span className="font-mono-tabular">🕒 {snap.timestamp}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
