export const Spinner = ({ size = 24, className = "" }) => (
  <div
    className={`animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
    style={{ width: size, height: size }}
    role="status"
    aria-label="Loading"
  />
);

// Full-page loading state, used while dashboards fetch initial data
export const PageLoader = ({ label = "Loading" }) => (
  <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-brand-500">
    <Spinner size={40} />
    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}…</p>
  </div>
);

// Skeleton card placeholder for stat cards / list items while data loads
export const SkeletonCard = ({ className = "" }) => (
  <div className={`glass-panel animate-pulse p-6 ${className}`}>
    <div className="mb-3 h-4 w-1/2 rounded bg-slate-300/50 dark:bg-white/10" />
    <div className="h-8 w-1/3 rounded bg-slate-300/50 dark:bg-white/10" />
  </div>
);
