
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import {
  LayoutDashboard,
  Users,
  Smartphone,
  Wallet,
  Receipt,
  Menu,
  X,
  LogOut,
  Landmark,
  FileText,
  BarChart3,
  Settings,
  Bell,
  ChevronRight,
  CreditCard,
  BadgePercent,
} from "lucide-react";

const menuItems = [
  {
    name: "Dashboard",
    path: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Users",
    path: "/admin/users",
    icon: Users,
  },
  {
    name: "Recharges",
    path: "/admin/recharges",
    icon: Smartphone,
  },
  {
    name: "Commission",
    path: "/admin/commission",
    icon: BadgePercent,
  },
  {
    name: "BBPS",
    path: "/admin/bbps",
    icon: FileText,
  },
  {
    name: "DMT",
    path: "/admin/dmt",
    icon: Landmark,
  },
  {
    name: "Wallet",
    path: "/admin/wallet",
    icon: Wallet,
  },

    {
    name: "Bank Withdrawal",
    path: "/admin/withdrawals",
    icon: Landmark,
  },
  {
    name: "Payment Settings",
    path: "/admin/payment-settings",
    icon: CreditCard,
  },
  {
    name: "Transactions",
    path: "/admin/transactions",
    icon: Receipt,
  },
  {
    name: "Reports",
    path: "/admin/reports",
    icon: BarChart3,
  },
  {
    name: "Notifications",
    path: "/admin/notifications",
    icon: Bell,
  },
  {
    name: "Settings",
    path: "/admin/settings",
    icon: Settings,
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("admin");
    localStorage.removeItem("adminToken");
    router.replace("/admin/login");
  };

  return (
    <>
      {/* MOBILE MENU BUTTON */}
      <button
        onClick={() => setOpen(true)}
        aria-label="Open navigation"
        className="fixed left-4 top-4 z-40 rounded-xl bg-slate-900 p-3 text-white shadow-lg transition hover:bg-slate-700 lg:hidden"
      >
        <Menu size={21} />
      </button>

      {/* MOBILE OVERLAY */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-slate-800 bg-[#111827] shadow-xl transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* ADMIN BRAND CARD */}
        <div className="mx-4 mt-5 rounded-xl border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white">
              M
            </div>

            <div>
              <h2 className="text-sm font-bold text-white">
                Maxpay
              </h2>

              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[1.5px] text-slate-400">
                Administration
              </p>
            </div>
          </div>
        </div>

        {/* NAVIGATION */}
        <nav className="flex-1 overflow-y-auto px-4 py-7">
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[1.8px] text-slate-500">
            Main Navigation
          </p>

          <div className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;

              const active =
                pathname === item.path ||
                pathname.startsWith(item.path + "/");

              return (
                <Link
                  key={item.path}
                  href={item.path}
                  onClick={() => setOpen(false)}
                  className={`group flex items-center gap-3 rounded-xl px-4 py-3 transition-all duration-200 ${
                    active
                      ? "bg-blue-600 text-white shadow-md shadow-blue-950/30"
                      : "text-slate-400 hover:bg-white/[0.07] hover:text-white"
                  }`}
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

        {/* SYSTEM STATUS AND LOGOUT */}
        <div className="shrink-0 border-t border-white/10 p-4">
          <div className="mb-3 rounded-xl bg-white/[0.04] p-3">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />

              <p className="text-xs font-semibold text-emerald-400">
                System Active
              </p>
            </div>

            <p className="mt-1.5 text-[11px] text-slate-500">
              Maxpay Administration Panel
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
    </>
  );
}
