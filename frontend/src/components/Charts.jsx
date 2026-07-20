import { useMemo } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";
import { useTheme } from "../context/ThemeContext";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend, PointElement, LineElement);

const PALETTE = ["#6366F1", "#8B5CF6", "#22D3EE", "#10B981", "#F0B429", "#FB7185", "#4F46E5"];

export const VotesBarChart = ({ data }) => {
  const { theme } = useTheme();
  const textColor = theme === "dark" ? "#CBD5E1" : "#334155";

  const chartData = useMemo(
    () => ({
      labels: data.map((d) => d.title),
      datasets: [
        {
          label: "Votes",
          data: data.map((d) => d.count),
          backgroundColor: PALETTE[0],
          borderRadius: 8,
          maxBarThickness: 48,
        },
      ],
    }),
    [data]
  );

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { color: textColor }, grid: { display: false } },
      y: { ticks: { color: textColor }, grid: { color: theme === "dark" ? "#ffffff15" : "#00000010" } },
    },
  };

  if (!data.length) return <EmptyChart />;
  return (
    <div style={{ height: 280 }}>
      <Bar data={chartData} options={options} />
    </div>
  );
};

export const DepartmentDoughnut = ({ data }) => {
  const { theme } = useTheme();
  const textColor = theme === "dark" ? "#CBD5E1" : "#334155";

  const chartData = useMemo(
    () => ({
      labels: data.map((d) => d.department),
      datasets: [
        {
          data: data.map((d) => d.count),
          backgroundColor: PALETTE,
          borderWidth: 0,
        },
      ],
    }),
    [data]
  );

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "bottom", labels: { color: textColor, boxWidth: 12, padding: 16 } },
    },
    cutout: "65%",
  };

  if (!data.length) return <EmptyChart />;
  return (
    <div style={{ height: 280 }}>
      <Doughnut data={chartData} options={options} />
    </div>
  );
};

export const CandidateResultsBarChart = ({ candidates }) => {
  const { theme } = useTheme();
  const textColor = theme === "dark" ? "#CBD5E1" : "#334155";

  const chartData = useMemo(
    () => ({
      labels: candidates.map((c) => c.name),
      datasets: [
        {
          label: "Votes",
          data: candidates.map((c) => c.voteCount),
          backgroundColor: candidates.map((_, i) => (i === 0 ? "#F0B429" : PALETTE[(i + 1) % PALETTE.length])),
          borderRadius: 8,
        },
      ],
    }),
    [candidates]
  );

  const options = {
    indexAxis: "y",
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { color: textColor }, grid: { color: theme === "dark" ? "#ffffff15" : "#00000010" } },
      y: { ticks: { color: textColor }, grid: { display: false } },
    },
  };

  return (
    <div style={{ height: Math.max(160, candidates.length * 50) }}>
      <Bar data={chartData} options={options} />
    </div>
  );
};

const EmptyChart = () => (
  <div className="flex h-[280px] items-center justify-center text-sm text-slate-400">No data yet</div>
);
