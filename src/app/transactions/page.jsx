
"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Menu,
  RefreshCw,
  History,
  Smartphone,
  Wallet,
  CalendarDays,
  CheckCircle2,
  Clock3,
  XCircle,
} from "lucide-react";

import Sidebar from "../../Components/Sidebar";
import api from "@/lib/api";

export default function TransactionsPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // FETCH TRANSACTION HISTORY
  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true);

      const storedUser = localStorage.getItem("user");

      if (!storedUser) {
        setHistory([]);
        return;
      }

      const user = JSON.parse(storedUser);
      const userId = user._id || user.id;

      if (!userId) {
        setHistory([]);
        return;
      }

      const response = await api.get(
        `/recharge/history/${userId}`
      );

      setHistory(
        Array.isArray(response.data?.history)
          ? response.data.history
          : []
      );
    } catch (error) {
      console.error("Transaction history error:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  // STATUS COLOR
  const getStatusClass = (status) => {
    switch (status?.toLowerCase()) {
      case "success":
        return "bg-green-500/10 text-green-400 border-green-500/30";

      case "pending":
        return "bg-yellow-500/10 text-yellow-400 border-yellow-500/30";

      case "failed":
        return "bg-red-500/10 text-red-400 border-red-500/30";

      default:
        return "bg-slate-500/10 text-slate-400 border-slate-500/30";
    }
  };

  // STATUS ICON
  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "success":
        return <CheckCircle2 size={14} />;

      case "pending":
        return <Clock3 size={14} />;

      case "failed":
        return <XCircle size={14} />;

      default:
        return <History size={14} />;
    }
  };

  // FORMAT DATE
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

  // TOTAL AMOUNT
  const totalAmount = history.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );

  const successfulTransactions = history.filter(
    (item) => item.status?.toLowerCase() === "success"
  ).length;

  const pendingTransactions = history.filter(
    (item) => item.status?.toLowerCase() === "pending"
  ).length;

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
              Transactions
            </h1>

            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              View all your recharge transactions and history.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchHistory}
            disabled={loading}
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

        {/* SUMMARY CARDS */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

          {/* TOTAL TRANSACTIONS */}
          <div className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.06] p-5 shadow-lg">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-slate-400">
                  Total Transactions
                </p>

                <h2 className="mt-3 text-3xl font-bold">
                  {history.length}
                </h2>
              </div>

              <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
                <History size={25} />
              </div>
            </div>
          </div>

          {/* SUCCESSFUL */}
          <div className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.06] p-5 shadow-lg">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-slate-400">
                  Successful
                </p>

                <h2 className="mt-3 text-3xl font-bold text-green-400">
                  {successfulTransactions}
                </h2>
              </div>

              <div className="rounded-xl bg-green-500/10 p-3 text-green-400">
                <CheckCircle2 size={25} />
              </div>
            </div>
          </div>

          {/* TOTAL RECHARGE AMOUNT */}
          <div className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.06] p-5 shadow-lg sm:col-span-2 xl:col-span-1">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-slate-400">
                  Total Recharge Amount
                </p>

                <h2 className="mt-3 break-all text-2xl font-bold text-emerald-400 sm:text-3xl">
                  ₹{totalAmount.toFixed(2)}
                </h2>
              </div>

              <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-400">
                <Wallet size={25} />
              </div>
            </div>
          </div>
        </div>

        {/* TRANSACTION HISTORY */}
        <section className="w-full min-w-0">

          {/* SECTION HEADER */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold sm:text-2xl">
                Recharge History
              </h2>

              <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                Your recent recharge transactions
              </p>
            </div>

            <span className="rounded-full border border-yellow-500/20 bg-yellow-500/10 px-3 py-1.5 text-xs font-semibold text-yellow-300">
              Pending: {pendingTransactions}
            </span>
          </div>

          {/* LOADING */}
          {loading && (
            <div className="rounded-2xl border border-white/10 bg-white/[0.05] py-16 text-center">
              <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-500/20 border-t-blue-500" />

              <p className="text-sm text-slate-400">
                Loading transactions...
              </p>
            </div>
          )}

          {/* EMPTY STATE */}
          {!loading && history.length === 0 && (
            <div className="rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-16 text-center">

              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-white/5">
                <Smartphone size={30} className="text-slate-400" />
              </div>

              <h3 className="text-lg font-bold text-white">
                No Transactions Found
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Your recharge history will appear here.
              </p>
            </div>
          )}

          {/* TRANSACTIONS */}
          {!loading && history.length > 0 && (
            <>
              {/* MOBILE CARD VIEW */}
              <div className="space-y-4 lg:hidden">

                {history.map((item) => (
                  <div
                    key={item._id}
                    className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.06] p-4 shadow-lg transition hover:bg-white/[0.09] sm:p-5"
                  >

                    {/* MOBILE + STATUS */}
                    <div className="flex min-w-0 items-start justify-between gap-3">

                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-slate-400">
                          Mobile Number
                        </p>

                        <div className="mt-2 flex items-center gap-2">
                          <Smartphone
                            size={17}
                            className="shrink-0 text-blue-400"
                          />

                          <h3 className="break-all text-base font-bold text-white">
                            {item.mobile || "-"}
                          </h3>
                        </div>
                      </div>

                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-semibold ${getStatusClass(item.status)}`}
                      >
                        {getStatusIcon(item.status)}
                        {item.status || "Unknown"}
                      </span>
                    </div>

                    {/* DETAILS */}
                    <div className="mt-5 grid grid-cols-2 gap-4 border-t border-white/10 pt-4">

                      <div className="min-w-0">
                        <p className="text-xs text-slate-400">
                          Operator
                        </p>

                        <p className="mt-1 break-words text-sm font-semibold text-slate-200">
                          {item.operator || "-"}
                        </p>
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs text-slate-400">
                          Amount
                        </p>

                        <p className="mt-1 break-all text-lg font-bold text-emerald-400">
                          ₹{Number(item.amount || 0).toFixed(2)}
                        </p>
                      </div>

                    </div>

                    {/* DATE */}
                    <div className="mt-4 flex items-start gap-2 border-t border-white/10 pt-3">
                      <CalendarDays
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
                          Mobile Number
                        </th>

                        <th className="px-6 py-5 text-sm font-semibold text-slate-300">
                          Operator
                        </th>

                        <th className="px-6 py-5 text-sm font-semibold text-slate-300">
                          Amount
                        </th>

                        <th className="px-6 py-5 text-sm font-semibold text-slate-300">
                          Status
                        </th>

                        <th className="px-6 py-5 text-sm font-semibold text-slate-300">
                          Date
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {history.map((item) => (
                        <tr
                          key={item._id}
                          className="border-t border-white/10 transition hover:bg-white/[0.05]"
                        >

                          <td className="px-6 py-5 text-sm font-medium text-white">
                            <div className="flex items-center gap-2">
                              <Smartphone
                                size={16}
                                className="text-blue-400"
                              />
                              {item.mobile || "-"}
                            </div>
                          </td>

                          <td className="px-6 py-5 text-sm text-slate-300">
                            {item.operator || "-"}
                          </td>

                          <td className="px-6 py-5 text-sm font-bold text-emerald-400">
                            ₹{Number(item.amount || 0).toFixed(2)}
                          </td>

                          <td className="px-6 py-5">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${getStatusClass(item.status)}`}
                            >
                              {getStatusIcon(item.status)}
                              {item.status || "Unknown"}
                            </span>
                          </td>

                          <td className="px-6 py-5 text-sm text-slate-400">
                            {formatDate(item.createdAt)}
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
          Maxpay • User Transaction History
        </footer>

      </section>
    </main>
  );
}
