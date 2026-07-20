import { Link } from "react-router-dom";
import { FiShield, FiBarChart2, FiClock, FiUserCheck, FiArrowRight, FiCheckCircle } from "react-icons/fi";
import PublicNavbar from "../components/PublicNavbar";
import Footer from "../components/Footer";
import AnimatedBackground from "../components/AnimatedBackground";
import BallotSeal from "../components/BallotSeal";

const features = [
  {
    icon: FiShield,
    title: "Secure by Design",
    desc: "JWT authentication, bcrypt password hashing, and anonymized vote storage keep every ballot private and tamper-resistant.",
  },
  {
    icon: FiUserCheck,
    title: "One Student, One Vote",
    desc: "Atomic vote enforcement guarantees each eligible student can cast exactly one vote per election — no duplicates, no exceptions.",
  },
  {
    icon: FiClock,
    title: "Live Countdown & Auto-Close",
    desc: "Elections open and close automatically on schedule, with a real-time countdown so no one misses their chance to vote.",
  },
  {
    icon: FiBarChart2,
    title: "Real-Time Analytics",
    desc: "Admins track turnout, vote counts, and department participation live, then export polished PDF or Excel result reports.",
  },
];

const steps = [
  { step: "01", title: "Admin sets up the election", desc: "Create an election, add candidates with manifestos and symbols, and register eligible students." },
  { step: "02", title: "Students cast their vote", desc: "Students log in with their USN, browse candidate profiles, and cast one secure, anonymous vote." },
  { step: "03", title: "Results are published", desc: "Once voting closes, admins publish live results with charts, then export a signed report." },
];

const LandingPage = () => {
  return (
    <div className="min-h-screen">
      <AnimatedBackground />
      <PublicNavbar />

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-3xl text-center animate-slide-up">
          <div className="mb-6 flex justify-center">
            <BallotSeal size={72} />
          </div>
          <span className="badge-active mb-4 inline-flex">
            <FiCheckCircle size={12} /> Trusted College Election Platform
          </span>
          <h1 className="font-display text-4xl font-extrabold leading-tight text-ink-900 dark:text-white sm:text-5xl lg:text-6xl">
            Student council elections,{" "}
            <span className="bg-brand-gradient bg-clip-text text-transparent">reimagined</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base text-slate-600 dark:text-slate-300 sm:text-lg">
            A secure, transparent, and beautifully simple way for your college to run student
            council elections online — from nomination to verified results.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link to="/student/login" className="btn-primary w-full sm:w-auto">
              Vote as a Student <FiArrowRight />
            </Link>
            <Link to="/admin/login" className="btn-secondary w-full sm:w-auto">
              Admin Portal
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold text-ink-900 dark:text-white">
            Everything an election needs
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300">
            Built specifically for the integrity requirements of campus-wide voting.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <div
              key={f.title}
              className="glass-panel p-6 transition-transform duration-200 hover:-translate-y-1 animate-slide-up"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <div className="mb-4 inline-flex rounded-2xl bg-brand-500/15 p-3 text-brand-500">
                <f.icon size={22} />
              </div>
              <h3 className="mb-2 font-display text-lg font-semibold text-ink-900 dark:text-white">{f.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold text-ink-900 dark:text-white">How it works</h2>
        </div>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.step} className="glass-panel relative p-6">
              <span className="font-display text-4xl font-extrabold text-brand-500/20">{s.step}</span>
              <h3 className="mt-2 font-display text-lg font-semibold text-ink-900 dark:text-white">{s.title}</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-5xl px-4 pb-24 sm:px-8">
        <div className="glass-panel flex flex-col items-center gap-6 p-10 text-center sm:flex-row sm:justify-between sm:text-left">
          <div>
            <h3 className="font-display text-2xl font-bold text-ink-900 dark:text-white">Ready to make your voice heard?</h3>
            <p className="mt-2 text-slate-600 dark:text-slate-300">Log in with your USN to see active elections.</p>
          </div>
          <Link to="/student/login" className="btn-primary whitespace-nowrap">
            Get Started <FiArrowRight />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default LandingPage;
