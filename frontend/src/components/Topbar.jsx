import { useState } from "react";
import { FiMenu, FiSun, FiMoon, FiLogOut, FiChevronDown } from "react-icons/fi";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const Topbar = ({ onMenuClick, title }) => {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="glass sticky top-0 z-20 flex items-center justify-between px-4 py-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-600 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-white/10 lg:hidden"
          aria-label="Open menu"
        >
          <FiMenu size={20} />
        </button>
        <h1 className="font-display text-lg font-semibold text-ink-900 dark:text-white sm:text-xl">{title}</h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <button
          onClick={toggleTheme}
          className="rounded-full p-2.5 text-slate-600 dark:text-slate-300 transition-colors hover:bg-white/50 dark:hover:bg-white/10"
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {theme === "dark" ? <FiSun size={18} /> : <FiMoon size={18} />}
        </button>

        <div className="relative">
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-white/50 dark:hover:bg-white/10"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-gradient text-sm font-bold text-white">
              {user?.name?.charAt(0) || "U"}
            </div>
            <span className="hidden text-sm font-medium text-ink-900 dark:text-white sm:block">{user?.name}</span>
            <FiChevronDown size={14} className="hidden text-slate-400 sm:block" />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="glass-panel absolute right-0 z-20 mt-2 w-48 p-2 animate-fade-in">
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-accent-rose hover:bg-accent-rose/10"
                >
                  <FiLogOut size={16} /> Logout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;
