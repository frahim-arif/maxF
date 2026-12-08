
"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import Sidebar from "../../Components/Sidebar";
import {
  Wallet,
  TrendingUp,
  CalendarDays,
  Receipt,
  RefreshCw,
  ArrowUpRight,
  Clock,
} from "lucide-react";

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://maxpayb.onrender.com/api";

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
  const [error, setError] = useState("");

  const fetchCommission = async (authToken) => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API}/recharge/my-commission`,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      if (response.data.success) {
        setSummary(response.data.summary);
        setHistory(response.data.history || []);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Commission data load nahi ho saka."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const savedToken = localStorage.getItem("token");

    if (!savedToken) {
      router.replace("/login");
      return;
    }

    setToken(savedToken);
    fetchCommission(savedToken);
  }, [router]);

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
    <div className="min-h-screen bg-[#080d18] text-white">
      <Sidebar />

      <main className="md:ml-64 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">
              My Commission
            </h1>
            <p className="text-gray-400 text-sm mt-2">
              Apni recharge commission aur earning history dekhein.
            </p>
          </div>

          <button
            onClick={() => token && fetchCommission(token)}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mb-8">
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="rounded-2xl border border-white/10 bg-[#111a2b] p-5 shadow-lg"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-400">
                      {card.title}
                    </p>
                    <h2 className="text-2xl font-bold mt-3">
                      {loading
                        ? "..."
                        : card.isCount
                        ? card.amount
                        : `₹${money(card.amount)}`}
                    </h2>
                  </div>

                  <div className={`p-3 rounded-xl ${card.bg} ${card.color}`}>
                    <Icon size={24} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <section className="rounded-2xl border border-white/10 bg-[#111a2b] overflow-hidden">
          <div className="flex items-center gap-2 p-5 border-b border-white/10">
            <CalendarDays className="text-blue-400" size={20} />
            <h2 className="font-bold text-lg">
              Commission History
            </h2>
          </div>

          {loading ? (
            <div className="p-10 text-center text-gray-400">
              Loading commission history...
            </div>
          ) : history.length === 0 ? (
            <div className="p-10 text-center">
              <Wallet className="mx-auto text-gray-500 mb-3" size={35} />
              <p className="text-gray-300 font-medium">
                No commission found
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Successful recharge commission yahan dikhegi.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-white/5 text-gray-400">
                  <tr>
                    <th className="p-4">Service</th>
                    <th className="p-4">Remark</th>
                    <th className="p-4">Date</th>
                    <th className="p-4 text-right">Commission</th>
                  </tr>
                </thead>

                <tbody>
                  {history.map((item) => (
                    <tr
                      key={item._id}
                      className="border-t border-white/5 hover:bg-white/[0.03]"
                    >
                      <td className="p-4">
                        <span className="rounded-lg bg-blue-500/10 text-blue-300 px-3 py-1">
                          {item.service}
                        </span>
                      </td>

                      <td className="p-4 text-gray-300 min-w-[180px]">
                        {item.remark || "Commission"}
                      </td>

                      <td className="p-4 text-gray-400 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Clock size={14} />
                          {new Date(item.createdAt).toLocaleString("en-IN")}
                        </div>
                      </td>

                      <td className="p-4 text-right whitespace-nowrap">
                        <span className="text-emerald-400 font-bold">
                          +₹{money(item.amount)}
                        </span>
                        <ArrowUpRight
                          size={14}
                          className="inline ml-1 text-emerald-400"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
