"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ScanSearch,
  Scale,
  FileText,
  Mail,
  BarChart3,
  ShieldCheck,
  Sparkles,
  Check,
} from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/Button";
import { AnimatedCounter } from "@/components/AnimatedCounter";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0 },
};

const features = [
  {
    icon: ScanSearch,
    title: "AI request extraction",
    desc: "Parses emails, Slack and WhatsApp to surface every discrete client ask — even the ones buried in casual chats.",
  },
  {
    icon: Scale,
    title: "Scope classification",
    desc: "Compares each request against your signed SOW and flags in-scope, out-of-scope, and ambiguous work with reasoning.",
  },
  {
    icon: BarChart3,
    title: "Revenue recovery",
    desc: "Estimates effort and rupee value for every out-of-scope item, then totals your recoverable revenue.",
  },
  {
    icon: Mail,
    title: "Change-order emails",
    desc: "Generates a polished, ready-to-send change order and delivers it over your own SMTP in one click.",
  },
  {
    icon: FileText,
    title: "Branded PDF reports",
    desc: "Export an executive summary, detected extra work and recommended actions as a professional PDF.",
  },
  {
    icon: ShieldCheck,
    title: "Dual AI + fallback",
    desc: "Runs on OpenAI or Google Gemini with automatic fallback — and a demo mode that never breaks on stage.",
  },
];

const steps = [
  { n: "01", title: "Paste your SOW", desc: "Drop in the statement of work you agreed with the client." },
  { n: "02", title: "Add client messages", desc: "Paste emails, Slack threads or WhatsApp messages." },
  { n: "03", title: "Recover revenue", desc: "Get classified items, a rupee total, and a change-order email." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-brand-bg dark:bg-[#0b1512]">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden px-4 pb-20 pt-32 sm:px-6">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-brand-primary/10 blur-3xl" />
          <div className="absolute -right-24 top-40 h-80 w-80 rounded-full bg-brand-accent/20 blur-3xl" />
        </div>
        <div className="mx-auto max-w-4xl text-center">
          <motion.div
            initial="hidden"
            animate="show"
            variants={fadeUp}
            transition={{ duration: 0.5 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-primary/15 bg-brand-primary/5 px-4 py-1.5 text-sm font-medium text-brand-primary dark:border-brand-accent/20 dark:text-brand-accent"
          >
            <Sparkles className="h-4 w-4" /> AI revenue-leak detection for agencies
          </motion.div>
          <motion.h1
            initial="hidden"
            animate="show"
            variants={fadeUp}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="text-balance text-4xl font-extrabold tracking-tight text-brand-text dark:text-[#e7ece9] sm:text-6xl"
          >
            Stop giving away{" "}
            <span className="bg-gradient-to-r from-brand-primary to-brand-secondary bg-clip-text text-transparent">
              billable work
            </span>{" "}
            for free.
          </motion.h1>
          <motion.p
            initial="hidden"
            animate="show"
            variants={fadeUp}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mx-auto mt-6 max-w-2xl text-lg text-brand-muted"
          >
            ScopeGuard reads your client messages, compares every request against your Statement of
            Work, and auto-generates change-order invoices to recover the revenue you&apos;re losing.
          </motion.p>
          <motion.div
            initial="hidden"
            animate="show"
            variants={fadeUp}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <Link href="/analyze">
              <Button size="lg" className="w-full sm:w-auto">
                Run Demo <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/register">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                Create free account
              </Button>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="mx-auto mt-14 max-w-md rounded-3xl border border-black/5 bg-brand-card p-8 shadow-premium dark:border-white/10 dark:bg-[#111f1a]"
          >
            <p className="text-sm font-medium uppercase tracking-wide text-brand-muted">
              Revenue recovered this quarter
            </p>
            <p className="mt-2 text-5xl font-extrabold text-brand-primary dark:text-brand-accent">
              <AnimatedCounter value={1284000} />
            </p>
            <p className="mt-2 text-sm text-brand-muted">
              Across 42 projects — money that was about to walk out the door.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-black/5 bg-brand-card/60 px-4 py-12 dark:border-white/5 dark:bg-white/[0.02] sm:px-6">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-8 text-center md:grid-cols-4">
          {[
            { label: "Revenue lost by agencies", value: "20–30%" },
            { label: "Avg. recovery per project", value: "₹30k+" },
            { label: "Time to a change order", value: "< 30s" },
            { label: "AI providers supported", value: "2" },
          ].map((s) => (
            <div key={s.label}>
              <p className="text-3xl font-bold text-brand-primary dark:text-brand-accent">{s.value}</p>
              <p className="mt-1 text-sm text-brand-muted">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-4 py-24 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-brand-text dark:text-[#e7ece9] sm:text-4xl">
              Everything you need to recover lost revenue
            </h2>
            <p className="mt-4 text-brand-muted">
              From messy client chats to a signed change order — ScopeGuard runs the whole pipeline.
            </p>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="group card-surface transition-all hover:-translate-y-1 hover:shadow-premium"
              >
                <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-brand-primary/10 text-brand-primary transition group-hover:bg-brand-primary group-hover:text-white dark:bg-brand-accent/10 dark:text-brand-accent">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold text-brand-text dark:text-[#e7ece9]">{f.title}</h3>
                <p className="mt-2 text-sm text-brand-muted">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="bg-brand-primary px-4 py-24 text-white sm:px-6">
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Three steps to recovery</h2>
            <p className="mt-4 text-white/70">No setup, no integrations required to start.</p>
          </div>
          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {steps.map((s) => (
              <div key={s.n} className="rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur">
                <p className="text-4xl font-extrabold text-brand-accent">{s.n}</p>
                <h3 className="mt-4 text-xl font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-white/70">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing / CTA */}
      <section id="pricing" className="px-4 py-24 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <div className="card-surface overflow-hidden p-0 text-center">
            <div className="bg-accent-gradient p-1" />
            <div className="p-10">
              <h2 className="text-3xl font-bold tracking-tight text-brand-text dark:text-[#e7ece9]">
                Free during the hackathon
              </h2>
              <p className="mt-3 text-brand-muted">
                Full access to every feature. Bring your own AI keys and SMTP, or run the built-in demo.
              </p>
              <ul className="mx-auto mt-8 grid max-w-md gap-3 text-left">
                {[
                  "Unlimited AI scope analyses",
                  "OpenAI + Gemini with automatic fallback",
                  "Real email sending over any SMTP",
                  "Branded PDF reports & analytics dashboard",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm text-brand-text dark:text-[#e7ece9]">
                    <Check className="h-5 w-5 shrink-0 text-scope-in" /> {item}
                  </li>
                ))}
              </ul>
              <div className="mt-9">
                <Link href="/register">
                  <Button size="lg">
                    Get started free <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-black/5 px-4 py-10 dark:border-white/5 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <Logo />
          <p className="text-sm text-brand-muted">
            © {new Date().getFullYear()} ScopeGuard. Built for agencies, freelancers & consultants.
          </p>
        </div>
      </footer>
    </div>
  );
}
