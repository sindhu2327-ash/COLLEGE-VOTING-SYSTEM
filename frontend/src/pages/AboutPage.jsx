import { FiShield, FiTarget, FiUsers } from "react-icons/fi";
import PublicNavbar from "../components/PublicNavbar";
import Footer from "../components/Footer";
import AnimatedBackground from "../components/AnimatedBackground";

const AboutPage = () => (
  <div className="min-h-screen">
    <AnimatedBackground />
    <PublicNavbar />

    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-8 sm:py-24">
      <h1 className="text-center font-display text-4xl font-extrabold text-ink-900 dark:text-white">
        About CampusVote
      </h1>
      <p className="mx-auto mt-4 max-w-2xl text-center text-slate-600 dark:text-slate-300">
        CampusVote is a purpose-built online voting platform for college student council
        elections — designed to replace paper ballots and spreadsheet tallies with a secure,
        transparent, and auditable digital process.
      </p>

      <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div className="glass-panel p-6 text-center">
          <div className="mx-auto mb-3 inline-flex rounded-2xl bg-brand-500/15 p-3 text-brand-500">
            <FiShield size={22} />
          </div>
          <h3 className="font-display font-semibold text-ink-900 dark:text-white">Integrity</h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Every vote is recorded anonymously, and each student can only vote once per election —
            enforced at the database level.
          </p>
        </div>
        <div className="glass-panel p-6 text-center">
          <div className="mx-auto mb-3 inline-flex rounded-2xl bg-accent-violet/15 p-3 text-accent-violet">
            <FiTarget size={22} />
          </div>
          <h3 className="font-display font-semibold text-ink-900 dark:text-white">Transparency</h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Candidates publish full manifestos, and results are shown with live vote breakdowns
            once elections close.
          </p>
        </div>
        <div className="glass-panel p-6 text-center">
          <div className="mx-auto mb-3 inline-flex rounded-2xl bg-accent-cyan/15 p-3 text-accent-cyan">
            <FiUsers size={22} />
          </div>
          <h3 className="font-display font-semibold text-ink-900 dark:text-white">Accessibility</h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            A responsive, accessible interface means students can vote from any device, anywhere
            on campus.
          </p>
        </div>
      </div>

      <div className="glass-panel mt-12 p-8">
        <h2 className="font-display text-xl font-bold text-ink-900 dark:text-white">Why we built this</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Student council elections often rely on manual processes that are slow to tally, easy to
          dispute, and hard to audit. CampusVote was built as a final-year engineering project to
          demonstrate how a modern MERN stack application can bring the same rigor used in
          production voting systems to a college campus — role-based access, atomic vote
          transactions, and exportable audit trails — wrapped in an interface students actually
          enjoy using.
        </p>
      </div>
    </section>

    <Footer />
  </div>
);

export default AboutPage;
