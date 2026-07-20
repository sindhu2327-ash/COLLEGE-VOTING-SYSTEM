import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { FiCheckCircle, FiClock, FiArrowRight, FiFlag } from "react-icons/fi";
import api from "../../api/axios";
import { PageLoader } from "../../components/Loaders";
import { EmptyState } from "../../components/Feedback";
import StatusBadge from "../../components/StatusBadge";
import CountdownTimer from "../../components/CountdownTimer";
import { useAuth } from "../../context/AuthContext";

const StudentDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const { data } = await api.get("/dashboard/student");
      setData(data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) return <PageLoader label="Loading your dashboard" />;

  const { elections } = data;
  const activeElections = elections.filter((e) => e.status === "active");

  return (
    <div className="space-y-6">
      <div className="glass-panel bg-brand-gradient p-6 text-white">
        <h2 className="font-display text-2xl font-bold">Welcome back, {user?.name?.split(" ")[0]} 👋</h2>
        <p className="mt-1 text-white/80">
          {activeElections.length > 0
            ? `You have ${activeElections.length} active election${activeElections.length > 1 ? "s" : ""} waiting for your vote.`
            : "No elections are active right now. Check back soon."}
        </p>
      </div>

      {elections.length === 0 ? (
        <EmptyState icon={FiFlag} title="No elections yet" message="Your college hasn't set up any elections." />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {elections.map((e) => (
            <div key={e.id} className="glass-panel p-6">
              <div className="flex items-start justify-between">
                <h3 className="font-display text-lg font-semibold text-ink-900 dark:text-white">{e.title}</h3>
                <StatusBadge status={e.status} />
              </div>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 line-clamp-2">{e.description}</p>

              {e.status === "active" && (
                <div className="mt-4">
                  <CountdownTimer target={e.endDate} label="Voting closes in" onComplete={fetchData} />
                </div>
              )}

              {e.status === "active" && e.totalPositions > 1 && (
                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>{e.votedPositionsCount}/{e.totalPositions} positions voted</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/60 dark:bg-white/10">
                    <div
                      className="h-full rounded-full bg-brand-gradient transition-all"
                      style={{ width: `${e.totalPositions ? (e.votedPositionsCount / e.totalPositions) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="mt-4 flex items-center justify-between">
                {e.hasVoted ? (
                  <span className="flex items-center gap-1.5 text-sm font-medium text-accent-emerald">
                    <FiCheckCircle /> You voted
                  </span>
                ) : e.status === "active" ? (
                  <span className="flex items-center gap-1.5 text-sm font-medium text-accent-gold">
                    <FiClock /> {e.votedPositionsCount > 0 ? "Partially voted" : "Not voted yet"}
                  </span>
                ) : (
                  <span className="text-sm text-slate-400">{e.status === "upcoming" ? "Not started" : "Voting closed"}</span>
                )}

                {e.status === "active" && !e.hasVoted && (
                  <Link to="/student/vote" state={{ electionId: e.id }} className="btn-primary !px-4 !py-2 text-sm">
                    {e.votedPositionsCount > 0 ? "Continue Voting" : "Vote Now"} <FiArrowRight />
                  </Link>
                )}
                {e.status === "ended" && e.resultsPublished && (
                  <Link to="/student/results" state={{ electionId: e.id }} className="text-sm font-semibold text-brand-500 hover:underline">
                    View Results →
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
