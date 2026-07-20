import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiPlus, FiEdit2, FiTrash2, FiPlay, FiSquare, FiUpload, FiFlag } from "react-icons/fi";
import api from "../../api/axios";
import { PageLoader } from "../../components/Loaders";
import Modal from "../../components/Modal";
import { ConfirmDialog, EmptyState } from "../../components/Feedback";
import StatusBadge from "../../components/StatusBadge";
import CountdownTimer from "../../components/CountdownTimer";

const emptyForm = { title: "", description: "", startDate: "", endDate: "" };

const toLocalInput = (iso) => (iso ? new Date(iso).toISOString().slice(0, 16) : "");

const ElectionManagement = () => {
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const fetchElections = async () => {
    try {
      const { data } = await api.get("/elections");
      setElections(data.elections);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load elections");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchElections();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (election) => {
    setEditing(election);
    setForm({
      title: election.title,
      description: election.description,
      startDate: toLocalInput(election.startDate),
      endDate: toLocalInput(election.endDate),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/elections/${editing._id}`, form);
        toast.success("Election updated");
      } else {
        await api.post("/elections", form);
        toast.success("Election created");
      }
      setModalOpen(false);
      fetchElections();
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/elections/${confirmTarget._id}`);
      toast.success("Election deleted");
      setConfirmTarget(null);
      fetchElections();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete election");
    }
  };

  const quickAction = async (id, action) => {
    try {
      await api.patch(`/elections/${id}/${action}`);
      toast.success(`Election ${action === "start" ? "started" : action === "end" ? "ended" : "results published"}`);
      fetchElections();
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed");
    }
  };

  if (loading) return <PageLoader label="Loading elections" />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500 dark:text-slate-400">{elections.length} election(s) total</p>
        <button onClick={openCreate} className="btn-primary">
          <FiPlus /> New Election
        </button>
      </div>

      {elections.length === 0 ? (
        <EmptyState
          icon={FiFlag}
          title="No elections yet"
          message="Create your first election to start adding candidates and opening voting."
          action={<button onClick={openCreate} className="btn-primary mt-2"><FiPlus /> Create Election</button>}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {elections.map((e) => (
            <div key={e._id} className="glass-panel p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-display text-lg font-semibold text-ink-900 dark:text-white">{e.title}</h3>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 line-clamp-2">{e.description}</p>
                </div>
                <StatusBadge status={e.status} />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-slate-500 dark:text-slate-400">
                <p>Starts: {new Date(e.startDate).toLocaleString()}</p>
                <p>Ends: {new Date(e.endDate).toLocaleString()}</p>
              </div>

              {e.status === "active" && (
                <div className="mt-3">
                  <CountdownTimer target={e.endDate} compact />
                </div>
              )}

              <div className="mt-5 flex flex-wrap gap-2">
                <button onClick={() => openEdit(e)} className="btn-secondary !px-3 !py-1.5 text-xs">
                  <FiEdit2 size={14} /> Edit
                </button>
                {e.status === "upcoming" && (
                  <button onClick={() => quickAction(e._id, "start")} className="btn-secondary !px-3 !py-1.5 text-xs !text-accent-emerald">
                    <FiPlay size={14} /> Start Now
                  </button>
                )}
                {e.status === "active" && (
                  <button onClick={() => quickAction(e._id, "end")} className="btn-secondary !px-3 !py-1.5 text-xs !text-accent-rose">
                    <FiSquare size={14} /> End Now
                  </button>
                )}
                {e.status === "ended" && !e.resultsPublished && (
                  <button onClick={() => quickAction(e._id, "publish")} className="btn-secondary !px-3 !py-1.5 text-xs !text-brand-500">
                    <FiUpload size={14} /> Publish Results
                  </button>
                )}
                {e.resultsPublished && <span className="badge-active">Results Published</span>}
                <button onClick={() => setConfirmTarget(e)} className="btn-danger !px-3 !py-1.5 text-xs ml-auto">
                  <FiTrash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Election" : "New Election"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-field">Election Title</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input-field"
              placeholder="Student Council Elections 2026"
            />
          </div>
          <div>
            <label className="label-field">Description</label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field resize-none"
              placeholder="Brief description of this election"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-field">Start Date & Time</label>
              <input
                required
                type="datetime-local"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">End Date & Time</label>
              <input
                required
                type="datetime-local"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="input-field"
              />
            </div>
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full">
            {saving ? "Saving..." : editing ? "Save Changes" : "Create Election"}
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!confirmTarget}
        onClose={() => setConfirmTarget(null)}
        onConfirm={handleDelete}
        title="Delete Election"
        message={`This will permanently delete "${confirmTarget?.title}" along with all its candidates and votes. This cannot be undone.`}
        confirmLabel="Delete"
      />
    </div>
  );
};

export default ElectionManagement;
