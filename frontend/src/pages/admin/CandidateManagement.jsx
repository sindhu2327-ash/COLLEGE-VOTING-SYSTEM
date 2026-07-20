import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiPlus, FiEdit2, FiTrash2, FiUsers, FiUpload } from "react-icons/fi";
import api from "../../api/axios";
import { PageLoader } from "../../components/Loaders";
import Modal from "../../components/Modal";
import { ConfirmDialog, EmptyState } from "../../components/Feedback";
import CandidateCard from "../../components/CandidateCard";
import { resolveFileUrl } from "../../utils/resolveFileUrl";

const emptyForm = {
  election: "",
  name: "",
  department: "",
  yearSemester: "",
  position: "",
  symbol: "",
  manifesto: "",
  contactEmail: "",
};

const CandidateManagement = () => {
  const [candidates, setCandidates] = useState([]);
  const [elections, setElections] = useState([]);
  const [filterElection, setFilterElection] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const fetchAll = async () => {
    try {
      const [candRes, elecRes] = await Promise.all([
        api.get("/candidates", { params: filterElection ? { election: filterElection } : {} }),
        api.get("/elections"),
      ]);
      setCandidates(candRes.data.candidates);
      setElections(elecRes.data.elections);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load candidates");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterElection]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, election: filterElection || elections[0]?._id || "" });
    setPhotoFile(null);
    setPhotoPreview("");
    setModalOpen(true);
  };

  const openEdit = (candidate) => {
    setEditing(candidate);
    setForm({
      election: candidate.election?._id || candidate.election,
      name: candidate.name,
      department: candidate.department,
      yearSemester: candidate.yearSemester,
      position: candidate.position,
      symbol: candidate.symbol || "",
      manifesto: candidate.manifesto,
      contactEmail: candidate.contactEmail || "",
    });
    setPhotoFile(null);
    setPhotoPreview(candidate.photo ? resolveFileUrl(candidate.photo) : "");
    setModalOpen(true);
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (photoFile) fd.append("photo", photoFile);

      if (editing) {
        await api.put(`/candidates/${editing._id}`, fd, { headers: { "Content-Type": "multipart/form-data" } });
        toast.success("Candidate updated");
      } else {
        await api.post("/candidates", fd, { headers: { "Content-Type": "multipart/form-data" } });
        toast.success("Candidate added");
      }
      setModalOpen(false);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/candidates/${confirmTarget._id}`);
      toast.success("Candidate removed");
      setConfirmTarget(null);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to remove candidate");
    }
  };

  if (loading) return <PageLoader label="Loading candidates" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <select
          value={filterElection}
          onChange={(e) => setFilterElection(e.target.value)}
          className="input-field sm:max-w-xs"
        >
          <option value="">All Elections</option>
          {elections.map((e) => (
            <option key={e._id} value={e._id}>{e.title}</option>
          ))}
        </select>
        <button onClick={openCreate} disabled={elections.length === 0} className="btn-primary">
          <FiPlus /> Add Candidate
        </button>
      </div>

      {elections.length === 0 ? (
        <EmptyState icon={FiUsers} title="Create an election first" message="You need at least one election before adding candidates." />
      ) : candidates.length === 0 ? (
        <EmptyState icon={FiUsers} title="No candidates yet" message="Add candidates to get this election ready for voting." />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {candidates.map((c) => (
            <div key={c._id} className="relative">
              <CandidateCard candidate={c} />
              <div className="mt-2 flex gap-2">
                <button onClick={() => openEdit(c)} className="btn-secondary flex-1 !py-1.5 text-xs">
                  <FiEdit2 size={14} /> Edit
                </button>
                <button onClick={() => setConfirmTarget(c)} className="btn-danger !py-1.5 !px-3 text-xs">
                  <FiTrash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Candidate" : "Add Candidate"} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-2xl bg-brand-gradient">
              {photoPreview ? (
                <img src={photoPreview} alt="Preview" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-white"><FiUsers size={24} /></div>
              )}
            </div>
            <label className="btn-secondary cursor-pointer text-sm">
              <FiUpload /> Upload Photo
              <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
            </label>
          </div>

          <div>
            <label className="label-field">Election</label>
            <select
              required
              value={form.election}
              onChange={(e) => setForm({ ...form, election: e.target.value })}
              className="input-field"
            >
              <option value="" disabled>Select election</option>
              {elections.map((e) => (
                <option key={e._id} value={e._id}>{e.title}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-field">Full Name</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-field">Position</label>
              <input required placeholder="President, Secretary..." value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-field">Department</label>
              <input required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-field">Year / Semester</label>
              <input required value={form.yearSemester} onChange={(e) => setForm({ ...form, yearSemester: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-field">Election Symbol (emoji or text)</label>
              <input value={form.symbol} onChange={(e) => setForm({ ...form, symbol: e.target.value })} className="input-field" placeholder="🌟" />
            </div>
            <div>
              <label className="label-field">Contact Email (optional)</label>
              <input type="email" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} className="input-field" />
            </div>
          </div>

          <div>
            <label className="label-field">Manifesto</label>
            <textarea
              required
              rows={4}
              maxLength={3000}
              value={form.manifesto}
              onChange={(e) => setForm({ ...form, manifesto: e.target.value })}
              className="input-field resize-none"
              placeholder="What will this candidate do if elected?"
            />
          </div>

          <button type="submit" disabled={saving} className="btn-primary w-full">
            {saving ? "Saving..." : editing ? "Save Changes" : "Add Candidate"}
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!confirmTarget}
        onClose={() => setConfirmTarget(null)}
        onConfirm={handleDelete}
        title="Remove Candidate"
        message={`Remove "${confirmTarget?.name}" from the election? This cannot be undone.`}
        confirmLabel="Remove"
      />
    </div>
  );
};

export default CandidateManagement;
