import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiAward, FiBarChart2, FiLock } from "react-icons/fi";
import api from "../../api/axios";
import { PageLoader } from "../../components/Loaders";
import { EmptyState } from "../../components/Feedback";
import { CandidateResultsBarChart } from "../../components/Charts";

const StudentResults = () => {
  const [elections, setElections] = useState([]);
  const [selected, setSelected] = useState("");
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchElections = async () => {
      try {
        const { data } = await api.get("/dashboard/student");
        const ended = data.elections.filter((e) => e.status === "ended");
        setElections(ended);
        if (ended.length) setSelected(ended[0].id);
      } catch (err) {
        toast.error("Failed to load elections");
      } finally {
        setLoading(false);
      }
    };
    fetchElections();
  }, []);

  useEffect(() => {
    if (!selected) return;
    const fetchResults = async () => {
      setError("");
      setResults(null);
      try {
        const { data } = await api.get(`/results/${selected}`);
        setResults(data);
      } catch (err) {
        setError(err.response?.data?.message || "Results not available");
      }
    };
    fetchResults();
  }, [selected]);

  if (loading) return <PageLoader label="Loading results" />;

  if (elections.length === 0) {
    return <EmptyState icon={FiBarChart2} title="No results yet" message="Results appear here once an election ends and is published." />;
  }

  return (
    <div className="space-y-6">
      <select value={selected} onChange={(e) => setSelected(e.target.value)} className="input-field sm:max-w-xs">
        {elections.map((e) => (
          <option key={e.id} value={e.id}>{e.title}</option>
        ))}
      </select>

      {error ? (
        <EmptyState icon={FiLock} title="Results not available yet" message={error} />
      ) : !results ? (
        <PageLoader label="Loading results" />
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
                      <FiAward size={12} /> {winner.name} won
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

export default StudentResults;
