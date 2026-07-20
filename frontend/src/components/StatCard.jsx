// Displays a single dashboard metric inside a glass card, with an icon
// badge tinted to match the metric's "meaning" (e.g. emerald for votes cast).
const StatCard = ({ icon: Icon, label, value, tint = "brand", suffix = "" }) => {
  const tints = {
    brand: "bg-brand-500/15 text-brand-500",
    violet: "bg-accent-violet/15 text-accent-violet",
    cyan: "bg-accent-cyan/15 text-accent-cyan",
    emerald: "bg-accent-emerald/15 text-accent-emerald",
    gold: "bg-accent-gold/15 text-accent-gold",
  };

  return (
    <div className="glass-panel group p-5 transition-transform duration-200 hover:-translate-y-1">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-2 font-display text-3xl font-bold text-ink-900 dark:text-white">
            {value}
            {suffix}
          </p>
        </div>
        <div className={`rounded-2xl p-3 ${tints[tint]}`}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
};

export default StatCard;
