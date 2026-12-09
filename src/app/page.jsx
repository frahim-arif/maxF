"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import logo from "../images/logo.png";

import {
  Smartphone,
  Tv,
  Receipt,
  Send,
  Zap,
  ShieldCheck,
  Landmark,
  History,
  ChevronRight,
  CheckCircle2,
  Plus,
} from "lucide-react";

/*
  PALETTE (MaxPay logo se)
  navy   #14227A  -> text, dark card, primary buttons
  blue   #1E4FD8  -> gradient highlight
  orange #FF6A13  -> accent buttons, icons
  page   #EEF3FF  -> light blue page background
*/

const TILES = [
  {
    title: "Mobile",
    desc: "Jio, Airtel, Vi, BSNL",
    href: "/recharge",
    icon: Smartphone,
    tone: "bg-sky-100 text-sky-700",
  },
  {
    title: "DTH",
    desc: "Tata Play, Dish TV",
    href: "/dth",
    icon: Tv,
    tone: "bg-orange-100 text-orange-600",
  },
  {
    title: "Bills",
    desc: "Electricity, gas, water",
    href: "/bbps",
    icon: Receipt,
    tone: "bg-indigo-100 text-indigo-700",
  },
  {
    title: "Transfer",
    desc: "To any bank account",
    href: "/dmt",
    icon: Send,
    tone: "bg-amber-100 text-amber-700",
  },
];

const CHIPS = [
  { title: "Instant", desc: "Done in seconds", icon: Zap },
  { title: "Secure", desc: "Every payment logged", icon: ShieldCheck },
  { title: "BBPS ready", desc: "All bills, one place", icon: Landmark },
];

const POINTS = [
  "Recharge & BBPS bills",
  "Domestic money transfer",
  "Admin dashboard & reports",
  "Full wallet history",
];

const focus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A13] focus-visible:ring-offset-2";

