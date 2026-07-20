import { Link } from "react-router-dom";
import BallotSeal from "./BallotSeal";

const Footer = () => (
  <footer className="border-t border-white/20 dark:border-white/10 px-4 py-10 sm:px-8">
    <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
      <div className="flex items-center gap-2.5">
        <BallotSeal size={28} />
        <span className="font-display font-semibold text-ink-900 dark:text-white">CampusVote</span>
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        © {new Date().getFullYear()} CampusVote. Built for transparent student council elections.
      </p>
      <div className="flex gap-5 text-sm text-slate-500 dark:text-slate-400">
        <Link to="/about" className="hover:text-brand-500">About</Link>
        <Link to="/contact" className="hover:text-brand-500">Contact</Link>
      </div>
    </div>
  </footer>
);

export default Footer;
