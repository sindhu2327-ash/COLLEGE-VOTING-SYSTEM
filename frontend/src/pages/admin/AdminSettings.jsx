import { useState } from "react";
import toast from "react-hot-toast";
import { FiLock } from "react-icons/fi";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

const AdminSettings = () => {
  const { user } = useAuth();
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
        <h3 className="mb-4 font-display text-lg font-semibold text-ink-900 dark:text-white">Account Info</h3>
        <div className="space-y-2 text-sm">
          <p><span className="text-slate-500 dark:text-slate-400">Name:</span> <span className="font-medium text-ink-900 dark:text-white">{user?.name}</span></p>
          <p><span className="text-slate-500 dark:text-slate-400">Email:</span> <span className="font-medium text-ink-900 dark:text-white">{user?.email}</span></p>
          <p><span className="text-slate-500 dark:text-slate-400">Role:</span> <span className="font-medium capitalize text-ink-900 dark:text-white">{user?.role}</span></p>
        </div>
      </div>

      <div className="glass-panel p-6">
        <h3 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-ink-900 dark:text-white">
          <FiLock /> Change Password
        </h3>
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
              minLength={8}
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

export default AdminSettings;
