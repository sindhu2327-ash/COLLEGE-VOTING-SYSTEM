import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiUserCheck, FiUserX, FiUpload } from "react-icons/fi";
import api from "../../api/axios";
import { PageLoader } from "../../components/Loaders";
import Modal from "../../components/Modal";
import { ConfirmDialog, EmptyState } from "../../components/Feedback";

const emptyForm = { usn: "", name: "", email: "", password: "", department: "", yearSemester: "", phone: "" };

const StudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [bulkText, setBulkText] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const fetchStudents = async () => {
    try {
      const { data } = await api.get("/students", { params: { search } });
      setStudents(data.students);
      setTotal(data.total);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load students");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(fetchStudents, 300); // debounce search
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (student) => {
    setEditing(student);
    setForm({ ...student, password: "" });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        const payload = { ...form };
        if (!payload.password) delete payload.password;
        await api.put(`/students/${editing._id}`, payload);
        toast.success("Student updated");
      } else {
        await api.post("/students", form);
        toast.success("Student registered");
      }
      setModalOpen(false);
      fetchStudents();
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const handleBulkSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Expected CSV-like format per line: usn,name,email,password,department,yearSemester
      const students = bulkText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [usn, name, email, password, department, yearSemester] = line.split(",").map((s) => s.trim());
          return { usn, name, email, password, department, yearSemester };
        });

      const { data } = await api.post("/students/bulk", { students });
      toast.success(`${data.created} student(s) registered. ${data.skipped.length} skipped (already exist).`);
      setBulkModalOpen(false);
      setBulkText("");
      fetchStudents();
    } catch (err) {
      toast.error(err.response?.data?.message || "Bulk registration failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/students/${confirmTarget._id}`);
      toast.success("Student removed");
      setConfirmTarget(null);
      fetchStudents();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to remove student");
    }
  };

  const toggleActive = async (student) => {
    try {
      await api.patch(`/students/${student._id}/toggle-active`);
      fetchStudents();
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed");
    }
  };

  if (loading) return <PageLoader label="Loading students" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, USN or email"
            className="input-field pl-10"
          />
        </div>
        <div className="flex gap-2">
          <button onClick={() => setBulkModalOpen(true)} className="btn-secondary">
            <FiUpload /> Bulk Register
          </button>
          <button onClick={openCreate} className="btn-primary">
            <FiPlus /> Add Student
          </button>
        </div>
      </div>

      <p className="text-sm text-slate-500 dark:text-slate-400">{total} student(s) registered</p>

      {students.length === 0 ? (
        <EmptyState icon={FiUserCheck} title="No students found" message="Register eligible students so they can log in and vote." />
      ) : (
        <div className="glass-panel overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/20 dark:border-white/10 text-slate-500 dark:text-slate-400">
                <th className="p-4 font-medium">USN</th>
                <th className="p-4 font-medium">Name</th>
                <th className="p-4 font-medium hidden md:table-cell">Department</th>
                <th className="p-4 font-medium hidden md:table-cell">Year/Sem</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s._id} className="border-b border-white/10 dark:border-white/5 last:border-0">
                  <td className="p-4 font-mono text-xs">{s.usn}</td>
                  <td className="p-4 font-medium text-ink-900 dark:text-white">{s.name}</td>
                  <td className="p-4 hidden md:table-cell text-slate-500 dark:text-slate-400">{s.department}</td>
                  <td className="p-4 hidden md:table-cell text-slate-500 dark:text-slate-400">{s.yearSemester}</td>
                  <td className="p-4">
                    <button onClick={() => toggleActive(s)}>
                      {s.isActive ? (
                        <span className="badge-active"><FiUserCheck size={12} /> Active</span>
                      ) : (
                        <span className="badge bg-accent-rose/15 text-accent-rose"><FiUserX size={12} /> Disabled</span>
                      )}
                    </button>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => openEdit(s)} className="rounded-lg p-2 text-brand-500 hover:bg-brand-500/10">
                        <FiEdit2 size={14} />
                      </button>
                      <button onClick={() => setConfirmTarget(s)} className="rounded-lg p-2 text-accent-rose hover:bg-accent-rose/10">
                        <FiTrash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Student" : "Register Student"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-field">USN / Student ID</label>
              <input required value={form.usn} onChange={(e) => setForm({ ...form, usn: e.target.value })} className="input-field uppercase" />
            </div>
            <div>
              <label className="label-field">Full Name</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-field">Email</label>
              <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-field">{editing ? "New Password (optional)" : "Password"}</label>
              <input required={!editing} type="text" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input-field" placeholder={editing ? "Leave blank to keep unchanged" : ""} />
            </div>
            <div>
              <label className="label-field">Department</label>
              <input required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-field">Year / Semester</label>
              <input required value={form.yearSemester} onChange={(e) => setForm({ ...form, yearSemester: e.target.value })} className="input-field" />
            </div>
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full">
            {saving ? "Saving..." : editing ? "Save Changes" : "Register Student"}
          </button>
        </form>
      </Modal>

      <Modal open={bulkModalOpen} onClose={() => setBulkModalOpen(false)} title="Bulk Register Students" size="lg">
        <form onSubmit={handleBulkSubmit} className="space-y-4">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            One student per line, comma-separated:
            <br />
            <code className="text-xs">usn, name, email, password, department, yearSemester</code>
          </p>
          <textarea
            required
            rows={8}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            className="input-field resize-none font-mono text-xs"
            placeholder={"1XX21CS001, Jane Doe, jane@college.edu, Pass@123, CSE, 6th Sem\n1XX21CS002, John Roe, john@college.edu, Pass@123, CSE, 6th Sem"}
          />
          <button type="submit" disabled={saving} className="btn-primary w-full">
            {saving ? "Registering..." : "Register All"}
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!confirmTarget}
        onClose={() => setConfirmTarget(null)}
        onConfirm={handleDelete}
        title="Remove Student"
        message={`Remove "${confirmTarget?.name}" from the system? This cannot be undone.`}
        confirmLabel="Remove"
      />
    </div>
  );
};

export default StudentManagement;
