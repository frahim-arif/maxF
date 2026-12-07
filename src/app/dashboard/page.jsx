
"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

import {
  Wallet,
  TrendingUp,
  Activity,
  Menu,
  LogOut,
  CreditCard,
  ArrowUpRight,
  Receipt,
  RefreshCw,
  Smartphone,
  X,
} from "lucide-react";

import Sidebar from "../../Components/Sidebar";

export default function DashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [stats, setStats] = useState({
    totalRecharge: 0,
    totalTransactions: 0,
    cashback: 0,
  });

  // =========================
  // FETCH TRANSACTION HISTORY
  // =========================

  const fetchHistory = useCallback(async (userId, token) => {
    if (!userId || !token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setErrorMessage("");

      const response = await axios.get(
        `https://maxpayb.onrender.com/api/transactions/all/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const historyData = response.data?.transactions || [];
      const apiStats = response.data?.stats || {};

      setHistory(historyData);

      setStats({
        totalRecharge: Number(apiStats.totalRechargeAmount || 0),
        totalTransactions: Number(apiStats.totalTransactions || 0),
        cashback: Math.floor(
          Number(apiStats.totalRechargeAmount || 0) * 0.02
        ),
      });
    } catch (error) {
      console.error("Dashboard history error:", error);

      setErrorMessage(
        error.response?.data?.message ||
        "Unable to load transaction history."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // =========================
  // LOAD USER
  // =========================

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (!storedUser || !token) {
      router.replace("/login");
      return;
    }

    try {
      const parsedUser = JSON.parse(storedUser);
      const userId = parsedUser._id || parsedUser.id;

      if (!userId) {
        throw new Error("User ID missing");
      }

      setUser(parsedUser);

      fetchHistory(userId, token);
    } catch (error) {
      console.error("User data error:", error);

      localStorage.removeItem("user");
      localStorage.removeItem("token");

      router.replace("/login");
    }
  }, [router, fetchHistory]);

  // =========================
  // LOGOUT
  // =========================

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    router.replace("/login");
  };

  // =========================
  // REFRESH
  // =========================

  const handleRefresh = () => {
    const token = localStorage.getItem("token");
    const userId = user?._id || user?.id;

    fetchHistory(userId, token);
  };

  // =========================
  // STAT CARDS
  // =========================

  const statCards = [
    {
      title: "Wallet Balance",
      value: `₹${Number(user?.wallet || 0).toLocaleString("en-IN")}`,
      icon: Wallet,
      color: "text-emerald-400",
      iconBg: "bg-emerald-500/10",
    },
    {
      title: "Total Recharge",
      value: `₹${stats.totalRecharge.toLocaleString("en-IN")}`,
      icon: TrendingUp,
      color: "text-cyan-400",
      iconBg: "bg-cyan-500/10",
    },
    {
      title: "Transactions",
      value: stats.totalTransactions,
      icon: Activity,
      color: "text-pink-400",
      iconBg: "bg-pink-500/10",
    },
    {
      title: "Cashback",
      value: `₹${stats.cashback.toLocaleString("en-IN")}`,
      icon: CreditCard,
      color: "text-amber-400",
      iconBg: "bg-amber-500/10",
    },
  ];

  return (
    <main className="flex min-h-screen w-full overflow-x-hidden bg-[#080f1e] text-white">

      {/* =========================
          MOBILE OVERLAY
      ========================= */}

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* =========================
          SIDEBAR
      ========================= */}

      <div
        className={`
          fixed inset-y-0 left-0 z-50
          h-screen w-[270px]
          transition-transform duration-300
          lg:sticky lg:top-0 lg:translate-x-0
          lg:shrink-0
          ${
            sidebarOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }
        `}
      >
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
      </div>

      {/* =========================
          MAIN CONTENT
      ========================= */}

      <section className="min-w-0 min-h-screen flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">

        {/* TOPBAR */}
        <header className="flex items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#111c30] p-4 shadow-xl sm:p-5">

          <div className="flex min-w-0 items-center gap-3 sm:gap-4">

            {/* MOBILE MENU */}
            <button
              type="button"
              aria-label="Open sidebar"
              className="shrink-0 rounded-xl bg-slate-800 p-2 text-white transition hover:bg-slate-700 lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={24} />
            </button>

            <div className="min-w-0">
              <h1 className="text-xl font-bold text-white sm:text-3xl">
                Dashboard
              </h1>

              <p className="mt-1 truncate text-xs text-slate-400 sm:text-sm">
                Welcome back, {user?.name || "User"} 👋
              </p>
            </div>

          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">

            {/* WALLET */}
            <div className="hidden items-center gap-3 rounded-xl border border-slate-700 bg-[#17243a] px-4 py-3 sm:flex">

              <div className="rounded-lg bg-emerald-500/10 p-2">
                <Wallet className="text-emerald-400" size={21} />
              </div>

              <div>
                <p className="text-xs text-slate-400">
                  Wallet Balance
                </p>

                <h3 className="font-bold text-white">
                  ₹{Number(user?.wallet || 0).toLocaleString("en-IN")}
                </h3>
              </div>

            </div>

            {/* LOGOUT */}
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-xl bg-red-600 px-3 py-3 text-white shadow-lg transition hover:bg-red-500 sm:px-5"
            >
              <LogOut size={19} />

              <span className="hidden sm:block">
                Logout
              </span>
            </button>

          </div>

        </header>

        {/* =========================
            HERO SECTION
        ========================= */}

        <section className="relative mt-7 overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-800 p-6 shadow-2xl sm:p-10 lg:p-12">

          <div className="pointer-events-none absolute -right-10 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-32 right-40 h-64 w-64 rounded-full bg-blue-300/10 blur-3xl" />

          <div className="relative z-10">

            <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-blue-200">
              Your Personal Account
            </p>

            <h2 className="break-words text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
              Hello, {user?.name || "User"} 👋
            </h2>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-blue-100 sm:text-lg">
              Recharge your mobile, pay bills, manage your wallet
              and track all your transactions from one place.
            </p>

            <button
              type="button"
              onClick={() => router.push("/recharge")}
              className="mt-7 flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-bold text-blue-700 shadow-lg transition hover:scale-105 hover:bg-blue-50"
            >
              Start Recharge
              <ArrowUpRight size={20} />
            </button>

          </div>

        </section>

        {/* =========================
            STATISTICS
        ========================= */}

        <section className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

          {statCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="rounded-2xl border border-slate-800 bg-[#111c30] p-6 shadow-xl transition hover:-translate-y-1 hover:border-slate-600"
              >

                <div className="flex items-center justify-between gap-3">

                  <p className="font-medium text-slate-400">
                    {card.title}
                  </p>

                  <div className={`${card.iconBg} rounded-xl p-3`}>
                    <Icon className={card.color} size={23} />
                  </div>

                </div>

                <h3 className="mt-7 break-words text-3xl font-bold text-white sm:text-4xl">
                  {card.value}
                </h3>

                <p className="mt-3 text-xs text-slate-500">
                  Account overview
                </p>

              </div>
            );
          })}

        </section>

        {/* =========================
            RECENT TRANSACTIONS
        ========================= */}

        <section className="mt-8 rounded-2xl border border-slate-800 bg-[#111c30] p-5 shadow-xl sm:p-7">

          {/* HEADER */}
          <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

            <div>
              <h2 className="flex items-center gap-2 text-xl font-bold text-white sm:text-2xl">
                <Receipt className="text-blue-400" size={25} />
                Recent Transactions
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                Your recent recharge, DMT and BBPS activity
              </p>
            </div>

            <div className="flex flex-wrap gap-2">

              <button
                type="button"
                onClick={handleRefresh}
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-[#17243a] px-4 py-3 text-slate-300 transition hover:bg-slate-700 disabled:opacity-50"
              >
                <RefreshCw
                  size={17}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>

              <button
                type="button"
                onClick={() => router.push("/transactions")}
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-500"
              >
                View All
                <ArrowUpRight size={18} />
              </button>

            </div>

          </div>

          {/* LOADING */}
          {loading ? (

            <div className="py-16 text-center">

              <RefreshCw
                className="mx-auto mb-3 animate-spin text-blue-400"
                size={30}
              />

              <p className="text-slate-400">
                Loading transactions...
              </p>

            </div>

          ) : errorMessage ? (

            /* ERROR */
            <div className="rounded-xl border border-red-500/20 bg-red-500/5 py-12 text-center">

              <p className="font-semibold text-red-400">
                {errorMessage}
              </p>

              <button
                type="button"
                onClick={handleRefresh}
                className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-red-500"
              >
                Try Again
              </button>

            </div>

          ) : history.length === 0 ? (

            /* EMPTY STATE */
            <div className="rounded-xl border border-slate-800 bg-[#0b1526] py-16 text-center">

              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-800">
                <Receipt className="text-slate-400" size={30} />
              </div>

              <h3 className="text-lg font-semibold text-white">
                No Transactions Yet
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Your recent transactions will appear here.
              </p>

              <button
                type="button"
                onClick={() => router.push("/recharge")}
                className="mt-5 font-semibold text-blue-400 transition hover:text-blue-300"
              >
                Start your first recharge →
              </button>

            </div>

          ) : (

            /* TRANSACTION TABLE */
            <div className="overflow-x-auto rounded-xl border border-slate-800">

              <table className="w-full min-w-[950px] text-left">

                <thead className="bg-[#17243a]">
                  <tr>
                    {[
                      "Type",
                      "Details",
                      "Mobile / Consumer",
                      "Amount",
                      "Transaction ID",
                      "Status",
                      "Date",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-slate-300"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>

                  {history.map((item) => (

                    <tr
                      key={item._id}
                      className="border-t border-slate-800 transition hover:bg-[#17243a]"
                    >

                      <td className="px-5 py-5 font-medium text-white">
                        {item.type || "-"}
                      </td>

                      <td className="px-5 py-5 text-slate-300">
                        {item.details || "-"}
                      </td>

                      <td className="px-5 py-5 text-slate-300">
                        {item.mobile || "-"}
                      </td>

                      <td className="px-5 py-5 font-bold text-emerald-400">
                        ₹{item.amount ?? 0}
                      </td>

                      <td className="px-5 py-5 text-cyan-400">
                        {item.transactionId || "-"}
                      </td>

                      <td className="px-5 py-5">

                        <span
                          className={`
                            rounded-full px-3 py-1.5 text-xs font-semibold
                            ${
                              item.status === "Success"
                                ? "bg-emerald-500/10 text-emerald-400"
                                : item.status === "Pending"
                                ? "bg-amber-500/10 text-amber-400"
                                : "bg-red-500/10 text-red-400"
                            }
                          `}
                        >
                          {item.status || "Unknown"}
                        </span>

                      </td>

                      <td className="whitespace-nowrap px-5 py-5 text-sm text-slate-400">
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleString("en-IN")
                          : "-"}
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </section>

        {/* FOOTER */}
        <footer className="mt-8 pb-4 text-center text-xs text-slate-600">
          Maxpay • User Dashboard
        </footer>

      </section>

    </main>
  );
}
