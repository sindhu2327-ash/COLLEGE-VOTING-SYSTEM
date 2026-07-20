import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FiMenu, FiX, FiSun, FiMoon } from "react-icons/fi";
import BallotSeal from "./BallotSeal";
import { useTheme } from "../context/ThemeContext";

const links = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

const PublicNavbar = () => {
  const [open, setOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  return (
    <nav className="glass sticky top-0 z-40 px-4 py-3 sm:px-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <BallotSeal size={34} />
          <span className="font-display text-lg font-bold text-ink-900 dark:text-white">CampusVote</span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={`text-sm font-medium transition-colors ${
                location.pathname === l.to
                  ? "text-brand-500"
                  : "text-slate-600 dark:text-slate-300 hover:text-brand-500"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <button
            onClick={toggleTheme}
            className="rounded-full p-2.5 text-slate-600 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-white/10"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <FiSun size={18} /> : <FiMoon size={18} />}
          </button>
          <Link to="/student/login" className="btn-secondary !px-4 !py-2 text-sm">
            Student Login
          </Link>
          <Link to="/admin/login" className="btn-primary !px-4 !py-2 text-sm">
            Admin Login
          </Link>
        </div>

        <button className="md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
          {open ? <FiX size={22} /> : <FiMenu size={22} />}
        </button>
      </div>

      {open && (
        <div className="mt-4 flex flex-col gap-3 md:hidden animate-slide-up">
          {links.map((l) => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="text-sm font-medium text-slate-600 dark:text-slate-300">
              {l.label}
            </Link>
          ))}
          <div className="flex gap-3 pt-2">
            <Link to="/student/login" className="btn-secondary flex-1 text-sm">Student</Link>
            <Link to="/admin/login" className="btn-primary flex-1 text-sm">Admin</Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default PublicNavbar;
