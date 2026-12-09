"use client";

import { useEffect, useState } from "react";
import {
  FaCheckCircle,
  FaEnvelope,
  FaEye,
  FaEyeSlash,
  FaLock,
  FaSave,
  FaSpinner,
  FaUser,
  FaUserShield,
} from "react-icons/fa";
import { useTranslations } from "next-intl";

export default function AdminAccountSettingsPage() {
  const tAdmin = useTranslations("admin");
  const tCommon = useTranslations("common");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [originalEmail, setOriginalEmail] = useState("");
  const [role, setRole] = useState("ADMIN");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  useEffect(() => {
    fetch("/api/admin/me")
      .then((res) => res.json())
      .then((data) => {
        if (data?.user) {
          setName(data.user.name || "");
          setEmail(data.user.email || "");
          setOriginalEmail((data.user.email || "").toLowerCase().trim());
          setRole(data.user.role || "ADMIN");
        }
      })
      .catch(() => {
        setError("Failed to load current admin account details.");
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const trimmedEmail = email.toLowerCase().trim();
    const isEmailChanging = trimmedEmail !== originalEmail;
    const isPasswordChanging = newPassword.length > 0;

    if (!name.trim()) {
      setError("Please enter your admin name.");
      return;
    }

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if ((isEmailChanging || isPasswordChanging) && !currentPassword) {
      setError("Please enter your current password to confirm email or password changes.");
      return;
    }

    if (isPasswordChanging && newPassword.length < 6) {
      setError("New password must be at least 6 characters long.");
      return;
    }

    if (isPasswordChanging && newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/account", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: trimmedEmail,
          currentPassword,
          newPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to update account settings");
      }

      setOriginalEmail(data.user.email.toLowerCase().trim());
      setEmail(data.user.email);
      setName(data.user.name);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSuccess(
        isPasswordChanging || isEmailChanging
          ? "Admin email & password updated successfully. Your active session has been refreshed."
          : "Admin profile updated successfully."
      );

      window.dispatchEvent(new CustomEvent("admin-profile-updated", { detail: data.user }));
    } catch (err: any) {
      setError(err?.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-zinc-400">
        <FaSpinner className="animate-spin text-3xl text-[#c5a059] mx-auto mb-3" />
        <p className="text-xs">Loading admin account settings...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="pb-6 border-b border-zinc-200 flex items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#c5a059] mb-1">
            <FaUserShield /> Account &amp; Security
          </span>
          <h1 className="text-xl sm:text-2xl font-semibold text-zinc-900 tracking-tight">
            {tAdmin("settingsTitle")}
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            {tAdmin("settingsSub")}
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#faf6ed] border border-[#e8dcbf] text-[#9f7d3b] text-[11px] font-semibold uppercase tracking-wider shrink-0">
          {role}
        </span>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl">
          {error}
        </div>
      )}

      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl flex items-center gap-2">
          <FaCheckCircle className="text-sm shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Profile & Login Email */}
        <div className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-7 space-y-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-900 border-b border-zinc-100 pb-3">
            1. Admin Profile &amp; Login Email
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wider mb-1.5">
                {tAdmin("adminName")} *
              </label>
              <div className="relative">
                <FaUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 text-xs" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Administrator"
                  className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-900 focus:outline-none focus:border-[#c5a059]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wider mb-1.5">
                {tAdmin("adminEmail")} *
              </label>
              <div className="relative">
                <FaEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 text-xs" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@nexorajourneys.com"
                  className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-900 focus:outline-none focus:border-[#c5a059]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Password & Verification */}
        <div className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-7 space-y-5">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-900 border-b border-zinc-100 pb-3">
              2. Security Verification &amp; Password Change
            </h2>
            <p className="text-xs text-zinc-500 mt-2">
              Enter your current password to confirm email or password updates. Leave New Password blank if you only want to update your email or name.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wider mb-1.5">
              {tAdmin("currentPassword")}
            </label>
            <div className="relative">
              <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 text-xs" />
              <input
                type={showCurrentPw ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                autoComplete="current-password"
                className="w-full pl-9 pr-10 py-2.5 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-900 focus:outline-none focus:border-[#c5a059]"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPw((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 cursor-pointer"
                aria-label="Toggle current password visibility"
              >
                {showCurrentPw ? <FaEyeSlash className="text-sm" /> : <FaEye className="text-sm" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wider mb-1.5">
                {tAdmin("newPassword")}
              </label>
              <div className="relative">
                <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 text-xs" />
                <input
                  type={showNewPw ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  autoComplete="new-password"
                  className="w-full pl-9 pr-10 py-2.5 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-900 focus:outline-none focus:border-[#c5a059]"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPw((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 cursor-pointer"
                  aria-label="Toggle new password visibility"
                >
                  {showNewPw ? <FaEyeSlash className="text-sm" /> : <FaEye className="text-sm" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 uppercase tracking-wider mb-1.5">
                {tAdmin("confirmPassword")}
              </label>
              <div className="relative">
                <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 text-xs" />
                <input
                  type={showConfirmPw ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  autoComplete="new-password"
                  className="w-full pl-9 pr-10 py-2.5 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-900 focus:outline-none focus:border-[#c5a059]"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPw((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 cursor-pointer"
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPw ? <FaEyeSlash className="text-sm" /> : <FaEye className="text-sm" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-[#c5a059] hover:bg-[#b08c47] text-white text-xs font-semibold uppercase tracking-widest rounded-lg transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {saving ? (
              <>
                <FaSpinner className="animate-spin text-xs" />
                <span>{tAdmin("updatingCredentials")}</span>
              </>
            ) : (
              <>
                <FaSave className="text-xs" />
                <span>{tAdmin("saveCredentials")}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
