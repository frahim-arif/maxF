
"use client";

import { useEffect, useState } from "react";
import Sidebar from "../../Components/Sidebar";
import api from "@/lib/api";

export default function TransactionsPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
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

      setHistory(response.data.history || []);
    } catch (error) {
      console.log("Transaction history error:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusClass = (status) => {
    if (status === "Success") {
      return "bg-green-500/15 text-green-400 border-green-500/20";
    }

    if (status === "Pending") {
      return "bg-yellow-500/15 text-yellow-400 border-yellow-500/20";
    }

    return "bg-red-500/15 text-red-400 border-red-500/20";
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <main className="min-h-screen flex bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800">
      <Sidebar />

      <section className="flex-1 min-w-0 p-3 sm:p-5 lg:p-8 overflow-hidden">

        {/* Header */}
        <div className="glass border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-7 shadow-xl mb-5 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white">
                Transactions
              </h1>

              <p className="text-gray-400 mt-2 text-sm sm:text-base">
                View all your recharge history 🚀
              </p>
            </div>

            <div className="bg-blue-500/10 border border-blue-400/20 rounded-xl px-4 py-3">
              <p className="text-gray-400 text-xs sm:text-sm">
                Total Transactions
              </p>
              <p className="text-white text-xl font-bold">
                {history.length}
              </p>
            </div>
          </div>
        </div>

        {/* Transaction Container */}
        <div className="glass rounded-2xl sm:rounded-3xl border border-white/10 overflow-hidden shadow-2xl">

          {/* Section Header */}
          <div className="flex items-center justify-between gap-3 p-4 sm:p-5 border-b border-white/10">
            <div>
              <h2 className="text-white font-semibold text-base sm:text-lg">
                Recharge History
              </h2>
              <p className="text-gray-500 text-xs sm:text-sm mt-1">
                Your recent recharge transactions
              </p>
            </div>

            <button
              onClick={fetchHistory}
              disabled={loading}
              className="text-sm px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white transition"
            >
              Refresh
            </button>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="py-16 text-center">
              <div className="w-9 h-9 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-400 text-sm">
                Loading transactions...
              </p>
            </div>
          ) : history.length === 0 ? (
            /* Empty State */
            <div className="py-16 px-4 text-center">
              <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">📱</span>
              </div>

              <h3 className="text-white font-semibold text-lg">
                No Transactions Found
              </h3>

              <p className="text-gray-400 text-sm mt-2">
                Your recharge history will appear here.
              </p>
            </div>
          ) : (
            <>
              {/* MOBILE CARD VIEW */}
              <div className="block lg:hidden p-3 sm:p-4 space-y-3">
                {history.map((item) => (
                  <div
                    key={item._id}
                    className="bg-white/[0.04] border border-white/10 rounded-xl p-4 hover:bg-white/[0.07] transition"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-gray-400 text-xs">
                          Mobile Number
                        </p>

                        <p className="text-white font-semibold text-base mt-1 break-all">
                          {item.mobile || "-"}
                        </p>
                      </div>

                      <span
                        className={`${getStatusClass(
                          item.status
                        )} border px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap`}
                      >
                        {item.status || "Unknown"}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-white/10">
                      <div>
                        <p className="text-gray-500 text-xs">
                          Operator
                        </p>
                        <p className="text-gray-200 text-sm font-medium mt-1">
                          {item.operator || "-"}
                        </p>
                      </div>

                      <div>
                        <p className="text-gray-500 text-xs">
                          Amount
                        </p>
                        <p className="text-green-400 text-base font-bold mt-1">
                          ₹ {Number(item.amount || 0).toFixed(2)}
                        </p>
                      </div>

                      <div className="col-span-2">
                        <p className="text-gray-500 text-xs">
                          Transaction Date
                        </p>
                        <p className="text-gray-300 text-xs sm:text-sm mt-1">
                          {formatDate(item.createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* DESKTOP TABLE VIEW */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full min-w-[750px]">
                  <thead className="bg-white/10">
                    <tr>
                      <th className="text-left text-gray-300 text-sm font-semibold px-6 py-4">
                        Mobile
                      </th>

                      <th className="text-left text-gray-300 text-sm font-semibold px-6 py-4">
                        Operator
                      </th>

                      <th className="text-left text-gray-300 text-sm font-semibold px-6 py-4">
                        Amount
                      </th>

                      <th className="text-left text-gray-300 text-sm font-semibold px-6 py-4">
                        Status
                      </th>

                      <th className="text-left text-gray-300 text-sm font-semibold px-6 py-4">
                        Date
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {history.map((item) => (
                      <tr
                        key={item._id}
                        className="border-t border-white/10 hover:bg-white/5 transition"
                      >
                        <td className="px-6 py-4 text-gray-300">
                          {item.mobile || "-"}
                        </td>

                        <td className="px-6 py-4 text-gray-300">
                          {item.operator || "-"}
                        </td>

                        <td className="px-6 py-4 text-green-400 font-bold">
                          ₹ {Number(item.amount || 0).toFixed(2)}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`${getStatusClass(
                              item.status
                            )} border px-4 py-1 rounded-full text-xs font-semibold`}
                          >
                            {item.status || "Unknown"}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-gray-400 text-sm">
                          {formatDate(item.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        <p className="text-center text-gray-600 text-xs mt-5">
          Maxpay · Transaction History
        </p>
      </section>
    </main>
  );
}
