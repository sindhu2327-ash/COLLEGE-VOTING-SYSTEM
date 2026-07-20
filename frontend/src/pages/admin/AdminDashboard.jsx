import { useEffect, useState } from "react";
import { FiUsers, FiFlag, FiCheckSquare, FiTrendingUp, FiActivity } from "react-icons/fi";
import api from "../../api/axios";
import StatCard from "../../components/StatCard";
import { SkeletonCard } from "../../components/Loaders";
import { VotesBarChart, DepartmentDoughnut } from "../../components/Charts";
import StatusBadge from "../../components/StatusBadge";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await api.get("/dashboard/admin");
        setData(data);
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  const { stats, charts, recentElections } = data;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard icon={FiUsers} label="Total Students" value={stats.totalStudents} tint="brand" />
        <StatCard icon={FiFlag} label="Total Candidates" value={stats.totalCandidates} tint="violet" />
        <StatCard icon={FiActivity} label="Active Elections" value={stats.activeElections} tint="emerald" />
        <StatCard icon={FiCheckSquare} label="Votes Cast" value={stats.totalVotes} tint="cyan" />
        <StatCard icon={FiTrendingUp} label="Turnout" value={stats.votingPercentage} suffix="%" tint="gold" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="glass-panel p-6 lg:col-span-2">
          <h3 className="mb-4 font-display text-lg font-semibold text-ink-900 dark:text-white">Votes per Election</h3>
          <VotesBarChart data={charts.votesPerElection} />
        </div>
        <div className="glass-panel p-6">
          <h3 className="mb-4 font-display text-lg font-semibold text-ink-900 dark:text-white">Students by Department</h3>
          <DepartmentDoughnut data={charts.studentsByDepartment} />
        </div>
      </div>

      <div className="glass-panel p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-ink-900 dark:text-white">Recent Elections</h3>
          <Link to="/admin/elections" className="text-sm font-semibold text-brand-500 hover:underline">
            View all →
          </Link>
        </div>
        {recentElections.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">No elections created yet.</p>
        ) : (
          <div className="space-y-3">
            {recentElections.map((e) => (
              <div
                key={e._id}
                className="flex flex-col gap-2 rounded-xl border border-white/30 dark:border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium text-ink-900 dark:text-white">{e.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {new Date(e.startDate).toLocaleDateString()} — {new Date(e.endDate).toLocaleDateString()}
                  </p>
                </div>
                <StatusBadge status={e.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
