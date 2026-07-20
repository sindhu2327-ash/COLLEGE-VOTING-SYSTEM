const StatusBadge = ({ status }) => {
  const config = {
    active: { label: "Active", className: "badge-active" },
    upcoming: { label: "Upcoming", className: "badge-upcoming" },
    ended: { label: "Ended", className: "badge-ended" },
  };
  const { label, className } = config[status] || config.upcoming;

  return (
    <span className={className}>
      <span className={`h-1.5 w-1.5 rounded-full ${status === "active" ? "bg-accent-emerald animate-pulse" : "bg-current"}`} />
      {label}
    </span>
  );
};

export default StatusBadge;
