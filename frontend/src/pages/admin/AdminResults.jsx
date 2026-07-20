import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiDownload, FiFileText, FiAward, FiBarChart2 } from "react-icons/fi";
import api from "../../api/axios";
import { PageLoader } from "../../components/Loaders";
import { EmptyState } from "../../components/Feedback";
import { CandidateResultsBarChart } from "../../components/Charts";

const AdminResults = () => {
  const [elections, setElections] = useState([]);
  const [selected, setSelected] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [resultsLoading, setResultsLoading] = useState(false);

  useEffect(() => {
    const fetchElections = async () => {
      try {
        const { data } = await api.get("/elections");
        setElections(data.elections);
        if (data.elections.length) setSelected(data.elections[0]._id);
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to load elections");
      } finally {
        setLoading(false);
      }
    };
    fetchElections();
  }, []);

  useEffect(() => {
    if (!selected) return;
    const fetchResults = async () => {
      setResultsLoading(true);
      try {
        const { data } = await api.get(`/results/${selected}`);
        setResults(data);
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to load results");
        setResults(null);
      } finally {
        setResultsLoading(false);
      }
    };
    fetchResults();
  }, [selected]);

  const handleExport = async (type) => {
    try {
      const res = await api.get(`/results/${selected}/export/${type}`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      const electionTitle = elections.find((e) => e._id === selected)?.title || "results";
      link.setAttribute("download", `${electionTitle.replace(/\s+/g, "_")}.${type === "pdf" ? "pdf" : "xlsx"}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success(`${type.toUpperCase()} exported`);
    } catch (err) {
      toast.error("Export failed");
    }
  };

  if (loading) return <PageLoader label="Loading results" />;

  if (elections.length === 0) {
    return <EmptyState icon={FiBarChart2} title="No elections yet" message="Results will appear here once you create an election." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <select value={selected} onChange={(e) => setSelected(e.target.value)} className="input-field sm:max-w-xs">
          {elections.map((e) => (
            <option key={e._id} value={e._id}>{e.title}</option>
          ))}
        </select>
        <div className="flex gap-2">
          <button onClick={() => handleExport("pdf")} className="btn-secondary">
            <FiFileText /> Export PDF
          </button>
          <button onClick={() => handleExport("excel")} className="btn-secondary">
            <FiDownload /> Export Excel
          </button>
        </div>
      </div>

      {resultsLoading ? (
        <PageLoader label="Loading results" />
      ) : !results ? (
        <EmptyState icon={FiBarChart2} title="No results available" />
      ) : (
        <>
          <div className="glass-panel p-6">
            <p className="text-sm text-slate-500 dark:text-slate-400">Total Votes Cast</p>
            <p className="font-display text-3xl font-bold text-ink-900 dark:text-white">{results.totalVotes}</p>
          </div>

          {Object.entries(results.results).map(([position, candidates]) => {
            const sorted = [...candidates].sort((a, b) => b.voteCount - a.voteCount);
            const winner = sorted[0];
            return (
              <div key={position} className="glass-panel p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-display text-lg font-semibold text-ink-900 dark:text-white">{position}</h3>
                  {winner && winner.voteCount > 0 && (
                    <span className="badge bg-accent-gold/15 text-accent-gold">
                      <FiAward size={12} /> {winner.name} leading
                    </span>
                  )}
                </div>
                <CandidateResultsBarChart candidates={sorted} />
              </div>
            );
          })}
        </>
      )}
    </div>
  );
};

export default AdminResults;
