import { useState } from "react";
import toast from "react-hot-toast";
import { FiLock, FiUser, FiMail, FiBookOpen } from "react-icons/fi";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

const StudentProfile = () => {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }
    setSaving(true);
    try {
      await api.put("/auth/change-password", {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      toast.success("Password updated successfully");
      updateUser({ mustChangePassword: false });
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update password");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="glass-panel p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-gradient text-2xl font-bold text-white">
            {user?.name?.charAt(0)}
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold text-ink-900 dark:text-white">{user?.name}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">{user?.usn}</p>
          </div>
        </div>

        <div className="mt-6 space-y-3 text-sm">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <FiMail className="text-slate-400" /> {user?.email}
          </div>
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <FiBookOpen className="text-slate-400" /> {user?.department} • {user?.yearSemester}
          </div>
        </div>
      </div>

      <div className="glass-panel p-6">
        <h3 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-ink-900 dark:text-white">
          <FiLock /> Change Password
        </h3>
        {user?.mustChangePassword && (
          <div className="mb-4 rounded-xl bg-accent-gold/10 px-4 py-3 text-sm text-accent-gold">
            For security, please change your default password.
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-field">Current Password</label>
            <input
              required
              type="password"
              value={form.currentPassword}
              onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">New Password</label>
            <input
              required
              type="password"
              minLength={6}
              value={form.newPassword}
              onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Confirm New Password</label>
            <input
              required
              type="password"
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              className="input-field"
            />
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full">
            {saving ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default StudentProfile;
