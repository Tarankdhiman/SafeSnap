import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { playAlertCue } from '@/src/lib/utils';

export type ViewMode = 'her' | 'mom';
export type HerTab = 'home' | 'map' | 'circle';
export type TripStatus = 'idle' | 'travelling' | 'reached' | 'overdue';
export type FakeCallState = 'closed' | 'incoming' | 'active';
export type SnapSticker = 'In Auto 🛺' | 'Walking Home 🚶‍♀️' | 'Reached Safely ✅';

export interface ContactPermissions {
  liveGps: boolean;
  safeSnaps: boolean;
  lowBattery: boolean;
  arrivalStatus: boolean;
}

export interface Contact {
  id: string;
  name: string;
  relation: 'Mom' | 'Dad' | 'Bhaiya' | 'Didi' | 'Best Friend' | 'Other';
  avatar: string;
  phone: string;
  permissions: ContactPermissions;
}

export interface SafeSnapItem {
  id: string;
  imageUrl: string;
  sticker: SnapSticker;
  plate: string;
  coords: string;
  timestamp: string;
  senderName: string;
  visibleToIds?: string[]; // snapshot of permitted contacts at send time, plus live permission check
}

export interface AlertItem {
  id: string;
  type: 'battery_15' | 'battery_5' | 'overdue' | 'duress' | 'deadman' | 'reached' | 'plan';
  title: string;
  message: string;
  timestamp: string;
  severity: 'info' | 'warning' | 'danger' | 'safe';
  requiresLiveGps?: boolean;
  requiresLowBattery?: boolean;
  requiresArrivalStatus?: boolean;
}

export interface SmsToast {
  id: string;
  title: string;
  body: string;
  tone: 'info' | 'warning' | 'danger' | 'safe';
}

export interface RoutePoint {
  x: number;
  y: number;
  lat: number;
  lng: number;
  landmark: string;
}

export const CHANDIGARH_ROUTE: RoutePoint[] = [
  { x: 64, y: 52, lat: 30.7415, lng: 76.7681, landmark: 'Sector 17 Market' },
  { x: 142, y: 76, lat: 30.7368, lng: 76.7676, landmark: 'Sector 17–22 Chowk' },
  { x: 162, y: 132, lat: 30.7318, lng: 76.7669, landmark: 'Sector 22 Market Rd' },
  { x: 228, y: 158, lat: 30.7274, lng: 76.7661, landmark: 'Sector 34 Piccadilly' },
  { x: 256, y: 204, lat: 30.7235, lng: 76.7654, landmark: 'Sector 35 Crossing' },
  { x: 302, y: 232, lat: 30.721, lng: 76.765, landmark: 'Home, Sector 35' },
];