export default function HomePage() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const load = () => {
      try {
        const storedUser = localStorage.getItem("user");
        setUser(storedUser ? JSON.parse(storedUser) : null);
      } catch {
        setUser(null);
      }
    };

    load();

    window.addEventListener("storage", load);

    return () => {
      window.removeEventListener("storage", load);
    };
  }, []);

  const gate = (href) => (user ? href : "/login");
  const firstName = user?.name?.split(" ")[0] || "back";

  return (
    <main className="min-h-screen bg-[#EEF3FF] pb-8 text-[#14227A] font-sans">
      {/* Navbar alag component hai (layout.js me lagao) */}

      <div className="mx-auto mt-4 grid max-w-6xl gap-4 px-4 sm:mt-6 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">

        {/* LEFT: WALLET */}
        <aside className="space-y-2.5 lg:self-start">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#14227A] to-[#1E4FD8] p-4 text-white shadow-lg shadow-[#14227A]/25 sm:p-5">

            <div
              className="pointer-events-none absolute inset-0 opacity-[0.07]"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(135deg, white 0 1px, transparent 1px 14px)",
              }}
            />

            <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-[#FF6A13]/40 blur-3xl" />

            <div className="relative">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Image
                    src={logo}
                    alt="MaxPay"
                    priority
                    className="h-11 w-11 rounded-xl object-contain shadow-md"
                  />

                  <div>
                    <p className="text-xs font-semibold text-white/90">
                      {user
                        ? `Welcome, ${firstName}`
                        : "Welcome to MaxPay"}
                    </p>

                    <p className="text-[11px] font-semibold text-[#FFB27A]">
                      Recharge · Pay · Earn
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-semibold text-white/90">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      user ? "bg-emerald-400" : "bg-white/50"
                    }`}
                  />

                  {user ? "Member" : "Guest"}
                </span>
              </div>

              <p className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                {user ? `₹ ${user.wallet ?? 0}` : "₹—"}
              </p>

              <p className="mt-1 text-xs text-white/70">
                {user
                  ? "Your wallet balance"
                  : "Log in to see your balance and start paying."}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <Link
                  href={gate("/wallet")}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FF6A13] py-2.5 text-sm font-extrabold text-white transition hover:bg-[#ff8238] ${focus}`}
                >
                  <Plus size={15} strokeWidth={3} />
                  Add money
                </Link>

                <Link
                  href={user ? "/dashboard" : "/register"}
                  className={`inline-flex items-center justify-center rounded-xl border border-white/30 py-2.5 text-sm font-bold transition hover:bg-white/10 ${focus}`}
                >
                  {user ? "Dashboard" : "Register"}
                </Link>
              </div>
            </div>
          </div>

          <Link
            href={gate("/transactions")}
            className={`group flex items-center gap-3 rounded-xl border border-[#14227A]/10 bg-white px-3.5 py-2.5 transition hover:border-[#FF6A13] ${focus}`}
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF3FF]">
              <History size={16} />
            </span>

            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold">
                Transaction history
              </span>

              <span className="block truncate text-xs text-[#14227A]/55">
                Recharge, bills & transfers
              </span>
            </span>

            <ChevronRight
              size={16}
              className="text-[#14227A]/30 transition group-hover:translate-x-0.5 group-hover:text-[#FF6A13]"
            />
          </Link>
        </aside>

        {/* RIGHT: SERVICES */}
        <div className="space-y-3" id="services">
          <h2 className="text-lg font-extrabold tracking-tight sm:text-xl">
            Pay & recharge
          </h2>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {TILES.map(({ title, desc, href, icon: Icon, tone }) => (
              <Link
                key={title}
                href={gate(href)}
                className={`group rounded-xl border border-[#14227A]/10 bg-white p-3 transition hover:border-[#FF6A13] hover:shadow-md ${focus}`}
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-lg ${tone}`}
                >
                  <Icon size={18} />
                </span>

                <p className="mt-2.5 text-sm font-extrabold">{title}</p>

                <p className="mt-0.5 text-[11px] leading-4 text-[#14227A]/55">
                  {desc}
                </p>
              </Link>
            ))}
          </div>

          <div className="grid gap-2.5 sm:grid-cols-3">
            {CHIPS.map(({ title, desc, icon: Icon }) => (
              <div
                key={title}
                className="flex items-center gap-2.5 rounded-xl border border-[#14227A]/10 bg-white px-3 py-2.5"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#14227A] text-[#FF6A13]">
                  <Icon size={16} />
                </span>

                <div className="min-w-0">
                  <p className="text-[13px] font-extrabold">{title}</p>

                  <p className="truncate text-[11px] text-[#14227A]/55">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <section className="rounded-2xl border border-[#14227A]/10 bg-white p-4 sm:p-5">
            <h3 className="text-lg font-extrabold tracking-tight">
              One wallet for{" "}
              <span className="text-[#FF6A13]">everything</span>
            </h3>

            <p className="mt-1 max-w-md text-[13px] leading-5 text-[#14227A]/60">
              Every recharge, bill and transfer is paid from your wallet, so
              you always know what you spent.
            </p>

            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {POINTS.map((point) => (
                <li
                  key={point}
                  className="flex items-center gap-2 rounded-lg bg-[#EEF3FF] px-3 py-2 text-[13px] font-bold"
                >
                  <CheckCircle2
                    size={15}
                    className="shrink-0 text-[#1E4FD8]"
                  />

                  {point}
                </li>
              ))}
            </ul>

            <div className="mt-4 flex flex-wrap gap-2.5">
              {user ? (
                <Link
                  href="/dashboard"
                  className={`rounded-xl bg-[#14227A] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#1d33a0] ${focus}`}
                >
                  Go to dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/register"
                    className={`rounded-xl bg-[#FF6A13] px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#ff8238] ${focus}`}
                  >
                    Register
                  </Link>

                  <Link
                    href="/login"
                    className={`rounded-xl border border-[#14227A]/20 px-4 py-2.5 text-sm font-bold transition hover:border-[#14227A] ${focus}`}
                  >
                    Login
                  </Link>
                </>
              )}
            </div>
          </section>
        </div>
      </div>

      <footer className="mt-6 flex flex-col items-center gap-1.5 text-xs text-[#14227A]/50">
        <Image
          src={logo}
          alt="MaxPay"
          className="h-8 w-8 rounded-lg object-contain"
        />

        <span>© 2026 MaxPay. All rights reserved.</span>
      </footer>
    </main>
  );
}