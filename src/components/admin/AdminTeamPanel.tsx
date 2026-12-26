import React, { useState } from 'react';
import { deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Shield, Lock, UserPlus, Trash2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { clampStr, isValidEmail } from '../../lib/validation';
import type { AdminSlot, AdminUser } from '../../lib/types';

interface AdminTeamPanelProps {
  slots: AdminSlot[];
  admins: AdminUser[];
  isPrimaryAdmin: boolean;
  currentUid: string;
  onRefresh: () => Promise<void>;
}

const SEAT_DEFINITIONS: { slot: 1 | 2 | 3 | 4 | 5; role: 'primary' | 'secondary'; label: string }[] = [
  { slot: 1, role: 'primary', label: 'Primary Admin Seat 1' },
  { slot: 2, role: 'primary', label: 'Primary Admin Seat 2' },
  { slot: 3, role: 'secondary', label: 'Secondary Admin Seat 3' },
  { slot: 4, role: 'secondary', label: 'Secondary Admin Seat 4' },
  { slot: 5, role: 'secondary', label: 'Secondary Admin Seat 5' },
];

export function AdminTeamPanel({
  slots,
  admins,
  isPrimaryAdmin,
  currentUid,
  onRefresh,
}: AdminTeamPanelProps) {
  const [editingSlot, setEditingSlot] = useState<number | null>(null);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const slotMap = new Map(slots.map((s) => [s.slot, s]));
  const occupiedCount = SEAT_DEFINITIONS.filter((d) => slotMap.has(d.slot)).length;

  const handleAssign = async (slot: 1 | 2 | 3 | 4 | 5, role: 'primary' | 'secondary') => {
    setError('');
    setMessage('');
    const cleanEmail = inviteEmail.trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      setError('Enter a valid email address for the administrator.');
      return;
    }

    setBusy(true);
    try {
      const slotRef = doc(db, 'adminSlots', String(slot));
      await setDoc(slotRef, {
        slot,
        role,
        assignedEmail: cleanEmail,
        displayName: clampStr(inviteName || cleanEmail.split('@')[0], 120),
        status: 'invited',
        updatedBy: currentUid,
        updatedAt: serverTimestamp(),
      });
      setMessage(`Seat ${slot} (${role}) assigned to ${cleanEmail}. Access activates once they sign in with a verified email.`);
      setEditingSlot(null);
      setInviteEmail('');
      setInviteName('');
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assign admin seat.');
      handleFirestoreError(err, OperationType.WRITE, `adminSlots/${slot}`);
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveSecondary = async (slotData: AdminSlot) => {
    if (slotData.role === 'primary' || slotData.slot === 1 || slotData.slot === 2) {
      setError('Primary Admins cannot be removed by anyone, including each other.');
      return;
    }
    setError('');
    setMessage('');
    setBusy(true);
    try {
      // Remove active /admins/{uid} record if linked
      if (slotData.assignedUid) {
        await deleteDoc(doc(db, 'admins', slotData.assignedUid)).catch(() => null);
      }
      await deleteDoc(doc(db, 'adminSlots', String(slotData.slot)));
      setMessage(`Secondary Admin Seat ${slotData.slot} revoked and freed.`);
      await onRefresh();
    } catch (err) {
      setError('Could not remove admin seat. Only Primary Admins may revoke Secondary Admins.');
      handleFirestoreError(err, OperationType.DELETE, `adminSlots/${slotData.slot}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#e9e6ef]">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#12101a]">Admin Access Seats</h2>
          <p className="text-sm text-[#5a5468] mt-1">
            Strictly capped at 5 administrators: 2 immutable Primary Admins and 3 manageable Secondary Admins.
          </p>
        </div>
        <div className="text-left sm:text-right shrink-0">
          <p className="font-mono text-2xl font-bold text-[#4b1d7a] tabular-nums">{occupiedCount} / 5</p>
          <p className="text-xs text-[#5a5468]">Seats assigned (6th blocked)</p>
        </div>
      </div>

      {!isPrimaryAdmin && (
        <div className="p-4 rounded-lg bg-[#f5f1fa] border border-[#e3d7f0] text-xs text-[#351159] flex items-center gap-2.5">
          <Lock className="w-4 h-4 shrink-0" />
          You are signed in as a Secondary Admin. You can manage website content, students, and materials, but only the 2 Primary Admins can add or remove admins.
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}
      {message && (
        <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {message}
        </div>
      )}

      <div className="divide-y divide-[#e9e6ef] border border-[#e9e6ef] rounded-xl bg-white overflow-hidden">
        {SEAT_DEFINITIONS.map((def) => {
          const slotData = slotMap.get(def.slot);
          const activeProfile = slotData?.assignedUid
            ? admins.find((a) => a.uid === slotData.assignedUid)
            : admins.find((a) => a.slot === def.slot);
          const isLockedPrimary = def.role === 'primary';
          const canAssign = isPrimaryAdmin && !slotData && (def.slot !== 1);
          const canRemove = isPrimaryAdmin && slotData && !isLockedPrimary;

          return (
            <div key={def.slot} className="p-5 flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  {activeProfile?.photoURL ? (
                    <img
                      src={activeProfile.photoURL}
                      alt={activeProfile.displayName}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover border border-[#e3d7f0]"
                    />
                  ) : (
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center border shrink-0 ${
                        isLockedPrimary
                          ? 'bg-[#f5f1fa] border-[#d3bfe8] text-[#4b1d7a]'
                          : 'bg-[#f8f7fa] border-[#e9e6ef] text-[#5a5468]'
                      }`}
                    >
                      {isLockedPrimary ? <Shield className="w-4 h-4" /> : <span className="font-mono text-xs font-bold">{def.slot}</span>}
                    </div>
                  )}

                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-semibold text-[#12101a]">{def.label}</span>
                      <span aria-hidden="true" className="text-[#c8bfd4]">·</span>
                      <span className={`text-xs font-medium ${isLockedPrimary ? 'text-[#4b1d7a]' : 'text-[#5a5468]'}`}>
                        {isLockedPrimary ? 'Primary (Protected)' : 'Secondary (Content)'}
                      </span>
                    </div>
                    {slotData ? (
                      <p className="text-xs text-[#5a5468] mt-0.5">
                        {activeProfile?.displayName || slotData.displayName || 'Pending'} — {slotData.assignedEmail}
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        <span>{slotData.status === 'active' || activeProfile ? 'Active' : 'Invited (awaiting verified login)'}</span>
                      </p>
                    ) : (
                      <p className="text-xs text-[#8a8299] mt-0.5">Open seat — unassigned</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isLockedPrimary && slotData && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5a5468]">
                      <Lock className="w-3.5 h-3.5" />
                      Cannot be removed
                    </span>
                  )}

                  {canRemove && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleRemoveSecondary(slotData)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-700 border border-red-200 rounded-lg hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  )}

                  {canAssign && editingSlot !== def.slot && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSlot(def.slot);
                        setInviteEmail('');
                        setInviteName('');
                        setError('');
                        setMessage('');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#4b1d7a] rounded-lg hover:bg-[#351159]"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      Assign Seat {def.slot}
                    </button>
                  )}
                </div>
              </div>

              {editingSlot === def.slot && (
                <div className="pt-4 border-t border-[#e9e6ef] grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                  <div className="sm:col-span-4">
                    <label className="block text-xs font-medium text-[#12101a] mb-1">Display Name</label>
                    <input
                      type="text"
                      maxLength={120}
                      value={inviteName}
                      onChange={(e) => setInviteName(e.target.value)}
                      placeholder="Full name"
                      className="w-full px-3 py-2 text-sm border border-[#d9d3e3] rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <label className="block text-xs font-medium text-[#12101a] mb-1">
                      Google / Verified Email
                    </label>
                    <input
                      type="email"
                      required
                      maxLength={200}
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="admin@example.com"
                      className="w-full px-3 py-2 text-sm border border-[#d9d3e3] rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-3 flex gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleAssign(def.slot, def.role)}
                      className="flex-1 py-2 text-xs font-semibold text-white bg-[#4b1d7a] rounded-lg hover:bg-[#351159] disabled:opacity-50"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingSlot(null)}
                      className="px-3 py-2 text-xs font-medium text-[#5a5468] border border-[#e9e6ef] rounded-lg hover:bg-[#f8f7fa]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-xs text-[#5a5468] leading-relaxed">
        Security enforcement: Firestore Security Rules restrict the <code className="font-mono text-[#4b1d7a]">adminSlots</code> collection strictly to IDs 1 through 5. Creating a 6th seat or deleting Primary Seats 1 or 2 is blocked at the database layer.
      </p>
    </div>
  );
}
