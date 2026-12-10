
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  LayoutDashboard,
  Smartphone,
  Wallet,
  Receipt,
  X,
  LogOut,
  Landmark,
  FileText,
  ChevronRight,
  BadgePercent,
  ArrowLeftRight,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Recharge", path: "/recharge", icon: Smartphone },
  { name: "DMT", path: "/dmt", icon: Landmark },
  { name: "BBPS", path: "/bbps", icon: FileText },
  { name: "Wallet", path: "/wallet", icon: Wallet },
  { name: "Transactions", path: "/transactions", icon: Receipt },
  { name: "My Commission", path: "/my-commission", icon: BadgePercent },
  { name: "Transfer Wallet Money", path: "/transfer", icon: ArrowLeftRight },
  { name: "Bank Withdrawal", path: "/withdrawal", icon: Landmark },
];

export default function Sidebar({ isOpen = false, onClose = () => {} }) {
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");

      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("User data error:", error);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    router.replace("/login");
  };

  const isActive = (path) =>
    pathname === path || pathname.startsWith(path + "/");

  return (
    <aside
      className={`
        relative z-50
        flex h-screen w-[270px] shrink-0 flex-col
        overflow-y-auto
        border-r border-slate-800
        bg-[#111827]
        shadow-xl
      `}
    >
      {/* BRAND */}
      <div className="flex h-[82px] shrink-0 items-center justify-between border-b border-white/10 px-6">
        <button
          onClick={onClose}
          aria-label="Close navigation"
          className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X size={21} />
        </button>
      </div>

      {/* USER PROFILE */}
      <div className="mx-4 mt-5 rounded-xl border border-white/10 bg-white/[0.04] p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white">
            {user?.name?.trim()?.charAt(0)?.toUpperCase() || "M"}
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold text-white">
              {user?.name || "Welcome"}
            </h2>

            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[1.5px] text-slate-400">
              Maxpay Customer
            </p>
          </div>
        </div>
      </div>

      {/* WALLET BALANCE */}
      <div className="mx-4 mt-4 rounded-xl border border-blue-400/20 bg-gradient-to-br from-blue-600/20 to-indigo-600/10 p-4">
        <div className="flex items-center gap-2 text-blue-200">
          <Wallet size={17} />
          <p className="text-xs font-semibold">Wallet Balance</p>
        </div>

        <h2 className="mt-2 text-2xl font-extrabold text-white">
          ₹ {Number(user?.wallet || 0).toLocaleString("en-IN")}
        </h2>
      </div>

      {/* NAVIGATION */}
      <nav className="flex-1 px-4 py-7">
        <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[1.8px] text-slate-500">
          Main Navigation
        </p>

        <div className="space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={onClose}
                className={`
                  group flex items-center gap-3
                  rounded-xl px-4 py-3
                  transition-all duration-200
                  ${
                    active
                      ? "bg-blue-600 text-white shadow-md shadow-blue-950/30"
                      : "text-slate-400 hover:bg-white/[0.07] hover:text-white"
                  }
                `}
              >
                <Icon
                  size={19}
                  strokeWidth={active ? 2.3 : 1.8}
                />

                <span className="flex-1 text-[13px] font-semibold">
                  {item.name}
                </span>

                {active && <ChevronRight size={16} />}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* FOOTER */}
      <div className="shrink-0 border-t border-white/10 p-4">
        <div className="mb-3 rounded-xl bg-white/[0.04] p-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />

            <p className="text-xs font-semibold text-emerald-400">
              Account Active
            </p>
          </div>

          <p className="mt-1.5 text-[11px] text-slate-500">
            Maxpay Customer Portal
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.07] px-4 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/15 hover:text-red-300"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}
