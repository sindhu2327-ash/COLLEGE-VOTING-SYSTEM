import { useEffect, useState } from "react";

const getTimeParts = (target) => {
  const diff = Math.max(0, new Date(target).getTime() - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    done: diff <= 0,
  };
};

// Live countdown to a target date. Calls onComplete once when it reaches zero
// (e.g. to auto-refresh election status without a full page reload).
const CountdownTimer = ({ target, label = "", onComplete, compact = false }) => {
  const [time, setTime] = useState(() => getTimeParts(target));

  useEffect(() => {
    const interval = setInterval(() => {
      const next = getTimeParts(target);
      setTime(next);
      if (next.done) {
        clearInterval(interval);
        onComplete && onComplete();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [target, onComplete]);

  if (time.done) {
    return <span className="text-sm font-semibold text-accent-rose">Time's up</span>;
  }

  if (compact) {
    return (
      <span className="font-mono text-sm font-semibold text-brand-500">
        {time.days > 0 && `${time.days}d `}
        {String(time.hours).padStart(2, "0")}:{String(time.minutes).padStart(2, "0")}:
        {String(time.seconds).padStart(2, "0")}
      </span>
    );
  }

  const units = [
    { value: time.days, label: "Days" },
    { value: time.hours, label: "Hrs" },
    { value: time.minutes, label: "Min" },
    { value: time.seconds, label: "Sec" },
  ];

  return (
    <div>
      {label && <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>}
      <div className="flex gap-2">
        {units.map((u) => (
          <div key={u.label} className="glass rounded-xl px-3 py-2 text-center min-w-[56px]">
            <p className="font-display text-xl font-bold text-ink-900 dark:text-white tabular-nums">
              {String(u.value).padStart(2, "0")}
            </p>
            <p className="text-[10px] uppercase tracking-wide text-slate-500 dark:text-slate-400">{u.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CountdownTimer;
