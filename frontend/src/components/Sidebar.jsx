import { NavLink } from "react-router-dom";
import BallotSeal from "./BallotSeal";

// role-specific nav item sets keep this one component usable for both dashboards
const adminLinks = [
  { to: "/admin/dashboard", label: "Dashboard", icon: "FiGrid" },
  { to: "/admin/elections", label: "Elections", icon: "FiFlag" },
  { to: "/admin/candidates", label: "Candidates", icon: "FiUsers" },
  { to: "/admin/students", label: "Students", icon: "FiUserCheck" },
  { to: "/admin/results", label: "Results", icon: "FiBarChart2" },
  { to: "/admin/settings", label: "Settings", icon: "FiSettings" },
];

const studentLinks = [
  { to: "/student/dashboard", label: "Dashboard", icon: "FiGrid" },
  { to: "/student/vote", label: "Vote", icon: "FiCheckSquare" },
  { to: "/student/results", label: "Results", icon: "FiBarChart2" },
  { to: "/student/profile", label: "Profile", icon: "FiUser" },
];

import { FiGrid, FiFlag, FiUsers, FiUserCheck, FiBarChart2, FiSettings, FiCheckSquare, FiUser, FiX } from "react-icons/fi";

const iconMap = { FiGrid, FiFlag, FiUsers, FiUserCheck, FiBarChart2, FiSettings, FiCheckSquare, FiUser };

const Sidebar = ({ role, open, onClose }) => {
  const links = role === "student" ? studentLinks : adminLinks;

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div className="fixed inset-0 z-30 bg-ink-950/50 backdrop-blur-sm lg:hidden" onClick={onClose} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform glass border-r border-white/20 dark:border-white/10 transition-transform duration-300 lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <div className="flex items-center gap-2.5">
            <BallotSeal size={32} />
            <span className="font-display text-lg font-bold text-ink-900 dark:text-white">CampusVote</span>
          </div>
          <button className="lg:hidden" onClick={onClose} aria-label="Close menu">
            <FiX size={20} />
          </button>
        </div>

        <nav className="mt-4 flex flex-col gap-1 px-3">
          {links.map((link) => {
            const Icon = iconMap[link.icon];
            return (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-brand-gradient text-white shadow-glow"
                      : "text-slate-600 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-white/10"
                  }`
                }
              >
                <Icon size={18} />
                {link.label}
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
