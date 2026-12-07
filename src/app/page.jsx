"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";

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
  ChevronDown,
  CheckCircle2,
  Menu,
  X,
  UserRound,
  Bell,
  LogOut,
  LayoutDashboard,
  Wallet,
  Plus,
} from "lucide-react";

const font = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

/*
  PALETTE (change here to recolor everything)
  ink   #0B2B2F  deep teal   -> dark card, primary buttons
  pop   #FF8A3D  orange      -> accent buttons, icons on dark
  page  #F1F6F5  soft mint   -> page background
*/

const TILES = [
  { title: "Mobile", desc: "Jio, Airtel, Vi, BSNL", href: "/recharge", icon: Smartphone, tone: "bg-sky-100 text-sky-700" },
  { title: "DTH", desc: "Tata Play, Dish TV", href: "/dth", icon: Tv, tone: "bg-rose-100 text-rose-600" },
  { title: "Bills", desc: "Electricity, gas, water", href: "/bbps", icon: Receipt, tone: "bg-emerald-100 text-emerald-700" },
  { title: "Transfer", desc: "To any bank account", href: "/dmt", icon: Send, tone: "bg-amber-100 text-amber-700" },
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

const MENU = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Profile", href: "/profile", icon: UserRound },
  { label: "My Wallet", href: "/wallet", icon: Wallet },
  { label: "Transactions", href: "/transactions", icon: History },
  { label: "Notifications", href: "/notifications", icon: Bell },
];

