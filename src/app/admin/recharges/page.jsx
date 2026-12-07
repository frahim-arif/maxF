"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "axios";

import {
  Smartphone,
  CircleCheckBig,
  CircleX,
  Clock3,
  RefreshCw,
  Search,
  Receipt,
  TrendingUp,
  Wallet,
  CalendarDays,
  Filter,
  ArrowUpRight,
  Activity,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://maxpayb.onrender.com/api";

export default function AdminRechargePage() {
  const [recharges, setRecharges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // FETCH RECHARGES
  const fetchRecharges = async () => {
    try {
      setRefreshing(true);
      setError("");

      const token = localStorage.getItem("adminToken");

      const response = await axios.get(
        `${API_URL}/recharge/all`,
        {
          headers: token
            ? { Authorization: `Bearer ${token}` }
            : {},
        }
      );

      const data = response.data;

      setRecharges(
        Array.isArray(data.recharges)
          ? data.recharges
          : Array.isArray(data)
          ? data
          : []
      );
    } catch (err) {
      console.error(
        "Recharge Fetch Error:",
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.message ||
        "Recharge data load nahi ho saka."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRecharges();
  }, []);

  // NORMALIZE STATUS
  const getStatus = (status) =>
    String(status || "Unknown").toLowerCase();

  // TOTALS
  const totalAmount = recharges.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  );

  const successCount = recharges.filter(
    (item) => getStatus(item.status) === "success"
  ).length;

  const failedCount = recharges.filter(
    (item) => getStatus(item.status) === "failed"
  ).length;

  const pendingCount = recharges.filter(
    (item) => getStatus(item.status) === "pending"
  ).length;

  const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    });

  // SEARCH AND FILTER
  const filteredRecharges = useMemo(() => {
    return recharges.filter((item) => {
      const query = search.toLowerCase().trim();

      const matchesSearch =
        !query ||
        String(item.mobile || "").toLowerCase().includes(query) ||
        String(item.operator || "").toLowerCase().includes(query) ||
        String(item.transactionId || "").toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        getStatus(item.status) === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [recharges, search, statusFilter]);

  // STATISTIC CARDS
  const cards = [
    {
      title: "Total Recharges",
      value: recharges.length,
      description: "All recharge transactions",
      icon: Smartphone,
      color: "blue",
    },
    {
      title: "Successful",
      value: successCount,
      description: "Successfully completed",
      icon: CircleCheckBig,
      color: "green",
    },
    {
      title: "Pending",
      value: pendingCount,
      description: "Awaiting confirmation",
      icon: Clock3,
      color: "orange",
    },
    {
      title: "Failed",
      value: failedCount,
      description: "Failed transactions",
      icon: CircleX,
      color: "red",
    },
  ];

  const colorStyles = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    orange: "bg-orange-50 text-orange-600",
    red: "bg-red-50 text-red-600",
  };

  const getStatusStyle = (status) => {
    const value = getStatus(status);

    if (value === "success") {
      return "bg-emerald-50 text-emerald-700";
    }

    if (value === "pending") {
      return "bg-amber-50 text-amber-700";
    }

    if (value === "failed") {
      return "bg-red-50 text-red-700";
    }

    return "bg-gray-100 text-gray-600";
  };

  return (
    <main className="min-h-screen bg-[#f5f7fb] p-5 lg:p-9">

      <div className="max-w-[1600px] mx-auto">

        {/* PAGE HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">

          <div>
            <div className="flex items-center gap-2 text-blue-600 text-xs font-bold uppercase tracking-[2px]">
              <Activity size={15} />
              Maxpay Management
            </div>

            <h1 className="text-2xl lg:text-3xl font-extrabold text-gray-900 mt-2">
              Recharge History
            </h1>

            <p className="text-sm text-gray-500 mt-2">
              Monitor and manage all customer recharge transactions.
            </p>
          </div>

          <button
            onClick={fetchRecharges}
            disabled={refreshing}
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-5 py-3 rounded-xl font-semibold text-sm shadow-lg shadow-blue-600/20 transition"
          >
            <RefreshCw
              size={17}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh Data
          </button>

        </div>

        {/* ERROR */}
        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-red-700">
              {error}
            </p>

            <button
              onClick={fetchRecharges}
              className="bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-semibold"
            >
              Try Again
            </button>
          </div>
        )}

        {/* STATISTICS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-6">

          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="bg-white rounded-2xl p-5 lg:p-6 border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      {card.title}
                    </p>

                    <h2 className="text-3xl font-extrabold text-gray-900 mt-4">
                      {card.value}
                    </h2>
                  </div>

                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${colorStyles[card.color]}`}>
                    <Icon size={24} />
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-gray-100">
                  <p className="text-xs text-gray-400">
                    {card.description}
                  </p>
                </div>
              </div>
            );
          })}

        </div>

        {/* TOTAL AMOUNT CARD */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#172554] via-blue-700 to-blue-600 p-6 lg:p-8 text-white shadow-xl shadow-blue-900/10 mb-8">

          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center">
                <Wallet size={23} />
              </div>

              <p className="text-blue-100 font-medium text-sm">
                Total Recharge Amount
              </p>
            </div>

            <h2 className="text-3xl lg:text-4xl font-extrabold mt-5">
              ₹{formatAmount(totalAmount)}
            </h2>

            <p className="text-blue-200 text-xs mt-3">
              Combined amount of recorded recharge transactions
            </p>
          </div>

          <div className="absolute -right-10 -top-20 w-64 h-64 rounded-full border-[35px] border-white/10" />

          <div className="absolute right-20 -bottom-24 w-52 h-52 rounded-full bg-white/5" />

          <TrendingUp
            size={90}
            className="absolute right-12 top-1/2 -translate-y-1/2 text-white/10 hidden sm:block"
          />

        </div>

        {/* TRANSACTION TABLE */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

          {/* TABLE HEADER */}
          <div className="p-5 lg:p-6 border-b border-gray-100">

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">

              <div>
                <div className="flex items-center gap-2">
                  <Receipt size={21} className="text-blue-600" />

                  <h2 className="text-lg font-bold text-gray-900">
                    All Recharge Transactions
                  </h2>
                </div>

                <p className="text-sm text-gray-500 mt-1">
                  View and search customer recharge records.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">

                {/* SEARCH */}
                <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 px-4 py-3 rounded-xl min-w-0 sm:w-[280px]">
                  <Search size={18} className="text-gray-400 shrink-0" />

                  <input
                    type="text"
                    placeholder="Search mobile, operator, ID..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="bg-transparent outline-none text-sm w-full text-gray-700 placeholder:text-gray-400"
                  />
                </div>

                {/* STATUS FILTER */}
                <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 px-3 rounded-xl">
                  <Filter size={17} className="text-gray-400" />

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="bg-transparent outline-none py-3 text-sm text-gray-700 cursor-pointer"
                  >
                    <option value="All">All Status</option>
                    <option value="Success">Success</option>
                    <option value="Pending">Pending</option>
                    <option value="Failed">Failed</option>
                  </select>
                </div>

              </div>
            </div>

          </div>

          {/* TABLE BODY */}
          {loading ? (
            <div className="py-20 text-center">
              <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />

              <p className="text-gray-500 text-sm mt-4">
                Loading recharge transactions...
              </p>
            </div>
          ) : filteredRecharges.length === 0 ? (
            <div className="py-16 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto text-gray-400">
                <Smartphone size={29} />
              </div>

              <h3 className="font-bold text-gray-800 mt-4">
                {recharges.length === 0
                  ? "No Recharge Found"
                  : "No Matching Transactions"}
              </h3>

              <p className="text-sm text-gray-500 mt-2">
                {recharges.length === 0
                  ? "Recharge transactions will appear here."
                  : "Try changing your search or status filter."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">

              <table className="w-full min-w-[950px]">

                <thead>
                  <tr className="bg-gray-50/80">
                    <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                      Mobile
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                      Operator
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                      Transaction ID
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                      Status
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">

                  {filteredRecharges.map((item) => {
                    const date = item.createdAt
                      ? new Date(item.createdAt)
                      : null;

                    const validDate =
                      date && !Number.isNaN(date.getTime());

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

                        <td className="px-6 py-5 text-sm text-gray-600 font-medium">
                          <span className="font-mono">
                            {item.transactionId || "-"}
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold capitalize ${getStatusStyle(item.status)}`}>
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                            {item.status || "Unknown"}
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <CalendarDays size={15} />

                            {validDate
                              ? date.toLocaleString("en-IN", {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })
                              : "-"}
                          </div>
                        </td>

                      </tr>
                    );
                  })}

                </tbody>

              </table>

            </div>
          )}

          {/* TABLE FOOTER */}
          {!loading && recharges.length > 0 && (
            <div className="px-5 lg:px-6 py-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-2">
              <p className="text-xs text-gray-500">
                Showing {filteredRecharges.length} of {recharges.length} transactions
              </p>

              <p className="text-xs text-gray-400 flex items-center gap-1">
                <ArrowUpRight size={14} />
                Maxpay Recharge Management
              </p>
            </div>
          )}

        </div>

        {/* FOOTER */}
        <div className="py-7 text-center text-xs text-gray-400">
          © 2026 Maxpay. All rights reserved.
        </div>

      </div>
    </main>
  );
}