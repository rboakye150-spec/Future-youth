import React, { useCallback, useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { ShieldCheck, Trash2, UserPlus, Info } from 'lucide-react';
import { db, getFriendlyErrorMessage } from '../../firebase';
import { BOOTSTRAPPED_OWNER_EMAIL, useBandData } from '../../context/BandDataContext';
import type { AdminEmailRecord } from '../../types';

const EMAIL_PATTERN = /^[^\s/@]+@[^\s/@]+\.[^\s/@]+$/;

export const AdminTeamManager: React.FC = () => {
  const { user } = useBandData();
  const [members, setMembers] = useState<AdminEmailRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<'owner' | 'admin'>('owner');

  const currentEmailLower = (user?.email || '').trim().toLowerCase();

  const loadMembers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const snap = await getDocs(query(collection(db, 'adminEmails'), limit(50)));
      const rows = snap.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AdminEmailRecord, 'id'>),
        }))
        .sort((a, b) => a.email.localeCompare(b.email));
      setMembers(rows);
    } catch (err) {
      setError(getFriendlyErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMembers();
  }, [loadMembers]);

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);

    const nameClean = newName.trim().slice(0, 100);
    const emailLower = newEmail.trim().toLowerCase();

    if (nameClean.length < 1) {
      setError('Please enter the person’s name.');
      return;
    }
    if (!EMAIL_PATTERN.test(emailLower) || emailLower.length > 160) {
      setError('Please enter a valid Google email address.');
      return;
    }
    if (emailLower === BOOTSTRAPPED_OWNER_EMAIL) {
      setFeedback('This account is already the primary protected owner.');
      return;
    }

    setSaving(true);
    try {
      await setDoc(doc(db, 'adminEmails', emailLower), {
        email: emailLower,
        name: nameClean,
        role: newRole,
        createdAt: serverTimestamp(),
      });
      setNewName('');
      setNewEmail('');
      setNewRole('owner');
      setFeedback(`${emailLower} now has ${newRole === 'owner' ? 'Owner' : 'Admin'} access.`);
      await loadMembers();
    } catch (err) {
      setError(getFriendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleRole = async (member: AdminEmailRecord) => {
    setError(null);
    setFeedback(null);
    const nextRole = member.role === 'owner' ? 'admin' : 'owner';
    try {
      await updateDoc(doc(db, 'adminEmails', member.id), {
        name: member.name,
        role: nextRole,
      });
      setFeedback(`Updated ${member.email} to ${nextRole === 'owner' ? 'Owner' : 'Admin'}.`);
      await loadMembers();
    } catch (err) {
      setError(getFriendlyErrorMessage(err));
    }
  };

  const handleRemove = async (member: AdminEmailRecord) => {
    if (member.id === BOOTSTRAPPED_OWNER_EMAIL || member.id === currentEmailLower) return;
    if (!window.confirm(`Remove admin access for ${member.email}?`)) return;
    setError(null);
    setFeedback(null);
    try {
      await deleteDoc(doc(db, 'adminEmails', member.id));
      setFeedback(`Removed access for ${member.email}.`);
      await loadMembers();
    } catch (err) {
      setError(getFriendlyErrorMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-950">
        <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div className="space-y-1 leading-relaxed">
          <p className="font-semibold">How additional owners & admins sign in</p>
          <p className="text-amber-900">
            Add their exact Google email address below. They can then open the site, tap{' '}
            <strong>Admin Dashboard</strong>, and tap <strong>Sign in with Google</strong> using that
            email. No password needs to be created here.
          </p>
        </div>
      </div>

      {feedback && (
        <div className="text-sm font-medium text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
          {feedback}
        </div>
      )}
      {error && (
        <div className="text-sm font-medium text-rose-900 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3">
          {error}
        </div>
      )}

      {/* Add new owner / admin form */}
      <form
        onSubmit={(e) => void handleAddMember(e)}
        className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <UserPlus className="w-5 h-5 text-amber-700" />
          <h3 className="font-bold text-base">Grant Access to Another Owner or Admin</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1">
            <label htmlFor="admin-name" className="text-xs font-semibold text-stone-700 block">
              Full Name *
            </label>
            <input
              id="admin-name"
              type="text"
              required
              maxLength={100}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Band Leader"
              className="w-full h-11 px-3.5 rounded-xl border border-stone-300 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="admin-email" className="text-xs font-semibold text-stone-700 block">
              Google Email *
            </label>
            <input
              id="admin-email"
              type="email"
              required
              maxLength={160}
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="owner@gmail.com"
              className="w-full h-11 px-3.5 rounded-xl border border-stone-300 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="admin-role" className="text-xs font-semibold text-stone-700 block">
              Role
            </label>
            <select
              id="admin-role"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as 'owner' | 'admin')}
              className="w-full h-11 px-3.5 rounded-xl border border-stone-300 text-sm bg-white"
            >
              <option value="owner">Owner</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="h-11 px-6 rounded-xl bg-[#141413] text-white text-sm font-semibold hover:bg-stone-800 disabled:opacity-50"
        >
          {saving ? 'Adding...' : 'Add Owner / Admin'}
        </button>
      </form>

      {/* Authorized Accounts List */}
      <div className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base">Authorized Accounts</h3>
          <span className="text-xs text-stone-500 tabular-nums">
            {members.length + 1} total
          </span>
        </div>

        <div className="divide-y divide-stone-100">
          {/* Primary Protected Owner */}
          <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#141413] truncate">
                  Primary Owner{' '}
                  {currentEmailLower === BOOTSTRAPPED_OWNER_EMAIL && (
                    <span className="text-xs font-normal text-stone-500">(You)</span>
                  )}
                </div>
                <div className="text-xs text-stone-600 break-all">{BOOTSTRAPPED_OWNER_EMAIL}</div>
              </div>
            </div>
            <span className="text-xs font-semibold text-amber-800 shrink-0">
              Protected Owner
            </span>
          </div>

          {loading ? (
            <div className="py-4 text-xs text-stone-500">Loading additional owners...</div>
          ) : members.length === 0 ? (
            <div className="py-4 text-xs text-stone-500">
              No additional owners or admins added yet. Use the form above to grant access.
            </div>
          ) : (
            members.map((member) => {
              const isSelf = member.id === currentEmailLower;
              return (
                <div
                  key={member.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#141413] truncate">
                      {member.name}{' '}
                      {isSelf && <span className="text-xs font-normal text-stone-500">(You)</span>}
                    </div>
                    <div className="text-xs text-stone-600 break-all">{member.email}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleToggleRole(member)}
                      className="h-9 px-3 rounded-lg border border-stone-200 text-xs font-semibold text-stone-700 hover:bg-stone-100 capitalize"
                    >
                      {member.role}
                    </button>
                    <button
                      type="button"
                      disabled={isSelf}
                      onClick={() => void handleRemove(member)}
                      title={isSelf ? 'You cannot remove your own access' : 'Remove access'}
                      aria-label={`Remove ${member.email}`}
                      className="w-9 h-9 rounded-lg border border-rose-200 text-rose-700 flex items-center justify-center hover:bg-rose-50 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
