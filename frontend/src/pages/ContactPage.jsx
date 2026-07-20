import { useState } from "react";
import toast from "react-hot-toast";
import { FiMail, FiMapPin, FiPhone, FiSend } from "react-icons/fi";
import PublicNavbar from "../components/PublicNavbar";
import Footer from "../components/Footer";
import AnimatedBackground from "../components/AnimatedBackground";

const ContactPage = () => {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  // No backend endpoint is wired for this demo form — it simulates a submission.
  // Hook this up to a real /api/contact route (e.g. sending via nodemailer) if needed.
  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    toast.success("Message sent! We'll get back to you soon.");
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <div className="min-h-screen">
      <AnimatedBackground />
      <PublicNavbar />

      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-8 sm:py-24">
        <h1 className="text-center font-display text-4xl font-extrabold text-ink-900 dark:text-white">
          Get in Touch
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-center text-slate-600 dark:text-slate-300">
          Questions about your login credentials or a technical issue during voting? Reach out.
        </p>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-5">
          <div className="glass-panel space-y-6 p-6 md:col-span-2">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-brand-500/15 p-2.5 text-brand-500"><FiMail size={18} /></div>
              <div>
                <p className="text-sm font-semibold text-ink-900 dark:text-white">Email</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">support@campusvote.edu</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-accent-violet/15 p-2.5 text-accent-violet"><FiPhone size={18} /></div>
              <div>
                <p className="text-sm font-semibold text-ink-900 dark:text-white">Phone</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">+91 98765 43210</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-accent-cyan/15 p-2.5 text-accent-cyan"><FiMapPin size={18} /></div>
              <div>
                <p className="text-sm font-semibold text-ink-900 dark:text-white">Office</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Student Affairs Block, College Campus</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="glass-panel space-y-4 p-6 md:col-span-3">
            <div>
              <label className="label-field">Name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
                placeholder="Your name"
              />
            </div>
            <div>
              <label className="label-field">Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-field"
                placeholder="you@college.edu"
              />
            </div>
            <div>
              <label className="label-field">Message</label>
              <textarea
                required
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="input-field resize-none"
                placeholder="How can we help?"
              />
            </div>
            <button type="submit" className="btn-primary w-full">
              Send Message <FiSend />
            </button>
            {sent && <p className="text-center text-xs text-accent-emerald">Thanks — we'll be in touch shortly.</p>}
          </form>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ContactPage;
