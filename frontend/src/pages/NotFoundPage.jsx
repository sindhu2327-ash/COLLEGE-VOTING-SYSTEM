import { Link } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import AnimatedBackground from "../components/AnimatedBackground";
import BallotSeal from "../components/BallotSeal";

const NotFoundPage = () => (
  <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
    <AnimatedBackground />
    <BallotSeal size={64} className="opacity-40" />
    <h1 className="mt-6 font-display text-6xl font-extrabold text-ink-900 dark:text-white">404</h1>
    <p className="mt-2 text-lg font-medium text-slate-600 dark:text-slate-300">Page not found</p>
    <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
      The page you're looking for doesn't exist or may have been moved.
    </p>
    <Link to="/" className="btn-primary mt-8">
      <FiArrowLeft /> Back to Home
    </Link>
  </div>
);

export default NotFoundPage;
