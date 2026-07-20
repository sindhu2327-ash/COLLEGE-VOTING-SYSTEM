import { FiMail } from "react-icons/fi";
import { resolveFileUrl } from "../utils/resolveFileUrl";

// Displays one candidate's profile. When `selectable` is true, the whole
// card acts as a radio-style selector for the voting page.
const CandidateCard = ({ candidate, selectable = false, selected = false, onSelect, onViewManifesto }) => {
  return (
    <div
      role={selectable ? "radio" : undefined}
      aria-checked={selectable ? selected : undefined}
      tabIndex={selectable ? 0 : undefined}
      onClick={selectable ? () => onSelect(candidate) : undefined}
      onKeyDown={
        selectable
          ? (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onSelect(candidate))
          : undefined
      }
      className={`glass-panel group relative overflow-hidden p-5 transition-all duration-200 ${
        selectable ? "cursor-pointer hover:-translate-y-1 hover:shadow-glow" : ""
      } ${selected ? "ring-2 ring-brand-500 shadow-glow" : ""}`}
    >
      {selected && (
        <div className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-brand-gradient text-white text-xs font-bold">
          ✓
        </div>
      )}

      <div className="flex items-start gap-4">
        <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-2xl bg-brand-gradient">
          {candidate.photo ? (
            <img src={resolveFileUrl(candidate.photo)} alt={candidate.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center font-display text-xl font-bold text-white">
              {candidate.name?.charAt(0)}
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-lg font-semibold text-ink-900 dark:text-white">
            {candidate.name}
          </h3>
          <p className="text-sm text-brand-500 font-medium">{candidate.position}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {candidate.department} • {candidate.yearSemester}
          </p>
        </div>
        {candidate.symbol && (
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-white/50 dark:bg-white/5 text-xl">
            {candidate.symbol}
          </div>
        )}
      </div>

      <p className="mt-4 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{candidate.manifesto}</p>

      <div className="mt-4 flex items-center justify-between">
        {candidate.contactEmail ? (
          <span className="flex items-center gap-1 text-xs text-slate-400">
            <FiMail /> {candidate.contactEmail}
          </span>
        ) : (
          <span />
        )}
        {onViewManifesto && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onViewManifesto(candidate);
            }}
            className="text-xs font-semibold text-brand-500 hover:underline"
          >
            Read full manifesto →
          </button>
        )}
      </div>
    </div>
  );
};

export default CandidateCard;