export function formatSimTime(totalMinutes: number): string {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const mins = normalized % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${mins.toString().padStart(2, '0')} ${period}`;
}

export function getInterpolatedPosition(progress: number) {
  const clamped = Math.max(0, Math.min(1, progress));
  const totalSegments = CHANDIGARH_ROUTE.length - 1;
  const scaled = clamped * totalSegments;
  const idx = Math.min(totalSegments - 1, Math.floor(scaled));
  const localT = scaled - idx;

  const p0 = CHANDIGARH_ROUTE[idx];
  const p1 = CHANDIGARH_ROUTE[idx + 1];

  const x = p0.x + (p1.x - p0.x) * localT;
  const y = p0.y + (p1.y - p0.y) * localT;
  const lat = p0.lat + (p1.lat - p0.lat) * localT;
  const lng = p0.lng + (p1.lng - p0.lng) * localT;
  const landmark = localT > 0.5 ? p1.landmark : p0.landmark;

  return {
    x,
    y,
    lat,
    lng,
    landmark,
    coordsLabel: `${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E`,
  };
}

const INITIAL_CONTACTS: Contact[] = [
  {
    id: 'mom',
    name: 'Mom',
    relation: 'Mom',
    avatar: '👩',
    phone: '+91 98765 43210',
    permissions: {
      liveGps: true,
      safeSnaps: true,
      lowBattery: true,
      arrivalStatus: true,
    },
  },
  {
    id: 'bhaiya',
    name: 'Bhaiya',
    relation: 'Bhaiya',
    avatar: '👦',
    phone: '+91 98765 43211',
    permissions: {
      liveGps: true,
      safeSnaps: true,
      lowBattery: true,
      arrivalStatus: true,
    },
  },
  {
    id: 'simran',
    name: 'Simran',
    relation: 'Best Friend',
    avatar: '👯',
    phone: '+91 98140 11223',
    permissions: {
      liveGps: false,
      safeSnaps: true,
      lowBattery: false,
      arrivalStatus: true,
    },
  },
];

const INITIAL_SNAPS: SafeSnapItem[] = [
  {
    id: 'snap-seed-1',
    imageUrl: '/src/assets/images/market_auto_plate_1796222557678.jpg',
    sticker: 'In Auto 🛺',
    plate: 'PB 10 XX 1234',
    coords: '30.7415° N, 76.7681° E',
    timestamp: 'Yesterday · 7:42 PM',
    senderName: 'Ananya',
  },
  {
    id: 'snap-seed-2',
    imageUrl: '/src/assets/images/walking_home_evening_1796222557506.jpg',
    sticker: 'Walking Home 🚶‍♀️',
    plate: 'PB 10 XX 1234',
    coords: '30.7235° N, 76.7654° E',
    timestamp: 'Yesterday · 7:56 PM',
    senderName: 'Ananya',
  },
];

const INITIAL_ALERTS: AlertItem[] = [
  {
    id: 'alert-seed-1',
    type: 'plan',
    title: 'Evening commute plan active',
    message: 'Ananya usually heads home from Sector 17 Market around 8:00 PM.',
    timestamp: '4:45 PM',
    severity: 'info',
    requiresArrivalStatus: true,
  },
];

interface SafeSnapContextValue {
  // Theme (Day / Night)
  theme: 'dark' | 'light';
  toggleTheme: () => void;

  // Navigation & View
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  momViewingAs: string;
  setMomViewingAs: (contactId: string) => void;
  activeTab: HerTab;
  setActiveTab: (tab: HerTab) => void;
  onboardingDone: boolean;
  dismissOnboarding: () => void;

  // Modals & Overlays
  preTripOpen: boolean;
  setPreTripOpen: (open: boolean) => void;
  snapCameraOpen: boolean;
  setSnapCameraOpen: (open: boolean) => void;
  pinModalOpen: boolean;
  setPinModalOpen: (open: boolean) => void;
  fakeCallState: FakeCallState;
  openFakeCall: () => void;
  acceptFakeCall: () => void;
  closeFakeCall: () => void;

  // Core Commute State
  simMinutes: number;
  returnTimeMinutes: number;
  lockUntilMinutes: number;
  gpsLocked: boolean;
  gpsVisibleOnHerScreen: boolean;
  gpsStreaming: boolean;
  duressActive: boolean;
  battery: number;
  lowPowerMode: boolean;
  tripStatus: TripStatus;
  tripProgress: number;
  tripSimRunning: boolean;
  vehiclePlate: string;
  setVehiclePlate: (plate: string) => void;
  remindSafeSnaps: boolean;
  setRemindSafeSnaps: (v: boolean) => void;

  // Circle & Feeds
  contacts: Contact[];
  snaps: SafeSnapItem[];
  alerts: AlertItem[];
  smsToasts: SmsToast[];
  dismissSmsToast: (id: string) => void;
  herToast: string | null;
  clearHerToast: () => void;
  nudgeBanner: string | null;
  dismissNudgeBanner: () => void;
  herBatteryPopup: 15 | 5 | null;
  dismissHerBatteryPopup: () => void;
  familyBatteryPopup: 15 | 5 | null;
  dismissFamilyBatteryPopup: () => void;

  // Actions
  confirmPreTrip: (returnMins: number, remind: boolean) => void;
  extendLock30Mins: () => void;
  submitPin: (pin: string) => 'real' | 'duress' | 'wrong';
  sendSafeSnap: (imageUrl: string, sticker: SnapSticker, plate: string) => void;
  updateContactPermission: (
    contactId: string,
    key: keyof ContactPermissions,
    value: boolean
  ) => void;
  addContact: (contact: Omit<Contact, 'id'>) => void;
  triggerDeadMansSwitchAlert: () => void;
  triggerSmsActionToast: (title: string, body: string, tone?: SmsToast['tone']) => void;

  // Demo Control Bar Actions
  fastForwardClock: (deltaMinutes: number) => void;
  toggleTripSimulation: () => void;
  setBatteryLevel: (level: number) => void;
  toggleTimeLockExpired: () => void;
  simulateOverdueArrival: () => void;
  resetDemo: () => void;
}

const SafeSnapContext = createContext<SafeSnapContextValue | null>(null);

export function SafeSnapProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', theme === 'dark');
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const [viewMode, setViewMode] = useState<ViewMode>('her');
  const [momViewingAs, setMomViewingAs] = useState<string>('mom');
  const [activeTab, setActiveTab] = useState<HerTab>('home');
  const [onboardingDone, setOnboardingDone] = useState<boolean>(false);

  const [preTripOpen, setPreTripOpen] = useState<boolean>(false);
  const [snapCameraOpen, setSnapCameraOpen] = useState<boolean>(false);
  const [pinModalOpen, setPinModalOpen] = useState<boolean>(false);
  const [fakeCallState, setFakeCallState] = useState<FakeCallState>('closed');

  const [simMinutes, setSimMinutes] = useState<number>(16 * 60 + 45); // 4:45 PM
  const [returnTimeMinutes, setReturnTimeMinutes] = useState<number>(20 * 60); // 8:00 PM
  const [lockUntilMinutes, setLockUntilMinutes] = useState<number>(20 * 60); // 8:00 PM
  const [gpsLocked, setGpsLocked] = useState<boolean>(false);
  const [gpsVisibleOnHerScreen, setGpsVisibleOnHerScreen] = useState<boolean>(true);
  const [gpsStreaming, setGpsStreaming] = useState<boolean>(false);
  const [duressActive, setDuressActive] = useState<boolean>(false);

  const [battery, setBattery] = useState<number>(78);
  const [lowPowerMode, setLowPowerMode] = useState<boolean>(false);
  const [tripStatus, setTripStatus] = useState<TripStatus>('idle');
  const [tripProgress, setTripProgress] = useState<number>(0.15);
  const [tripSimRunning, setTripSimRunning] = useState<boolean>(false);
  const [vehiclePlate, setVehiclePlate] = useState<string>('PB 10 XX 1234');
  const [remindSafeSnaps, setRemindSafeSnaps] = useState<boolean>(true);

  const [contacts, setContacts] = useState<Contact[]>(INITIAL_CONTACTS);
  const [snaps, setSnaps] = useState<SafeSnapItem[]>(INITIAL_SNAPS);
  const [alerts, setAlerts] = useState<AlertItem[]>(INITIAL_ALERTS);
  const [smsToasts, setSmsToasts] = useState<SmsToast[]>([]);
  const [herToast, setHerToast] = useState<string | null>(null);
  const [nudgeBanner, setNudgeBanner] = useState<string | null>(null);
  const [herBatteryPopup, setHerBatteryPopup] = useState<15 | 5 | null>(null);
  const [familyBatteryPopup, setFamilyBatteryPopup] = useState<15 | 5 | null>(null);

  // Refs for one-time triggers during a trip
  const preTripAutoFiredRef = useRef<boolean>(false);
  const nudge1FiredRef = useRef<boolean>(false);
  const nudge2FiredRef = useRef<boolean>(false);
  const battery15FiredRef = useRef<boolean>(false);
  const battery5FiredRef = useRef<boolean>(false);
  const overdueFiredRef = useRef<boolean>(false);
  const simTickCountRef = useRef<number>(0);

  const contactsRef = useRef(contacts);
  contactsRef.current = contacts;
  const simMinutesRef = useRef(simMinutes);
  simMinutesRef.current = simMinutes;
  const tripProgressRef = useRef(tripProgress);
  tripProgressRef.current = tripProgress;
  const vehiclePlateRef = useRef(vehiclePlate);
  vehiclePlateRef.current = vehiclePlate;
  const lockUntilRef = useRef(lockUntilMinutes);
  lockUntilRef.current = lockUntilMinutes;

  const showHerToast = useCallback((msg: string) => {
    setHerToast(msg);
  }, []);

  useEffect(() => {
    if (!herToast) return;
    const t = setTimeout(() => setHerToast(null), 4800);
    return () => clearTimeout(t);
  }, [herToast]);

  const dismissSmsToast = useCallback((id: string) => {
    setSmsToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushSmsToast = useCallback(
    (title: string, body: string, tone: SmsToast['tone'] = 'info') => {
      const id = `sms-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setSmsToasts((prev) => [{ id, title, body, tone }, ...prev].slice(0, 3));
      setTimeout(() => {
        setSmsToasts((prev) => prev.filter((t) => t.id !== id));
      }, 6500);
    },
    []
  );

  const pushAlert = useCallback((item: Omit<AlertItem, 'id' | 'timestamp'>) => {
    const newAlert: AlertItem = {
      ...item,
      id: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: formatSimTime(simMinutesRef.current),
    };
    setAlerts((prev) => [newAlert, ...prev]);
  }, []);

  const getLowBatteryRecipientNames = useCallback(() => {
    const list = contactsRef.current.filter((c) => c.permissions.lowBattery).map((c) => c.name);
    return list.length > 0 ? list.join(' & ') : 'No one';
  }, []);

  const getGpsRecipientNames = useCallback(() => {
    const list = contactsRef.current.filter((c) => c.permissions.liveGps).map((c) => c.name);
    return list.length > 0 ? list.join(' & ') : 'your circle';
  }, []);

  // Battery Level Handler (drives both 15% and 5% two-way pop-ups)
  const applyBatteryLevel = useCallback(
    (level: number) => {
      const clamped = Math.max(1, Math.min(100, Math.round(level)));
      setBattery(clamped);

      if (clamped > 15) {
        battery15FiredRef.current = false;
        battery5FiredRef.current = false;
        setLowPowerMode(false);
        setHerBatteryPopup(null);
        setFamilyBatteryPopup(null);
        return;
      }

      if (clamped > 5 && clamped <= 15) {
        battery5FiredRef.current = false;
        setLowPowerMode(false);
        if (!battery15FiredRef.current) {
          battery15FiredRef.current = true;
          const pos = getInterpolatedPosition(tripProgressRef.current);
          const recipients = getLowBatteryRecipientNames();
          setHerBatteryPopup(15);
          setFamilyBatteryPopup(15);
          playAlertCue('warning');

          pushAlert({
            type: 'battery_15',
            title: 'Battery at 15% · Location shared',
            message: `Ananya's phone is at 15%. Live pin: ${pos.landmark} (${pos.coordsLabel}). Vehicle: ${vehiclePlateRef.current}.`,
            severity: 'warning',
            requiresLowBattery: true,
          });

          if (contactsRef.current.some((c) => c.permissions.lowBattery)) {
            pushSmsToast(
              `📩 SMS sent to ${recipients}`,
              `Ananya's battery is at 15%. Pin shared at ${pos.landmark} (${vehiclePlateRef.current}).`,
              'warning'
            );
          }
        }
        return;
      }

      if (clamped <= 5) {
        setLowPowerMode(true);
        setSnapCameraOpen(false);
        if (!battery5FiredRef.current) {
          battery5FiredRef.current = true;
          const pos =
            tripProgressRef.current >= 0.75
              ? { landmark: 'Sector 35 Crossing', coordsLabel: '30.7210° N, 76.7650° E' }
              : getInterpolatedPosition(tripProgressRef.current);
          const recipients = getLowBatteryRecipientNames();
          setHerBatteryPopup(5);
          setFamilyBatteryPopup(5);
          playAlertCue('danger');

          pushAlert({
            type: 'battery_5',
            title: `Ananya's battery is at ${clamped}%`,
            message: `Last GPS pin: ${pos.landmark} (${pos.coordsLabel}). Vehicle: ${vehiclePlateRef.current} (Auto). Phone may switch off soon.`,
            severity: 'danger',
            requiresLowBattery: true,
          });

          if (contactsRef.current.some((c) => c.permissions.lowBattery)) {
            pushSmsToast(
              `📩 SMS sent to ${recipients}`,
              `🔋 Ananya's battery is at ${clamped}%. Last GPS pin: ${pos.landmark} (${pos.coordsLabel}). Vehicle: ${vehiclePlateRef.current} (Auto).`,
              'danger'
            );
          }
        }
      }
    },
    [getLowBatteryRecipientNames, pushAlert, pushSmsToast]
  );

  // Trigger Overdue Alert
  const fireOverdueAlert = useCallback(() => {
    if (overdueFiredRef.current) return;
    overdueFiredRef.current = true;
    setTripStatus('overdue');
    playAlertCue('danger');

    const expectedStr = formatSimTime(lockUntilRef.current);
    const pos = getInterpolatedPosition(tripProgressRef.current);
    const recipients = getGpsRecipientNames();

    pushAlert({
      type: 'overdue',
      title: `Overdue arrival · Expected ${expectedStr}`,
      message: `Ananya hasn't reached Home by ${expectedStr}. Last seen near ${pos.landmark} (${pos.coordsLabel}) · ${vehiclePlateRef.current}.`,
      severity: 'warning',
      requiresArrivalStatus: true,
    });

    pushSmsToast(
      `📩 SMS sent to ${recipients}`,
      `⏰ Ananya hasn't reached by ${expectedStr}. Last GPS: ${pos.landmark}.`,
      'warning'
    );
  }, [getGpsRecipientNames, pushAlert, pushSmsToast]);

  // Trip Simulation Timer
  useEffect(() => {
    if (!tripSimRunning) return;

    const interval = setInterval(() => {
      simTickCountRef.current += 1;

      setTripProgress((prev) => {
        const next = Math.min(0.94, prev + 0.022);
        if (remindSafeSnaps) {
          if (next >= 0.25 && !nudge1FiredRef.current) {
            nudge1FiredRef.current = true;
            setNudgeBanner("Snap your auto's number plate 📸");
          } else if (next >= 0.65 && !nudge2FiredRef.current) {
            nudge2FiredRef.current = true;
            setNudgeBanner("Send a quick 'Walking Home' snap 🚶‍♀️");
          }
        }
        return next;
      });

      if (simTickCountRef.current % 2 === 0) {
        setSimMinutes((prev) => {
          const nextMin = prev + 2;
          if (nextMin > lockUntilRef.current && !overdueFiredRef.current) {
            setTimeout(() => fireOverdueAlert(), 0);
          }
          return nextMin;
        });
      }

      if (simTickCountRef.current % 5 === 0) {
        setBattery((prevBat) => {
          if (prevBat <= 5) return prevBat;
          const nextBat = prevBat - 1;
          if (nextBat === 15 || nextBat === 5) {
            setTimeout(() => applyBatteryLevel(nextBat), 0);
          }
          return nextBat;
        });
      }
    }, 850);

    return () => clearInterval(interval);
  }, [tripSimRunning, remindSafeSnaps, applyBatteryLevel, fireOverdueAlert]);

  // Feature 2: Pre-Trip Confirmation
  const confirmPreTrip = useCallback(
    (returnMins: number, remind: boolean) => {
      setReturnTimeMinutes(returnMins);
      setLockUntilMinutes(returnMins);
      setRemindSafeSnaps(remind);
      setGpsLocked(true);
      setGpsVisibleOnHerScreen(true);
      setGpsStreaming(true);
      setDuressActive(false);
      setPreTripOpen(false);
      preTripAutoFiredRef.current = true;
      overdueFiredRef.current = false;

      if (tripStatus === 'reached') {
        setTripStatus('idle');
        setTripProgress(0.12);
      }

      const timeStr = formatSimTime(returnMins);
      const gpsNames = getGpsRecipientNames();
      playAlertCue('safe');
      showHerToast(`Done! GPS is locked until ${timeStr} 🔒. ${gpsNames} can follow along.`);

      pushAlert({
        type: 'plan',
        title: `Ananya will be home by ${timeStr} 💛`,
        message: `Live GPS is time-locked until ${timeStr}. Expected route: Sector 17 Market → Home, Sector 35.`,
        severity: 'info',
        requiresArrivalStatus: true,
      });
    },
    [getGpsRecipientNames, pushAlert, showHerToast, tripStatus]
  );

  // Feature 4: +30 Mins extension
  const extendLock30Mins = useCallback(() => {
    const next = lockUntilMinutes + 30;
    setLockUntilMinutes(next);
    setReturnTimeMinutes(next);
    overdueFiredRef.current = false;
    if (tripStatus === 'overdue') {
      setTripStatus('travelling');
    }
    const nextStr = formatSimTime(next);
    showHerToast(`Plan changed? GPS lock extended to ${nextStr}`);
    pushAlert({
      type: 'plan',
      title: `Arrival updated to ${nextStr}`,
      message: `Ananya extended her GPS lock by 30 minutes (new expected arrival: ${nextStr}).`,
      severity: 'info',
      requiresArrivalStatus: true,
    });
  }, [lockUntilMinutes, pushAlert, showHerToast, tripStatus]);

  // Feature 4: Real PIN (1234) vs Duress PIN (9999)
  const submitPin = useCallback(
    (pin: string): 'real' | 'duress' | 'wrong' => {
      if (pin === '1234') {
        // Real PIN: cleanly unlocks GPS & marks Reached Home
        setGpsLocked(false);
        setGpsVisibleOnHerScreen(false);
        setGpsStreaming(false);
        setDuressActive(false);
        setTripSimRunning(false);
        setTripStatus('reached');
        setTripProgress(1);
        setPinModalOpen(false);
        playAlertCue('safe');
        showHerToast('GPS Turned Off ✅ · Reached Home safely');

        pushAlert({
          type: 'reached',
          title: 'Ananya reached Home safely ✅',
          message: 'Verified with her PIN. Live GPS tracking has ended.',
          severity: 'safe',
          requiresArrivalStatus: true,
        });
        return 'real';
      }

      if (pin === '9999') {
        // Silent Duress PIN: Her phone shows IDENTICAL "GPS Turned Off" state,
        // while secretly continuing to stream and firing a silent red alert to Mom & Bhaiya!
        setGpsLocked(false);
        setGpsVisibleOnHerScreen(false);
        setGpsStreaming(true);
        setDuressActive(true);
        setPinModalOpen(false);
        // Note: NO alert cue or duress banner on Her screen!
        // Keep trip moving if idle/travelling so Mom sees the red pin moving
        if (tripStatus === 'idle' || tripStatus === 'reached') {
          setTripStatus('travelling');
          if (tripProgress > 0.9) setTripProgress(0.35);
          setTripSimRunning(true);
        }

        const gpsNames = getGpsRecipientNames();
        pushAlert({
          type: 'duress',
          title: 'SILENT ALERT: Emergency Duress PIN entered',
          message: `Ananya entered her emergency PIN. Her screen shows GPS off, but her live location is still streaming. Vehicle: ${vehiclePlateRef.current}.`,
          severity: 'danger',
          requiresLiveGps: true,
        });

        pushSmsToast(
          `📩 SMS sent to ${gpsNames}`,
          `🚨 SILENT ALERT: Ananya entered her emergency PIN near ${getInterpolatedPosition(tripProgressRef.current).landmark}. Live GPS streaming!`,
          'danger'
        );
        return 'duress';
      }

      return 'wrong';
    },
    [getGpsRecipientNames, pushAlert, pushSmsToast, showHerToast, tripProgress, tripStatus]
  );

  // Feature 3: Send Safe Snap
  const sendSafeSnap = useCallback(
    (imageUrl: string, sticker: SnapSticker, plate: string) => {
      const cleanPlate = plate.trim() || 'PB 10 XX 1234';
      setVehiclePlate(cleanPlate);
      const pos = getInterpolatedPosition(tripProgressRef.current);
      const snap: SafeSnapItem = {
        id: `snap-${Date.now()}`,
        imageUrl,
        sticker,
        plate: cleanPlate,
        coords: pos.coordsLabel,
        timestamp: formatSimTime(simMinutesRef.current),
        senderName: 'Ananya',
      };
      setSnaps((prev) => [snap, ...prev]);
      setSnapCameraOpen(false);
      setNudgeBanner(null);

      const snapNames = contactsRef.current
        .filter((c) => c.permissions.safeSnaps)
        .map((c) => c.name)
        .join(', ');

      if (sticker === 'Reached Safely ✅') {
        setTripStatus('reached');
        setTripSimRunning(false);
        setTripProgress(1);
        setGpsLocked(false);
        setGpsStreaming(false);
        playAlertCue('safe');
        showHerToast('Ananya reached safely ✅ · Circle notified!');
        pushAlert({
          type: 'reached',
          title: 'Ananya reached safely ✅',
          message: `Sent a Reached Safely snap from ${pos.landmark}.`,
          severity: 'safe',
          requiresArrivalStatus: true,
        });
      } else {
        playAlertCue('safe');
        showHerToast(`Safe Snap sent to ${snapNames || 'your circle'} 📸`);
      }
    },
    [pushAlert, showHerToast]
  );

  // Feature 1: Privacy Circle management
  const updateContactPermission = useCallback(
    (contactId: string, key: keyof ContactPermissions, value: boolean) => {
      setContacts((prev) =>
        prev.map((c) =>
          c.id === contactId ? { ...c, permissions: { ...c.permissions, [key]: value } } : c
        )
      );
    },
    []
  );

  const addContact = useCallback(
    (contact: Omit<Contact, 'id'>) => {
      const id = `contact-${Date.now()}`;
      setContacts((prev) => [...prev, { ...contact, id }]);
      showHerToast(`${contact.name} added to your Privacy Circle 💗`);
    },
    [showHerToast]
  );

  // Feature 5: Fake Call Dead-Man's Switch Alert
  const triggerDeadMansSwitchAlert = useCallback(() => {
    const pos = getInterpolatedPosition(tripProgressRef.current);
    const gpsNames = getGpsRecipientNames();
    playAlertCue('danger');

    pushAlert({
      type: 'deadman',
      title: 'Dead-Man’s Switch Alert · No response',
      message: `Ananya stopped responding during Fake Call Shield. Last location: ${pos.landmark} (${pos.coordsLabel}) + plate ${vehiclePlateRef.current} attached.`,
      severity: 'danger',
      requiresLiveGps: true,
    });

    pushSmsToast(
      `📩 SMS sent to ${gpsNames}`,
      `⚠️ Ananya stopped responding during Fake Call Shield. Last location + plate ${vehiclePlateRef.current} attached.`,
      'danger'
    );

    showHerToast('Alert sent to your circle');
  }, [getGpsRecipientNames, pushAlert, pushSmsToast, showHerToast]);

  // Demo Control Bar Actions
  const fastForwardClock = useCallback(
    (deltaMinutes: number) => {
      const next = simMinutes + deltaMinutes;
      setSimMinutes(next);

      // Auto-fire Pre-Trip Pop-Up at 5:00 PM (17 * 60)
      if (next >= 17 * 60 && !preTripAutoFiredRef.current && !gpsLocked) {
        preTripAutoFiredRef.current = true;
        setOnboardingDone(true);
        setPreTripOpen(true);
      }

      // Advance nudges if travelling
      if (tripStatus === 'travelling' && remindSafeSnaps) {
        if (!nudge1FiredRef.current) {
          nudge1FiredRef.current = true;
          setNudgeBanner("Snap your auto's number plate 📸");
        } else if (!nudge2FiredRef.current) {
          nudge2FiredRef.current = true;
          setNudgeBanner("Send a quick 'Walking Home' snap 🚶‍♀️");
        }
      }

      // Check overdue if clock passes lockUntil while travelling
      if (
        next > lockUntilMinutes &&
        (tripStatus === 'travelling' || (gpsLocked && tripStatus !== 'reached')) &&
        !overdueFiredRef.current
      ) {
        fireOverdueAlert();
      }
    },
    [fireOverdueAlert, gpsLocked, lockUntilMinutes, remindSafeSnaps, simMinutes, tripStatus]
  );

  const toggleTripSimulation = useCallback(() => {
    setOnboardingDone(true);
    setTripSimRunning((prev) => {
      const next = !prev;
      if (next) {
        setTripStatus('travelling');
        setGpsStreaming(true);
        if (tripProgress >= 0.95) {
          setTripProgress(0.15);
        }
      }
      return next;
    });
  }, [tripProgress]);

  const toggleTimeLockExpired = useCallback(() => {
    setOnboardingDone(true);
    if (tripStatus === 'overdue') {
      overdueFiredRef.current = false;
      setTripStatus('travelling');
      setSimMinutes(lockUntilMinutes - 15);
      showHerToast('Time-lock restored (15 min before expected arrival)');
    } else {
      setGpsLocked(true);
      setGpsStreaming(true);
      setTripStatus('travelling');
      setSimMinutes(lockUntilMinutes + 12);
      overdueFiredRef.current = false;
      setTimeout(() => fireOverdueAlert(), 0);
    }
  }, [fireOverdueAlert, lockUntilMinutes, showHerToast, tripStatus]);

  const simulateOverdueArrival = useCallback(() => {
    setOnboardingDone(true);
    setGpsLocked(true);
    setGpsStreaming(true);
    setSimMinutes(lockUntilMinutes + 18);
    overdueFiredRef.current = false;
    setTimeout(() => fireOverdueAlert(), 0);
  }, [fireOverdueAlert, lockUntilMinutes]);

  const resetDemo = useCallback(() => {
    setViewMode('her');
    setMomViewingAs('mom');
    setActiveTab('home');
    setPreTripOpen(false);
    setSnapCameraOpen(false);
    setPinModalOpen(false);
    setFakeCallState('closed');
    setSimMinutes(16 * 60 + 45);
    setReturnTimeMinutes(20 * 60);
    setLockUntilMinutes(20 * 60);
    setGpsLocked(false);
    setGpsVisibleOnHerScreen(true);
    setGpsStreaming(false);
    setDuressActive(false);
    setBattery(78);
    setLowPowerMode(false);
    setTripStatus('idle');
    setTripProgress(0.15);
    setTripSimRunning(false);
    setVehiclePlate('PB 10 XX 1234');
    setRemindSafeSnaps(true);
    setContacts(INITIAL_CONTACTS);
    setSnaps(INITIAL_SNAPS);
    setAlerts(INITIAL_ALERTS);
    setSmsToasts([]);
    setHerToast('Demo reset to starting state 🔄');
    setNudgeBanner(null);
    setHerBatteryPopup(null);
    setFamilyBatteryPopup(null);

    preTripAutoFiredRef.current = false;
    nudge1FiredRef.current = false;
    nudge2FiredRef.current = false;
    battery15FiredRef.current = false;
    battery5FiredRef.current = false;
    overdueFiredRef.current = false;
    simTickCountRef.current = 0;
  }, []);

  const openFakeCall = useCallback(() => {
    setOnboardingDone(true);
    setFakeCallState('incoming');
  }, []);

  const acceptFakeCall = useCallback(() => {
    setFakeCallState('active');
  }, []);

  const closeFakeCall = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setFakeCallState('closed');
  }, []);

  return (
    <SafeSnapContext.Provider
      value={{
        theme,
        toggleTheme,
        viewMode,
        setViewMode,
        momViewingAs,
        setMomViewingAs,
        activeTab,
        setActiveTab,
        onboardingDone,
        dismissOnboarding: () => setOnboardingDone(true),
        preTripOpen,
        setPreTripOpen,
        snapCameraOpen,
        setSnapCameraOpen,
        pinModalOpen,
        setPinModalOpen,
        fakeCallState,
        openFakeCall,
        acceptFakeCall,
        closeFakeCall,
        simMinutes,
        returnTimeMinutes,
        lockUntilMinutes,
        gpsLocked,
        gpsVisibleOnHerScreen,
        gpsStreaming,
        duressActive,
        battery,
        lowPowerMode,
        tripStatus,
        tripProgress,
        tripSimRunning,
        vehiclePlate,
        setVehiclePlate,
        remindSafeSnaps,
        setRemindSafeSnaps,
        contacts,
        snaps,
        alerts,
        smsToasts,
        dismissSmsToast,
        herToast,
        clearHerToast: () => setHerToast(null),
        nudgeBanner,
        dismissNudgeBanner: () => setNudgeBanner(null),
        herBatteryPopup,
        dismissHerBatteryPopup: () => setHerBatteryPopup(null),
        familyBatteryPopup,
        dismissFamilyBatteryPopup: () => setFamilyBatteryPopup(null),
        confirmPreTrip,
        extendLock30Mins,
        submitPin,
        sendSafeSnap,
        updateContactPermission,
        addContact,
        triggerDeadMansSwitchAlert,
        triggerSmsActionToast: pushSmsToast,
        fastForwardClock,
        toggleTripSimulation,
        setBatteryLevel: applyBatteryLevel,
        toggleTimeLockExpired,
        simulateOverdueArrival,
        resetDemo,
      }}
    >
      {children}
    </SafeSnapContext.Provider>
  );
}

export function useSafeSnap() {
  const ctx = useContext(SafeSnapContext);
  if (!ctx) throw new Error('useSafeSnap must be used inside SafeSnapProvider');
  return ctx;
}
