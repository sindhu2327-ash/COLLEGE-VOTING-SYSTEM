// The signature mark for the product: a "ballot seal" — a checkmark
// stamped inside a circular seal, echoing an official election stamp.
// Reused in the navbar, login cards, vote-confirmation moment, and favicon.
const BallotSeal = ({ size = 40, animated = false, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    className={`${animated ? "animate-stamp" : ""} ${className}`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="seal-grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#6366F1" />
        <stop offset="100%" stopColor="#22D3EE" />
      </linearGradient>
    </defs>
    <circle cx="32" cy="32" r="30" fill="url(#seal-grad)" />
    <circle cx="32" cy="32" r="30" fill="none" stroke="white" strokeOpacity="0.3" strokeWidth="1.5" strokeDasharray="2 4" />
    <path
      d="M20 33l8 8 16-18"
      stroke="white"
      strokeWidth="5"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default BallotSeal;