export default function HomePage() {
  const [user, setUser] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const loadUser = () => {
      try {
        const stored = localStorage.getItem("user");
        setUser(stored ? JSON.parse(stored) : null);
      } catch (e) {
        console.error("User loading error:", e);
        setUser(null);
      }
      setMounted(true);
    };
    loadUser();
    window.addEventListener("storage", loadUser);
    return () => window.removeEventListener("storage", loadUser);
  }, []);

  useEffect(() => {
    const onClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setProfileOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    setProfileOpen(false);
    setMenuOpen(false);
    window.location.href = "/login";
  };

  const initial = user?.name?.trim() ? user.name.trim().charAt(0).toUpperCase() : "U";
  const gate = (href) => (user ? href : "/login");

  const focus =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A3D] focus-visible:ring-offset-2";

  return (
    <main className={`min-h-screen bg-[#F1F6F5] pb-12 text-[#0B2B2F] ${font.className}`}>
      {/* ───── HEADER ───── */}
      <header className="sticky top-0 z-50 border-b border-[#0B2B2F]/10 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:h-[72px] sm:px-6">
          <Link href="/" className={`flex items-center gap-2.5 rounded-xl ${focus}`}>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B2B2F]">
              <Zap size={20} className="text-[#FF8A3D]" fill="#FF8A3D" />
            </span>
            <span className="leading-none">
              <span className="block text-lg font-extrabold tracking-tight">MaxPay</span>
              <span className="mt-1 block text-[10px] font-semibold tracking-[0.2em] text-[#0B2B2F]/45">
                FAST · SIMPLE
              </span>
            </span>
          </Link>

          <Link
            href="#services"
            className="hidden text-sm font-semibold text-[#0B2B2F]/70 transition hover:text-[#0B2B2F] md:block"
          >
            Services
          </Link>

          <div className="hidden items-center gap-3 md:flex">
            {mounted && !user && (
              <>
                <Link href="/login" className={`rounded-full px-4 py-2 text-sm font-bold ${focus}`}>
                  Login
                </Link>
                <Link
                  href="/register"
                  className={`inline-flex items-center gap-1.5 rounded-full bg-[#0B2B2F] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#0f3a40] ${focus}`}
                >
                  Get started
                  <ChevronRight size={16} />
                </Link>
              </>
            )}

            {mounted && user && (
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setProfileOpen((v) => !v)}
                  aria-expanded={profileOpen}
                  aria-haspopup="menu"
                  className={`flex items-center gap-2.5 rounded-full border border-[#0B2B2F]/15 bg-white py-1.5 pl-1.5 pr-3 transition hover:border-[#FF8A3D] ${focus}`}
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0B2B2F] text-sm font-extrabold text-[#FF8A3D]">
                    {initial}
                  </span>
                  <span className="max-w-32 truncate text-sm font-bold">{user.name || "My Account"}</span>
                  <ChevronDown
                    size={16}
                    className={`text-[#0B2B2F]/40 transition-transform ${profileOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {profileOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-14 z-50 w-64 overflow-hidden rounded-2xl border border-[#0B2B2F]/10 bg-white p-2 shadow-2xl shadow-[#0B2B2F]/15"
                  >
                    <div className="mb-1 rounded-xl bg-[#F1F6F5] px-3 py-3">
                      <p className="truncate text-sm font-bold">{user.name || "My Account"}</p>
                      <p className="mt-0.5 truncate text-xs text-[#0B2B2F]/55">
                        {user.email || user.mobile || ""}
                      </p>
                    </div>
                    {MENU.map(({ label, href, icon: Icon }) => (
                      <Link
                        key={href}
                        href={href}
                        role="menuitem"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition hover:bg-[#FF8A3D]/10"
                      >
                        <Icon size={17} />
                        {label}
                      </Link>
                    ))}
                    <button
                      role="menuitem"
                      onClick={handleLogout}
                      className="mt-1 flex w-full items-center gap-3 rounded-xl border-t border-[#0B2B2F]/10 px-3 py-2.5 text-left text-sm font-bold text-red-600 transition hover:bg-red-50"
                    >
                      <LogOut size={17} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            className={`flex h-10 w-10 items-center justify-center rounded-full bg-[#0B2B2F] text-white md:hidden ${focus}`}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {menuOpen && (
          <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-[#0B2B2F]/10 bg-white px-4 pb-5 pt-3 md:hidden">
            <Link
              href="#services"
              onClick={() => setMenuOpen(false)}
              className="block rounded-xl px-4 py-3 text-sm font-semibold hover:bg-[#F1F6F5]"
            >
              Services
            </Link>

            {mounted && user &&
              MENU.map(({ label, href, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold hover:bg-[#F1F6F5]"
                >
                  <Icon size={17} />
                  {label}
                </Link>
              ))}

            {mounted && !user && (
              <div className="mt-3 grid grid-cols-2 gap-3">
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl border border-[#0B2B2F]/20 py-3 text-center text-sm font-bold"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl bg-[#0B2B2F] py-3 text-center text-sm font-bold text-white"
                >
                  Get started
                </Link>
              </div>
            )}

            {mounted && user && (
              <button
                onClick={handleLogout}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-red-50 py-3 text-sm font-bold text-red-600"
              >
                <LogOut size={18} />
                Logout
              </button>
            )}
          </div>
        )}
      </header>

      {/* ───── BODY ───── */}
      <div className="mx-auto mt-6 grid max-w-6xl gap-5 px-4 sm:mt-8 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6">
        {/* LEFT: wallet */}
        <aside className="space-y-3 lg:self-start">
          <div className="relative overflow-hidden rounded-3xl bg-[#0B2B2F] p-5 text-white shadow-xl shadow-[#0B2B2F]/25 sm:p-6">
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.07]"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(135deg, white 0 1px, transparent 1px 14px)",
              }}
            />
            <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-[#FF8A3D]/25 blur-3xl" />

            <div className="relative">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-white/80">
                  {user ? `Welcome, ${user.name?.split(" ")[0] || "back"}` : "Welcome · Wallet"}
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/80">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${user ? "bg-emerald-400" : "bg-white/50"}`}
                  />
                  {user ? "Member" : "Guest"}
                </span>
              </div>

              <p className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl">₹—</p>
              <p className="mt-2 text-xs text-white/65">
                {user
                  ? "Open your wallet to see your balance."
                  : "Log in to see your balance and start paying."}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Link
                  href={gate("/wallet")}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FF8A3D] py-3 text-sm font-extrabold text-[#0B2B2F] transition hover:bg-[#ff9d5c] ${focus}`}
                >
                  <Plus size={16} strokeWidth={3} />
                  Add money
                </Link>
                {user ? (
                  <Link
                    href="/dashboard"
                    className={`inline-flex items-center justify-center rounded-xl border border-white/20 py-3 text-sm font-bold transition hover:bg-white/10 ${focus}`}
                  >
                    Dashboard
                  </Link>
                ) : (
                  <Link
                    href="/register"
                    className={`inline-flex items-center justify-center rounded-xl border border-white/20 py-3 text-sm font-bold transition hover:bg-white/10 ${focus}`}
                  >
                    Sign up
                  </Link>
                )}
              </div>
            </div>
          </div>

          <Link
            href={gate("/transactions")}
            className={`group flex items-center gap-3 rounded-2xl border border-[#0B2B2F]/10 bg-white px-4 py-3 transition hover:border-[#FF8A3D] ${focus}`}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F1F6F5] text-[#0B2B2F]">
              <History size={18} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold">Transaction history</span>
              <span className="block truncate text-xs text-[#0B2B2F]/55">
                Recharge, bills & transfers
              </span>
            </span>
            <ChevronRight
              size={18}
              className="text-[#0B2B2F]/30 transition group-hover:translate-x-0.5 group-hover:text-[#FF8A3D]"
            />
          </Link>
        </aside>

        {/* RIGHT: services */}
        <div className="space-y-4" id="services">
          <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">Pay & recharge</h2>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {TILES.map(({ title, desc, href, icon: Icon, tone }) => (
              <Link
                key={title}
                href={gate(href)}
                className={`group rounded-2xl border border-[#0B2B2F]/10 bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#FF8A3D] hover:shadow-lg hover:shadow-[#0B2B2F]/5 ${focus}`}
              >
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${tone}`}>
                  <Icon size={21} />
                </span>
                <p className="mt-4 text-[15px] font-extrabold">{title}</p>
                <p className="mt-0.5 text-xs leading-4 text-[#0B2B2F]/55">{desc}</p>
              </Link>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {CHIPS.map(({ title, desc, icon: Icon }) => (
              <div
                key={title}
                className="flex items-center gap-3 rounded-2xl border border-[#0B2B2F]/10 bg-white px-4 py-3"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B2B2F] text-[#FF8A3D]">
                  <Icon size={18} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold">{title}</p>
                  <p className="truncate text-xs text-[#0B2B2F]/55">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          <section className="rounded-3xl border border-[#0B2B2F]/10 bg-white p-5 sm:p-6">
            <h3 className="text-xl font-extrabold tracking-tight">One wallet for everything</h3>
            <p className="mt-2 max-w-md text-sm leading-6 text-[#0B2B2F]/60">
              Every recharge, bill and transfer is paid from your wallet, so you always know what
              you spent.
            </p>

            <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {POINTS.map((p) => (
                <li
                  key={p}
                  className="flex items-center gap-2.5 rounded-xl bg-[#F1F6F5] px-3.5 py-3 text-sm font-bold"
                >
                  <CheckCircle2 size={17} className="shrink-0 text-emerald-600" />
                  {p}
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap gap-3">
              {user ? (
                <Link
                  href="/dashboard"
                  className={`rounded-xl bg-[#0B2B2F] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#0f3a40] ${focus}`}
                >
                  Go to dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/register"
                    className={`rounded-xl bg-[#0B2B2F] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#0f3a40] ${focus}`}
                  >
                    Create account
                  </Link>
                  <Link
                    href="/login"
                    className={`rounded-xl border border-[#0B2B2F]/20 px-5 py-3 text-sm font-bold transition hover:border-[#0B2B2F] ${focus}`}
                  >
                    Login
                  </Link>
                </>
              )}
            </div>
          </section>
        </div>
      </div>

      <footer className="mx-auto mt-10 max-w-6xl px-4 text-center text-xs text-[#0B2B2F]/45 sm:px-6">
        © 2026 MaxPay. All rights reserved.
      </footer>
    </main>
  );
}