"use client";

import { useAuth } from "@/context/AuthContext";
import { useState } from "react";

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordSaved, setPasswordSaved] = useState(false);

  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone }),
      });
      if (res.ok) {
        setSaved(true);
        refreshUser();
        setTimeout(() => setSaved(false), 3000);
      }
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    if (newPassword.length < 8) {
      setPasswordError("Password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }
    setPasswordSaving(true);
    setPasswordSaved(false);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPasswordError(data.error || "Failed to change password.");
        return;
      }
      setPasswordSaved(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setPasswordSaved(false), 3000);
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    await fetch("/api/auth/delete-account", { method: "DELETE" });
    window.location.href = "/";
  };

  const inputClass = "w-full px-3.5 py-2.5 rounded-xl border border-ink/[0.08] bg-white text-[13px] text-ink focus:outline-none focus:ring-2 focus:ring-maroon/15 focus:border-maroon/30 transition-colors";
  const labelClass = "block text-[12px] font-medium text-ink/45 mb-1.5";

  return (
    <div className="max-w-2xl">
      <h1 className="text-[22px] font-semibold text-ink mb-6">Settings</h1>

      {/* Profile */}
      <div className="bg-white rounded-2xl border border-ink/[0.06] p-6 mb-4">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-xl bg-maroon/10 flex items-center justify-center">
            <svg className="w-4.5 h-4.5 text-maroon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
            </svg>
          </div>
          <h2 className="text-[15px] font-semibold text-ink">Profile</h2>
        </div>
        <form onSubmit={handleProfileSave} className="space-y-4">
          <div>
            <label className={labelClass}>Email</label>
            <input type="email" disabled value={user?.email || ""} className={`${inputClass} bg-ink/[0.02] text-ink/40 cursor-not-allowed`} />
          </div>
          <div>
            <label className={labelClass}>Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Phone</label>
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} placeholder="+91 98765 43210" />
          </div>
          <div className="flex items-center gap-3 pt-1">
            <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-maroon text-white text-[12.5px] font-semibold hover:bg-maroon-deep transition-colors disabled:opacity-40">
              {saving ? "Saving..." : "Save Changes"}
            </button>
            {saved && <span className="text-[12px] text-emerald-600 font-medium">Saved!</span>}
          </div>
        </form>
      </div>

      {/* Change Password */}
      <div className="bg-white rounded-2xl border border-ink/[0.06] p-6 mb-4">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-xl bg-maroon/10 flex items-center justify-center">
            <svg className="w-4.5 h-4.5 text-maroon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
            </svg>
          </div>
          <h2 className="text-[15px] font-semibold text-ink">Change Password</h2>
        </div>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div>
            <label className={labelClass}>Current Password</label>
            <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>New Password</label>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Confirm New Password</label>
            <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required className={inputClass} />
          </div>
          {passwordError && <p className="text-[12px] text-red-500">{passwordError}</p>}
          <div className="flex items-center gap-3 pt-1">
            <button type="submit" disabled={passwordSaving} className="px-5 py-2.5 rounded-xl bg-maroon text-white text-[12.5px] font-semibold hover:bg-maroon-deep transition-colors disabled:opacity-40">
              {passwordSaving ? "Changing..." : "Change Password"}
            </button>
            {passwordSaved && <span className="text-[12px] text-emerald-600 font-medium">Password changed!</span>}
          </div>
        </form>
      </div>

      {/* Plan */}
      <div className="bg-white rounded-2xl border border-ink/[0.06] p-6 mb-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-gold/15 flex items-center justify-center">
            <svg className="w-4.5 h-4.5 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
            </svg>
          </div>
          <h2 className="text-[15px] font-semibold text-ink">Current Plan</h2>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[14px] font-semibold text-ink capitalize">{user?.plan || "Free"}</p>
            {user?.planExpiresAt && (
              <p className="text-[12px] text-ink/35 mt-0.5">Expires: {new Date(user.planExpiresAt).toLocaleDateString("en-IN")}</p>
            )}
          </div>
          <a href="/pricing" className="px-4 py-2 rounded-xl border border-maroon/15 text-maroon text-[12px] font-medium hover:bg-maroon/5 transition-colors">
            Upgrade Plan
          </a>
        </div>
      </div>

      {/* Delete Account */}
      <div className="bg-white rounded-2xl border border-red-100 p-6">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-xl bg-red-50 flex items-center justify-center">
            <svg className="w-4.5 h-4.5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
          </div>
          <h2 className="text-[15px] font-semibold text-red-500">Danger Zone</h2>
        </div>
        <p className="text-[12.5px] text-ink/40 mb-4">Permanently delete your account and all associated data. This action cannot be undone.</p>
        {!deleteConfirm ? (
          <button onClick={() => setDeleteConfirm(true)} className="px-4 py-2 rounded-xl border border-red-100 text-red-400 text-[12.5px] font-medium hover:bg-red-50 hover:text-red-600 transition-colors">
            Delete Account
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <button onClick={handleDeleteAccount} disabled={deleting} className="px-4 py-2 rounded-xl bg-red-500 text-white text-[12.5px] font-semibold hover:bg-red-600 transition-colors disabled:opacity-40">
              {deleting ? "Deleting..." : "Yes, Delete My Account"}
            </button>
            <button onClick={() => setDeleteConfirm(false)} className="px-4 py-2 rounded-xl border border-ink/[0.08] text-ink/50 text-[12.5px] font-medium hover:bg-ink/[0.03] transition-colors">
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
