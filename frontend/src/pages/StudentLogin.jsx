import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FiHash, FiLock, FiEye, FiEyeOff, FiArrowLeft } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import AnimatedBackground from "../components/AnimatedBackground";
import BallotSeal from "../components/BallotSeal";
import { Spinner } from "../components/Loaders";

const StudentLogin = () => {
  const { studentLogin, loading } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ usn: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const user = await studentLogin(form.usn, form.password);
      toast.success(`Welcome, ${user.name}!`);
      navigate("/student/dashboard");
    } catch (err) {
      const msg = err.response?.data?.message || "Login failed. Please try again.";
      setError(msg);
      toast.error(msg);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <AnimatedBackground />
      <div className="w-full max-w-md animate-slide-up">
        <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-brand-500">
          <FiArrowLeft /> Back to home
        </Link>

        <div className="glass-panel p-8">
          <div className="mb-6 flex flex-col items-center text-center">
            <BallotSeal size={56} />
            <h1 className="mt-4 font-display text-2xl font-bold text-ink-900 dark:text-white">Student Login</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Log in with your USN to vote</p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-accent-rose/10 px-4 py-3 text-sm text-accent-rose">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="usn" className="label-field">USN / Student ID</label>
              <div className="relative">
                <FiHash className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="usn"
                  type="text"
                  required
                  autoComplete="username"
                  value={form.usn}
                  onChange={(e) => setForm({ ...form, usn: e.target.value })}
                  className="input-field pl-10 uppercase"
                  placeholder="1XX21CS001"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="label-field">Password</label>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="input-field pl-10 pr-10"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? <Spinner size={18} /> : "Sign In"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Login credentials are issued by your college admin.{" "}
            <Link to="/contact" className="font-semibold text-brand-500 hover:underline">
              Need help?
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default StudentLogin;
