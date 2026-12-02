import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Eye, Check, X, Shield, Phone } from 'lucide-react';
import { useSafeSnap, Contact } from '@/src/store/SafeSnapContext';
import { Switch } from './ui/switch';
import { Button } from './ui/button';

const RELATIONS: Contact['relation'][] = [
  'Mom',
  'Dad',
  'Bhaiya',
  'Didi',
  'Best Friend',
  'Other',
];

const AVATAR_BY_RELATION: Record<Contact['relation'], string> = {
  Mom: '👩',
  Dad: '👨',
  Bhaiya: '👦',
  Didi: '👧',
  'Best Friend': '👯',
  Other: '💗',
};

export function PrivacyCircle() {
  const { contacts, updateContactPermission, addContact } = useSafeSnap();
  const [previewContact, setPreviewContact] = useState<Contact | null>(null);
  const [addSheetOpen, setAddSheetOpen] = useState<boolean>(false);

  const [newName, setNewName] = useState<string>('');
  const [newRelation, setNewRelation] = useState<Contact['relation']>('Best Friend');
  const [newPhone, setNewPhone] = useState<string>('+91 98');
  const [newLiveGps, setNewLiveGps] = useState<boolean>(false);
  const [newSafeSnaps, setNewSafeSnaps] = useState<boolean>(true);
  const [newLowBattery, setNewLowBattery] = useState<boolean>(false);

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addContact({
      name: newName.trim(),
      relation: newRelation,
      avatar: AVATAR_BY_RELATION[newRelation],
      phone: newPhone.trim() || '+91 98765 00000',
      permissions: {
        liveGps: newLiveGps,
        safeSnaps: newSafeSnaps,
        lowBattery: newLowBattery,
        arrivalStatus: true,
      },
    });
    setNewName('');
    setNewPhone('+91 98');
    setNewLiveGps(false);
    setNewSafeSnaps(true);
    setNewLowBattery(false);
    setAddSheetOpen(false);
  };

  return (
    <div className="flex flex-col gap-4 px-4 pt-3 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#1F1218] dark:text-white">My Privacy Circle</h2>
          <p className="text-xs text-[#6B4C5B] dark:text-white/55">
            Choose exactly what to share with whom
          </p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FCE7F3] dark:bg-[#EC4899]/15 border border-[#F472B6]/40 dark:border-[#F472B6]/30">
          <Shield className="h-4 w-4 text-[#DB2777] dark:text-[#F9A8D4]" />
        </div>
      </div>

      {/* Contact Cards */}
      <div className="space-y-3">
        {contacts.map((contact) => (
          <div
            key={contact.id}
            className="rounded-3xl bg-white dark:bg-[#16161D] border border-[#DB2777]/12 dark:border-white/8 p-4 space-y-3 shadow-sm dark:shadow-none"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FFF5F8] dark:bg-[#1F1F29] border border-[#F472B6]/40 dark:border-[#F472B6]/30 text-xl shrink-0">
                  {contact.avatar}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-[#1F1218] dark:text-white truncate">
                      {contact.name}
                    </h3>
                    {contact.relation === 'Best Friend' && (
                      <span className="rounded-full bg-[#22C55E]/15 border border-[#22C55E]/35 px-2 py-0.5 text-[10px] font-semibold text-[#15803D] dark:text-[#86EFAC]">
                        Arrival Status ✓
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#6B4C5B] dark:text-white/50 truncate">
                    {contact.relation} · {contact.phone}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPreviewContact(contact)}
                className="inline-flex items-center gap-1 rounded-full bg-[#FCE7F3] dark:bg-[#1F1F29] border border-[#F472B6]/40 dark:border-[#F472B6]/25 px-2.5 py-1.5 text-[11px] font-semibold text-[#9D174D] dark:text-[#FBCFE8] hover:bg-[#FBCFE8] dark:hover:bg-[#2A2A38] cursor-pointer shrink-0"
              >
                <Eye className="h-3 w-3 text-[#DB2777] dark:text-[#F472B6]" />
                <span>Preview what {contact.name} sees</span>
              </button>
            </div>

            {/* 3 Permission Toggles */}
            <div className="space-y-2.5 pt-2 border-t border-[#DB2777]/10 dark:border-white/8">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#1F1218] dark:text-white/85">
                  📍 Live GPS
                </span>
                <Switch
                  checked={contact.permissions.liveGps}
                  onCheckedChange={(v) => updateContactPermission(contact.id, 'liveGps', v)}
                  ariaLabel={`Live GPS for ${contact.name}`}
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#1F1218] dark:text-white/85">
                  📸 Safe Snaps
                </span>
                <Switch
                  checked={contact.permissions.safeSnaps}
                  onCheckedChange={(v) => updateContactPermission(contact.id, 'safeSnaps', v)}
                  ariaLabel={`Safe Snaps for ${contact.name}`}
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#1F1218] dark:text-white/85">
                  🔋 Low-Battery Alerts
                </span>
                <Switch
                  checked={contact.permissions.lowBattery}
                  onCheckedChange={(v) => updateContactPermission(contact.id, 'lowBattery', v)}
                  ariaLabel={`Low-Battery Alerts for ${contact.name}`}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Trusted Contact Button */}
      <Button
        variant="primary"
        size="lg"
        onClick={() => setAddSheetOpen(true)}
        className="w-full"
      >
        <Plus className="h-4 w-4" />
        <span>＋ Add Trusted Contact</span>
      </Button>

      {/* Preview Modal */}
      <AnimatePresence>
        {previewContact && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/55 dark:bg-black/75 backdrop-blur-sm p-4"
            onClick={() => setPreviewContact(null)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[350px] rounded-[28px] bg-white dark:bg-[#16161D] border border-[#DB2777]/15 dark:border-white/10 p-5 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FCE7F3] dark:bg-[#1F1F29] text-lg">
                    {previewContact.avatar}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#1F1218] dark:text-white">
                      What {previewContact.name} sees
                    </h3>
                    <p className="text-[11px] text-[#6B4C5B] dark:text-white/50">
                      {previewContact.relation}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setPreviewContact(null)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FCE7F3] dark:bg-white/5 text-[#9D174D] dark:text-white/70 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-2">
                {[
                  { label: '📍 Live GPS Map & Route', ok: previewContact.permissions.liveGps },
                  { label: '📸 Safe Snaps & Plate Photos', ok: previewContact.permissions.safeSnaps },
                  { label: '🔋 15% & 5% Low-Battery Alerts', ok: previewContact.permissions.lowBattery },
                  { label: '✅ Arrival Status Updates', ok: previewContact.permissions.arrivalStatus },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between rounded-2xl bg-[#FFF5F8] dark:bg-[#1F1F29] px-3.5 py-2.5 border border-[#DB2777]/10 dark:border-white/6"
                  >
                    <span className="text-xs text-[#1F1218] dark:text-white/85">{row.label}</span>
                    {row.ok ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] dark:text-[#86EFAC]">
                        <Check className="h-3.5 w-3.5" /> Visible
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626] dark:text-[#FCA5A5]">
                        <X className="h-3.5 w-3.5" /> Hidden
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <Button
                variant="secondary"
                size="md"
                onClick={() => setPreviewContact(null)}
                className="w-full"
              >
                Got it
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Contact Bottom Sheet */}
      <AnimatePresence>
        {addSheetOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-end justify-center bg-black/50 dark:bg-black/70 backdrop-blur-sm"
            onClick={() => setAddSheetOpen(false)}
          >
            <motion.form
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSaveContact}
              className="w-full max-w-[420px] rounded-t-[28px] bg-white dark:bg-[#16161D] border-t border-x border-[#DB2777]/15 dark:border-white/10 px-5 pt-3 pb-7 space-y-4"
            >
              <div className="mx-auto h-1.5 w-11 rounded-full bg-[#DB2777]/20 dark:bg-white/20" />
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[#1F1218] dark:text-white">
                  Add Trusted Contact
                </h3>
                <button
                  type="button"
                  onClick={() => setAddSheetOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FCE7F3] dark:bg-white/5 text-[#9D174D] dark:text-white/60 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs text-[#6B4C5B] dark:text-white/60">Name</label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Riya or Dad"
                    className="w-full rounded-2xl bg-[#FFF5F8] dark:bg-[#1F1F29] border border-[#DB2777]/15 dark:border-white/10 px-3.5 py-2.5 text-sm text-[#1F1218] dark:text-white placeholder:text-[#6B4C5B]/45 dark:placeholder:text-white/30 focus:outline-none focus:border-[#EC4899]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block text-xs text-[#6B4C5B] dark:text-white/60">
                      Relation
                    </label>
                    <select
                      value={newRelation}
                      onChange={(e) => setNewRelation(e.target.value as Contact['relation'])}
                      className="w-full rounded-2xl bg-[#FFF5F8] dark:bg-[#1F1F29] border border-[#DB2777]/15 dark:border-white/10 px-3 py-2.5 text-sm text-[#1F1218] dark:text-white focus:outline-none focus:border-[#EC4899]"
                    >
                      {RELATIONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-[#6B4C5B] dark:text-white/60">
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-3.5 w-3.5 text-[#6B4C5B] dark:text-white/40" />
                      <input
                        type="tel"
                        value={newPhone}
                        onChange={(e) => setNewPhone(e.target.value)}
                        className="w-full rounded-2xl bg-[#FFF5F8] dark:bg-[#1F1F29] border border-[#DB2777]/15 dark:border-white/10 pl-8 pr-3 py-2.5 font-mono-tabular text-xs text-[#1F1218] dark:text-white focus:outline-none focus:border-[#EC4899]"
                      />
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#FFF5F8] dark:bg-[#1F1F29] border border-[#DB2777]/12 dark:border-white/8 p-3.5 space-y-2.5">
                  <p className="text-[11px] font-medium text-[#DB2777] dark:text-[#F9A8D4]">
                    Permissions (defaults to Safe Snaps only)
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#1F1218] dark:text-white/85">📍 Live GPS</span>
                    <Switch checked={newLiveGps} onCheckedChange={setNewLiveGps} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#1F1218] dark:text-white/85">📸 Safe Snaps</span>
                    <Switch checked={newSafeSnaps} onCheckedChange={setNewSafeSnaps} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#1F1218] dark:text-white/85">
                      🔋 Low-Battery Alerts
                    </span>
                    <Switch checked={newLowBattery} onCheckedChange={setNewLowBattery} />
                  </div>
                </div>
              </div>

              <Button type="submit" variant="primary" size="lg" className="w-full">
                Save Trusted Contact
              </Button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
