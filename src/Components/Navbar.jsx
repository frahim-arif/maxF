"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import logo from "../images/logo.png";
import {
  Menu,
  X,
  Wallet,
  LogOut,
  ChevronDown,
  LayoutDashboard,
  UserRound,
  History,
  Bell,
  UserPlus,
  LogIn,
} from "lucide-react";

const MENU = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Profile", href: "/profile", icon: UserRound },
  { label: "My Wallet", href: "/wallet", icon: Wallet },
  { label: "Transactions", href: "/transactions", icon: History },
  { label: "Notifications", href: "/notifications", icon: Bell },
];

const LINKS = [
  { label: "Services", href: "/#services", auth: false },
  { label: "Recharge", href: "/recharge", auth: true },
  { label: "Wallet", href: "/wallet", auth: true },
  { label: "Transactions", href: "/transactions", auth: true },
];

const focus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A13] focus-visible:ring-offset-2";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const load = () => {
      try {
        const s = localStorage.getItem("user");
        setUser(s ? JSON.parse(s) : null);
      } catch {
        setUser(null);
      }
      setMounted(true);
    };
    load();
    window.addEventListener("storage", load);
    return () => window.removeEventListener("storage", load);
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
    router.push("/login");
  };

  const initial = user?.name?.trim() ? user.name.trim().charAt(0).toUpperCase() : "U";
  const visible = LINKS.filter((l) => !l.auth || user);
if (pathname.startsWith("/admin")) {
  return null;
}
  return (
    <nav className="sticky top-0 z-50 border-b border-[#14227A]/10 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:h-16 sm:px-6">
        {/* Logo */}
        <Link href="/" className={`flex items-center gap-2 rounded-lg ${focus}`}>
          <Image
            src={logo}
            alt="MaxPay logo"
            priority
            className="h-9 w-9 rounded-xl object-contain sm:h-10 sm:w-10"
          />
          <span className="text-xl font-extrabold tracking-tight text-[#14227A] sm:text-2xl">
            Max<span className="text-[#FF6A13]">pay</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-1 md:flex">
          {visible.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-full px-3.5 py-2 text-sm font-semibold text-[#14227A]/70 transition hover:bg-[#EEF3FF] hover:text-[#14227A] ${focus}`}
            >
              {l.label}
            </Link>
          ))}
        </div>

        {/* Desktop right */}
        <div className="hidden items-center gap-2 md:flex">
          {mounted && !user && (
            <>
              <Link
                href="/login"
                className={`rounded-full px-4 py-2 text-sm font-bold text-[#14227A] transition hover:bg-[#EEF3FF] ${focus}`}
              >
                Login
              </Link>
              <Link
                href="/register"
                className={`inline-flex items-center gap-1.5 rounded-full bg-[#FF6A13] px-5 py-2.5 text-sm font-extrabold text-white shadow-md shadow-[#FF6A13]/30 transition hover:bg-[#ff8238] ${focus}`}
              >
                <UserPlus size={16} />
                Register
              </Link>
            </>
          )}

          {mounted && user && (
            <>
              <Link
                href="/wallet"
                className={`inline-flex items-center gap-1.5 rounded-full bg-[#14227A] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#1d33a0] ${focus}`}
              >
                <Wallet size={16} className="text-[#FF6A13]" />₹ {user?.wallet || 0}
              </Link>

              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setProfileOpen((v) => !v)}
                  aria-expanded={profileOpen}
                  aria-haspopup="menu"
                  className={`flex items-center gap-2 rounded-full border border-[#14227A]/15 bg-white py-1 pl-1 pr-2.5 text-[#14227A] transition hover:border-[#FF6A13] ${focus}`}
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#14227A] text-sm font-extrabold text-[#FF6A13]">
                    {initial}
                  </span>
                  <span className="max-w-28 truncate text-sm font-bold">
                    {user.name || "My Account"}
                  </span>
                  <ChevronDown
                    size={15}
                    className={`text-[#14227A]/40 transition-transform ${profileOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {profileOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-12 z-50 w-60 overflow-hidden rounded-2xl border border-[#14227A]/10 bg-white p-1.5 text-[#14227A] shadow-2xl shadow-[#14227A]/15"
                  >
                    <div className="mb-1 rounded-xl bg-[#EEF3FF] px-3 py-2.5">
                      <p className="truncate text-sm font-bold">{user.name || "My Account"}</p>
                      <p className="truncate text-xs text-[#14227A]/55">
                        {user.email || user.mobile || ""}
                      </p>
                    </div>
                    {MENU.map(({ label, href, icon: Icon }) => (
                      <Link
                        key={href}
                        href={href}
                        role="menuitem"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition hover:bg-[#FF6A13]/10"
                      >
                        <Icon size={16} />
                        {label}
                      </Link>
                    ))}
                    <button
                      role="menuitem"
                      onClick={handleLogout}
                      className="mt-1 flex w-full items-center gap-3 rounded-xl border-t border-[#14227A]/10 px-3 py-2 text-left text-sm font-bold text-red-600 transition hover:bg-red-50"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Mobile: Register shortcut + toggle */}
        <div className="flex items-center gap-2 md:hidden">
          {mounted && !user && (
            <Link
              href="/register"
              className={`rounded-full bg-[#FF6A13] px-4 py-2 text-xs font-extrabold text-white ${focus}`}
            >
              Register
            </Link>
          )}
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            className={`flex h-9 w-9 items-center justify-center rounded-full bg-[#14227A] text-white ${focus}`}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-t border-[#14227A]/10 bg-white px-4 pb-4 pt-2 text-[#14227A] md:hidden">
          {visible.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setMenuOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-[#EEF3FF]"
            >
              {l.label}
            </Link>
          ))}

          {mounted && user && (
            <>
              <div className="my-2 flex items-center justify-between rounded-xl bg-gradient-to-r from-[#14227A] to-[#1E4FD8] px-4 py-3 text-white">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <Wallet size={16} className="text-[#FF6A13]" /> Wallet
                </span>
                <span className="text-sm font-extrabold">₹ {user?.wallet || 0}</span>
              </div>
              {MENU.map(({ label, href, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-[#EEF3FF]"
                >
                  <Icon size={16} />
                  {label}
                </Link>
              ))}
              <button
                onClick={handleLogout}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-red-50 py-2.5 text-sm font-bold text-red-600"
              >
                <LogOut size={16} />
                Logout
              </button>
            </>
          )}

          {mounted && !user && (
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-[#14227A]/20 py-2.5 text-sm font-bold"
              >
                <LogIn size={16} />
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-[#FF6A13] py-2.5 text-sm font-extrabold text-white"
              >
                <UserPlus size={16} />
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}