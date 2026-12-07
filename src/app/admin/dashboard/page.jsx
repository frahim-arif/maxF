
"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

import {
  Users,
  Smartphone,
  Landmark,
  Receipt,
  RefreshCw,
  Activity,
  ArrowUpRight,
  ShieldCheck,
  CircleDollarSign,
  Clock,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://maxpayb.onrender.com/api";

export default function AdminDashboardPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalTransactions: 0,
    totalRechargeAmount: 0,
    totalDmtAmount: 0,
    totalBbpsAmount: 0,
    totalRevenue: 0,
  });

  const [history, setHistory] = useState([]);

  const handleLogout = useCallback(() => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("admin");
    router.replace("/admin/login");
  }, [router]);

  const fetchDashboard = useCallback(async (token) => {
    try {
      setRefreshing(true);
      setError("");

      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      const statsRes = await axios.get(
        `${API_URL}/admin/stats`,
        config
      );

      if (!statsRes.data.success) {
        throw new Error("Dashboard statistics load failed");
      }

      setStats({
        totalUsers: Number(statsRes.data.stats?.totalUsers || 0),
        totalTransactions: Number(
          statsRes.data.stats?.totalTransactions || 0
        ),
        totalRechargeAmount: Number(
          statsRes.data.stats?.totalRechargeAmount || 0
        ),
        totalDmtAmount: Number(
          statsRes.data.stats?.totalDmtAmount || 0
        ),
        totalBbpsAmount: Number(
          statsRes.data.stats?.totalBbpsAmount || 0
        ),
        totalRevenue: Number(
          statsRes.data.stats?.totalRevenue || 0
        ),
      });

      const historyRes = await axios.get(
        `${API_URL}/admin/recharges`,
        config
      );

      setHistory(
        Array.isArray(historyRes.data.recharges)
          ? historyRes.data.recharges.slice(0, 10)
          : []
      );
    } catch (err) {
      console.error(
        "Dashboard Error:",
        err.response?.data || err.message
      );

      if (
        err.response?.status === 401 ||
        err.response?.status === 403
      ) {
        handleLogout();
        return;
      }

      setError(
        err.response?.data?.message ||
          err.message ||
          "Dashboard data load nahi ho saka."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [handleLogout]);

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    const adminData = localStorage.getItem("admin");

    if (!token || !adminData) {
      router.replace("/admin/login");
      return;
    }

    try {
      const admin = JSON.parse(adminData);

      if (admin.role !== "admin") {
        handleLogout();
        return;
      }
    } catch {
      handleLogout();
      return;
    }

    fetchDashboard(token);
  }, [router, handleLogout, fetchDashboard]);

  const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    });

  const cards = [
    {
      title: "Total Users",
      value: formatAmount(stats.totalUsers),
      icon: Users,
      color: "blue",
      description: "Registered customers",
    },
    {
      title: "Total Transactions",
      value: formatAmount(stats.totalTransactions),
      icon: Activity,
      color: "purple",
      description: "All transactions",
    },
    {
      title: "Recharge Volume",
      value: `₹${formatAmount(stats.totalRechargeAmount)}`,
      icon: Smartphone,
      color: "cyan",
      description: "Total recharge amount",
    },
    {
      title: "DMT Volume",
      value: `₹${formatAmount(stats.totalDmtAmount)}`,
      icon: Landmark,
      color: "orange",
      description: "Money transfer amount",
    },
    {
      title: "BBPS Volume",
      value: `₹${formatAmount(stats.totalBbpsAmount)}`,
      icon: Receipt,
      color: "pink",
      description: "Bill payment amount",
    },
    {
      title: "Total Revenue",
      value: `₹${formatAmount(stats.totalRevenue)}`,
      icon: CircleDollarSign,
      color: "green",
      description: "Total platform revenue",
    },
  ];

  const colorStyles = {
    blue: "bg-blue-50 text-blue-600",
    purple: "bg-purple-50 text-purple-600",
    cyan: "bg-cyan-50 text-cyan-600",
    orange: "bg-orange-50 text-orange-600",
    pink: "bg-pink-50 text-pink-600",
    green: "bg-emerald-50 text-emerald-600",
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f5f7fb] flex items-center justify-center p-5">
        <div className="text-center">
          <div className="w-14 h-14 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <h2 className="text-lg font-bold text-gray-800 mt-5">
            Loading Maxpay Dashboard...
          </h2>
          <p className="text-sm text-gray-500 mt-2">
            Please wait while we fetch your data
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f7fb]">

      {/* TOP HEADER */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-xl border-b border-gray-200/70 px-5 lg:px-9 py-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-xl lg:text-2xl font-bold text-gray-900">
              Dashboard Overview
            </h1>
            <p className="text-xs lg:text-sm text-gray-500 mt-1">
              Welcome to Maxpay Administration
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                const token = localStorage.getItem("adminToken");
                if (token) fetchDashboard(token);
              }}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-sm font-semibold transition disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <div className="hidden sm:flex items-center gap-3 pl-3 border-l border-gray-200">
              <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center">
                <ShieldCheck size={21} />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-800">
                  Administrator
                </p>
                <p className="text-xs text-gray-500">
                  Maxpay Admin
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* DASHBOARD BODY */}
      <div className="p-5 lg:p-9 max-w-[1600px] mx-auto">

        {/* WELCOME BANNER */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#172554] via-[#1d4ed8] to-[#2563eb] p-6 lg:p-9 text-white shadow-xl shadow-blue-900/10">
          <div className="relative z-10 max-w-xl">
            <p className="text-blue-200 text-xs font-bold tracking-[2px] uppercase">
              Maxpay Management
            </p>

            <h2 className="text-2xl lg:text-3xl font-bold mt-3">
              Welcome Back, Admin!
            </h2>

            <p className="text-blue-100 text-sm mt-3 leading-6">
              Manage your customers, recharges, money transfers and bill payments from one place.
            </p>

            <div className="flex flex-wrap gap-3 mt-6">
              <button
                onClick={() => router.push("/admin/users")}
                className="bg-white text-blue-700 px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-blue-50 transition"
              >
                Manage Users
              </button>

              <button
                onClick={() => router.push("/admin/transactions")}
                className="bg-white/10 border border-white/30 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-white/20 transition"
              >
                View Transactions
              </button>
            </div>
          </div>

          <div className="absolute -right-10 -top-24 w-72 h-72 rounded-full border-[35px] border-white/10" />
          <div className="absolute right-20 -bottom-32 w-72 h-72 rounded-full bg-white/5" />

          <div className="hidden lg:flex absolute right-16 top-1/2 -translate-y-1/2 w-32 h-32 rounded-3xl bg-white/10 border border-white/20 items-center justify-center rotate-6">
            <CircleDollarSign size={75} className="text-white/90" />
          </div>
        </div>

        {/* SECTION TITLE */}
        <div className="flex items-center justify-between mt-9 mb-5">
          <div>
            <h2 className="text-lg lg:text-xl font-bold text-gray-900">
              Business Statistics
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Your platform performance at a glance
            </p>
          </div>

          <span className="hidden sm:flex items-center gap-2 text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-2 rounded-full">
            <Activity size={14} />
            Live Overview
          </span>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="mb-6 p-4 rounded-2xl border border-red-200 bg-red-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-red-700">{error}</p>

            <button
              onClick={() => {
                const token = localStorage.getItem("adminToken");
                if (token) fetchDashboard(token);
              }}
              className="flex items-center justify-center gap-2 bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-semibold"
            >
              <RefreshCw size={15} />
              Try Again
            </button>
          </div>
        )}

        {/* STATISTICS CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="bg-white rounded-2xl p-5 lg:p-6 border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      {card.title}
                    </p>

                    <h3 className="text-2xl lg:text-3xl font-extrabold text-gray-900 mt-4 break-words">
                      {card.value}
                    </h3>

                    <p className="text-xs text-gray-400 mt-2">
                      {card.description}
                    </p>
                  </div>

                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${colorStyles[card.color]}`}>
                    <Icon size={23} />
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-xs text-gray-400">
                    Overall statistics
                  </span>
                  <ArrowUpRight size={17} className="text-gray-400" />
                </div>
              </div>
            );
          })}
        </div>

        {/* RECENT RECHARGES */}
        <div className="mt-9 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-5 lg:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100">
            <div>
              <h2 className="text-lg lg:text-xl font-bold text-gray-900">
                Recent Recharges
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Latest customer recharge activities
              </p>
            </div>

            <button
              onClick={() => router.push("/admin/recharges")}
              className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition"
            >
              View All Recharges
              <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px]">
              <thead>
                <tr className="bg-gray-50/80">
                  <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Mobile Number
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Operator
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {history.map((item) => {
                  const status = String(
                    item.status || "Unknown"
                  ).toLowerCase();

                  const statusStyle =
                    status === "success"
                      ? "bg-emerald-50 text-emerald-700"
                      : status === "pending"
                      ? "bg-amber-50 text-amber-700"
                      : status === "failed"
                      ? "bg-red-50 text-red-700"
                      : "bg-gray-100 text-gray-600";

                  return (
                    <tr
                      key={item._id}
                      className="hover:bg-blue-50/30 transition"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                            <Smartphone size={17} />
                          </div>
                          <span className="font-semibold text-gray-800">
                            {item.mobile || "-"}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-5 text-sm text-gray-600">
                        {item.operator || "-"}
                      </td>

                      <td className="px-6 py-5 font-bold text-gray-900">
                        ₹{formatAmount(item.amount)}
                      </td>

                      <td className="px-6 py-5">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold capitalize ${statusStyle}`}>
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {item.status || "Unknown"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {history.length === 0 && (
              <div className="py-14 text-center">
                <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto text-gray-400">
                  <Clock size={26} />
                </div>
                <h3 className="text-gray-800 font-semibold mt-4">
                  No Recent Recharges
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  Recharge activities will appear here.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* FOOTER */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 py-7 text-xs text-gray-400">
          <p>© 2026 Maxpay. All rights reserved.</p>
          <p className="flex items-center gap-2">
            <ShieldCheck size={14} />
            Secure Admin Dashboard
          </p>
        </div>

      </div>
    </main>
  );
}
