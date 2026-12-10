"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import Sidebar from "../../Components/Sidebar";
import api from "@/lib/api";

import {
  Menu,
  RefreshCw,
  History,
  Wallet,
  TrendingUp,
  CalendarDays,
  Receipt,
  ArrowUpRight,
  Clock,
  Smartphone,
} from "lucide-react";

const money = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function MyCommissionPage() {
  const router = useRouter();

  const [token, setToken] = useState("");
  const [summary, setSummary] = useState({
    totalCommission: 0,
    todayCommission: 0,
    totalTransactions: 0,
  });

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [error, setError] = useState("");

  // FETCH COMMISSION DATA
  const fetchCommission = useCallback(async (authToken) => {
    if (!authToken) return;

    try {
      setLoading(true);
      setError("");

      const response = await api.get("/recharge/my-commission", {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (response.data?.success) {
        setSummary({
          totalCommission: Number(
            response.data.summary?.totalCommission || 0
          ),
          todayCommission: Number(
            response.data.summary?.todayCommission || 0
          ),
          totalTransactions: Number(
            response.data.summary?.totalTransactions || 0
          ),
        });

        setHistory(
          Array.isArray(response.data.history)
            ? response.data.history
            : []
        );
      } else {
        setError(
          response.data?.message || "Commission data load nahi ho saka."
        );
      }
    } catch (err) {
      console.error("Commission Error:", err);

      setError(
        err.response?.data?.message ||
          "Commission data load nahi ho saka."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // LOGIN CHECK AND INITIAL LOAD
  useEffect(() => {
    const savedToken = localStorage.getItem("token");

    if (!savedToken) {
      router.replace("/login");
      setLoading(false);
      return;
    }

    setToken(savedToken);
    fetchCommission(savedToken);
  }, [router, fetchCommission]);

  // REFRESH
  const handleRefresh = () => {
    if (token) {
      fetchCommission(token);
    }
  };

  // DATE FORMAT
  const formatDate = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "-";
    }

    return parsedDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // SUMMARY CARDS
  const cards = [
    {
      title: "Total Commission",
      amount: summary.totalCommission,
      icon: Wallet,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      title: "Today's Commission",
      amount: summary.todayCommission,
      icon: TrendingUp,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      title: "Total Transactions",
      amount: summary.totalTransactions,
      icon: Receipt,
      color: "text-purple-400",
      bg: "bg-purple-500/10",
      isCount: true,
    },
  ];

  return (
    <main className="flex min-h-screen w-full max-w-full overflow-x-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-gray-900 text-white">

      {/* MOBILE SIDEBAR OVERLAY */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* RESPONSIVE SIDEBAR */}
      <div
        className={`
          fixed inset-y-0 left-0 z-50 h-screen w-[270px]
          transition-transform duration-300
          lg:sticky lg:top-0 lg:translate-x-0 lg:shrink-0
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
      </div>

      {/* MAIN CONTENT */}
      <section className="min-w-0 w-full flex-1 overflow-x-hidden p-3 sm:p-5 md:p-7 lg:p-8">

        {/* TOP HEADER */}
        <header className="mb-6 flex min-w-0 items-center gap-3 rounded-2xl border border-slate-800 bg-[#111c30] p-4 shadow-xl sm:p-5">

          <button
            type="button"
            aria-label="Open navigation"
            onClick={() => setSidebarOpen(true)}
            className="shrink-0 rounded-xl bg-slate-800 p-2.5 text-white hover:bg-slate-700 lg:hidden"
          >
            <Menu size={23} />
          </button>

          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-bold sm:text-3xl">
              My Commission
            </h1>

            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              Apni recharge commission aur earning history dekhein.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading || !token}
            className="flex shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50 sm:px-4 sm:text-sm"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />

            <span className="hidden sm:inline">
              Refresh
            </span>
          </button>
        </header>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* SUMMARY CARDS */}
        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.06] p-5 shadow-lg"
              >
                <div className="flex items-center justify-between gap-3">

                  <div className="min-w-0">
                    <p className="text-sm text-slate-400">
                      {card.title}
                    </p>

                    <h2 className="mt-3 break-all text-2xl font-bold sm:text-3xl">
                      {loading
                        ? "..."
                        : card.isCount
                          ? card.amount
                          : `₹${money(card.amount)}`}
                    </h2>
                  </div>

                  <div
                    className={`shrink-0 rounded-xl p-3 ${card.bg} ${card.color}`}
                  >
                    <Icon size={25} />
                  </div>

                </div>
              </div>
            );
          })}

        </div>

        {/* COMMISSION HISTORY */}
        <section className="w-full min-w-0">

          {/* SECTION HEADER */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

            <div>
              <h2 className="text-xl font-bold sm:text-2xl">
                Commission History
              </h2>

              <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                Your recharge commission and earning records.
              </p>
            </div>

            <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
              Total: {loading ? "..." : history.length}
            </span>

          </div>

          {/* LOADING */}
          {loading && (
            <div className="rounded-2xl border border-white/10 bg-white/[0.05] py-16 text-center">

              <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-500/20 border-t-blue-500" />

              <p className="text-sm text-slate-400">
                Loading commission history...
              </p>

            </div>
          )}

          {/* EMPTY STATE */}
          {!loading && !error && history.length === 0 && (
            <div className="rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-16 text-center">

              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-white/5">
                <Wallet size={30} className="text-slate-400" />
              </div>

              <h3 className="text-lg font-bold text-white">
                No Commission Found
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Successful recharge commission yahan dikhegi.
              </p>

            </div>
          )}

          {/* HISTORY DATA */}
          {!loading && history.length > 0 && (
            <>

              {/* MOBILE CARD VIEW */}
              <div className="space-y-4 lg:hidden">

                {history.map((item, index) => (
                  <div
                    key={item._id || index}
                    className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.06] p-4 shadow-lg transition hover:bg-white/[0.09] sm:p-5"
                  >

                    {/* SERVICE + AMOUNT */}
                    <div className="flex min-w-0 items-start justify-between gap-3">

                      <div className="min-w-0 flex-1">

                        <p className="text-xs text-slate-400">
                          Service
                        </p>

                        <div className="mt-2 flex items-center gap-2">
                          <Smartphone
                            size={17}
                            className="shrink-0 text-blue-400"
                          />

                          <h3 className="break-words text-base font-bold text-white">
                            {item.service || "Recharge"}
                          </h3>
                        </div>

                      </div>

                      <div className="shrink-0 text-right">

                        <p className="text-xs text-slate-400">
                          Commission
                        </p>

                        <p className="mt-1 break-all text-lg font-bold text-emerald-400">
                          +₹{money(item.amount)}
                        </p>

                      </div>

                    </div>

                    {/* REMARK */}
                    <div className="mt-5 border-t border-white/10 pt-4">

                      <p className="text-xs text-slate-400">
                        Remark
                      </p>

                      <p className="mt-1 break-words text-sm font-medium text-slate-200">
                        {item.remark || "Commission"}
                      </p>

                    </div>

                    {/* DATE */}
                    <div className="mt-4 flex items-start gap-2 border-t border-white/10 pt-3">

                      <Clock
                        size={15}
                        className="mt-0.5 shrink-0 text-slate-500"
                      />

                      <p className="break-words text-xs text-slate-400">
                        {formatDate(item.createdAt)}
                      </p>

                    </div>

                  </div>
                ))}

              </div>

              {/* DESKTOP TABLE VIEW */}
              <div className="hidden overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] shadow-xl lg:block">

                <div className="overflow-x-auto">

                  <table className="w-full min-w-[750px] text-left">

                    <thead className="bg-slate-800/80">
                      <tr>

                        <th className="px-6 py-5 text-sm font-semibold text-slate-300">
                          Service
                        </th>

                        <th className="px-6 py-5 text-sm font-semibold text-slate-300">
                          Remark
                        </th>

                        <th className="px-6 py-5 text-sm font-semibold text-slate-300">
                          Date
                        </th>

                        <th className="px-6 py-5 text-right text-sm font-semibold text-slate-300">
                          Commission
                        </th>

                      </tr>
                    </thead>

                    <tbody>

                      {history.map((item, index) => (
                        <tr
                          key={item._id || index}
                          className="border-t border-white/10 transition hover:bg-white/[0.05]"
                        >

                          <td className="px-6 py-5 text-sm font-medium text-white">

                            <div className="flex items-center gap-2">

                              <Receipt
                                size={16}
                                className="text-blue-400"
                              />

                              {item.service || "Recharge"}

                            </div>

                          </td>

                          <td className="px-6 py-5 text-sm text-slate-300">
                            {item.remark || "Commission"}
                          </td>

                          <td className="px-6 py-5 text-sm text-slate-400 whitespace-nowrap">

                            <div className="flex items-center gap-2">

                              <Clock size={14} />

                              {formatDate(item.createdAt)}

                            </div>

                          </td>

                          <td className="px-6 py-5 text-right whitespace-nowrap">

                            <span className="font-bold text-emerald-400">
                              +₹{money(item.amount)}
                            </span>

                            <ArrowUpRight
                              size={14}
                              className="ml-1 inline text-emerald-400"
                            />

                          </td>

                        </tr>
                      ))}

                    </tbody>

                  </table>

                </div>
              </div>

            </>
          )}

        </section>

        {/* FOOTER */}
        <footer className="mt-10 pb-5 text-center text-xs text-slate-600">
          MaxPay • User Commission History
        </footer>

      </section>
    </main>
  );
}