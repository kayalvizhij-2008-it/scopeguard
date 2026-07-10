"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left brand panel */}
      <div className="relative hidden overflow-hidden bg-brand-primary p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-20 top-20 h-72 w-72 rounded-full bg-white/5 blur-3xl" />
          <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-brand-accent/10 blur-3xl" />
        </div>
        <Link href="/" className="relative">
          <Logo />
        </Link>
        <div className="relative">
          <h2 className="text-4xl font-extrabold leading-tight">
            Recover the revenue you&apos;re giving away for free.
          </h2>
          <p className="mt-5 max-w-md text-white/70">
            ScopeGuard turns messy client chats into signed change orders — so agencies stop losing
            20–30% of billable work every month.
          </p>
        </div>
        <p className="relative text-sm text-white/50">
          &quot;We recovered ₹1.2L in the first week.&quot; — Design studio, Bengaluru
        </p>
      </div>

      {/* Right form panel */}
      <div className="relative flex flex-col items-center justify-center px-4 py-12 sm:px-6">
        <div className="absolute right-4 top-4">
          <ThemeToggle />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          <div className="mb-8 lg:hidden">
            <Link href="/">
              <Logo />
            </Link>
          </div>
          <h1 className="text-2xl font-bold text-brand-text dark:text-[#e7ece9]">{title}</h1>
          <p className="mt-2 text-sm text-brand-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-brand-muted">{footer}</div>}
        </motion.div>
      </div>
    </div>
  );
}
