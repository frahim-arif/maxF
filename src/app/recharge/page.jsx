
"use client";

import { useEffect, useState } from "react";
import Sidebar from "../../Components/Sidebar";
import api from "@/lib/api";

import {
  Smartphone,
  Wallet,
  CheckCircle2,
  Clock3,
  Zap,
  Menu,
  X,
  History,
  ArrowUpRight,
  ShieldCheck,
  RefreshCw,
  IndianRupee,
} from "lucide-react";

export default function RechargePage() {
  const [mobile, setMobile] = useState("");
  const [operator, setOperator] = useState("Jio");
  const [amount, setAmount] = useState("");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [wallet, setWallet] = useState(0);
  const [notification, setNotification] = useState(null);

  const userId = () => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "null");
      return user?._id || user?.id || null;
    } catch {
      return null;
    }
  };

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3500);
  };

  /* Load User */
  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "null");

      if (user) {
        setWallet(Number(user.wallet || 0));

        if (user._id || user.id) {
          fetchHistory(user._id || user.id);
        }
      }
    } catch (error) {
      console.error("User data error:", error);
    }
  }, []);

  /* Fetch History */
  const fetchHistory = async (id) => {
    if (!id) return;

    try {
      setHistoryLoading(true);

      const response = await api.get(`/recharge/history/${id}`);

      setHistory(response.data.history || []);
    } catch (error) {
      console.error("Recharge History Error:", error);
    } finally {
      setHistoryLoading(false);
    }
  };

  /* Recharge */
  const handleRecharge = async (e) => {
    e.preventDefault();

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      showNotification("error", "Please enter a valid 10 digit mobile number.");
      return;
    }

    const rechargeAmount = Number(amount);

    if (!Number.isFinite(rechargeAmount) || rechargeAmount < 1) {
      showNotification("error", "Please enter a valid recharge amount.");
      return;
    }

    if (rechargeAmount > wallet) {
      showNotification("error", "Insufficient wallet balance. Please add money.");
      return;
    }

    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (!user || !(user._id || user.id)) {
      showNotification("error", "Please login again.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/recharge/create", {
        userId: user._id || user.id,
        mobile,
        operator,
        amount: rechargeAmount,
      });

      if (!response.data.success) {
        throw new Error(response.data.message || "Recharge failed");
      }

      /* Update wallet only when backend returns balance */
      if (response.data.walletBalance !== undefined) {
        const updatedUser = {
          ...user,
          wallet: Number(response.data.walletBalance),
        };

        localStorage.setItem("user", JSON.stringify(updatedUser));
        setWallet(Number(response.data.walletBalance));
      } else {
        showNotification(
          "success",
          response.data.message || "Recharge request submitted."
        );
      }

      await fetchHistory(user._id || user.id);

      setMobile("");
      setAmount("");
      setOperator("Jio");

      showNotification(
        "success",
        response.data.message || "Recharge request submitted successfully."
      );
    } catch (error) {
      console.error("Recharge Error:", error);

      showNotification(
        "error",
        error.response?.data?.message ||
          error.message ||
          "Recharge failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const quickPlans = [199, 299, 399, 599];

  return (
    <main className="min-h-screen flex bg-[#0b1220] text-white">

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/70 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen transition-transform duration-300 ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="relative h-full">
          <button
            onClick={() => setSidebarOpen(false)}
            className="absolute top-4 right-3 z-[60] lg:hidden bg-slate-800 p-2 rounded-lg"
          >
            <X size={20} />
          </button>
          <Sidebar />
        </div>
      </div>

      {/* Main Content */}
      <section className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">

        {/* Notification */}
        {notification && (
          <div
            className={`fixed top-5 right-5 z-[100] max-w-sm p-4 rounded-2xl shadow-2xl border ${
              notification.type === "success"
                ? "bg-emerald-950 border-emerald-500/40 text-emerald-300"
                : "bg-red-950 border-red-500/40 text-red-300"
            }`}
          >
            <div className="flex items-center gap-3">
              {notification.type === "success" ? (
                <CheckCircle2 size={22} />
              ) : (
                <X size={22} />
              )}
              <p className="text-sm font-medium">{notification.message}</p>
            </div>
          </div>
        )}

        {/* Header */}
        <header className="bg-[#151f32] border border-slate-700/70 rounded-3xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-5 shadow-xl">

          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-3 bg-slate-800 hover:bg-slate-700 rounded-xl"
            >
              <Menu size={23} />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <div className="p-2.5 bg-blue-500/15 rounded-xl">
                  <Smartphone className="text-blue-400" size={24} />
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold">
                  Mobile Recharge
                </h1>
              </div>
              <p className="text-slate-400 text-sm mt-2">
                Recharge your mobile quickly and securely.
              </p>
            </div>
          </div>

          {/* Wallet Balance */}
          <div className="bg-gradient-to-r from-emerald-600 to-green-500 px-5 py-4 rounded-2xl flex items-center gap-4 shadow-lg shadow-emerald-900/20">
            <div className="bg-white/20 p-3 rounded-xl">
              <Wallet size={24} />
            </div>
            <div>
              <p className="text-white/80 text-xs font-medium">
                Available Balance
              </p>
              <h2 className="text-2xl font-bold">
                ₹{wallet.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </h2>
            </div>
          </div>
        </header>

        {/* Main Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-7">

          {/* Recharge Form */}
          <div className="xl:col-span-2">
            <div className="bg-[#151f32] border border-slate-700/70 rounded-3xl p-5 sm:p-8 shadow-xl">

              <div className="flex items-center gap-4 mb-8">
                <div className="w-14 h-14 rounded-2xl bg-blue-500/15 flex items-center justify-center">
                  <Smartphone className="text-blue-400" size={28} />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold">
                    New Recharge
                  </h2>
                  <p className="text-slate-400 text-sm mt-1">
                    Enter your mobile recharge details
                  </p>
                </div>
              </div>

              <form onSubmit={handleRecharge} className="space-y-6">

                {/* Mobile Number */}
                <div>
                  <label className="block text-sm font-semibold text-slate-200 mb-3">
                    Mobile Number
                  </label>

                  <div className="relative">
                    <Smartphone
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                      size={20}
                    />
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={mobile}
                      onChange={(e) =>
                        setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))
                      }
                      placeholder="Enter 10 digit mobile number"
                      className="w-full bg-[#0b1220] border border-slate-600 rounded-2xl pl-12 pr-5 py-4 text-white placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
                    />
                  </div>
                </div>

                {/* Operator */}
                <div>
                  <label className="block text-sm font-semibold text-slate-200 mb-3">
                    Select Operator
                  </label>

                  <select
                    value={operator}
                    onChange={(e) => setOperator(e.target.value)}
                    className="w-full bg-[#0b1220] border border-slate-600 rounded-2xl px-5 py-4 text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition cursor-pointer"
                  >
                    <option value="Jio">Jio</option>
                    <option value="Airtel">Airtel</option>
                    <option value="Vi">Vi</option>
                    <option value="BSNL">BSNL</option>
                  </select>
                </div>

                {/* Amount */}
                <div>
                  <label className="block text-sm font-semibold text-slate-200 mb-3">
                    Recharge Amount
                  </label>

                  <div className="relative">
                    <IndianRupee
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                      size={19}
                    />
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="Enter recharge amount"
                      className="w-full bg-[#0b1220] border border-slate-600 rounded-2xl pl-12 pr-5 py-4 text-white placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
                    />
                  </div>
                </div>

                {/* Quick Plans */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-sm font-semibold text-slate-200">
                      Quick Amount
                    </p>
                    <span className="text-xs text-slate-500">
                      Select an amount
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {quickPlans.map((plan) => (
                      <button
                        key={plan}
                        type="button"
                        onClick={() => setAmount(String(plan))}
                        className={`rounded-xl py-4 font-bold border transition ${
                          Number(amount) === plan
                            ? "bg-blue-600 border-blue-400 text-white shadow-lg shadow-blue-900/30"
                            : "bg-[#0b1220] border-slate-700 text-slate-300 hover:border-blue-500 hover:text-white"
                        }`}
                      >
                        ₹{plan}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed py-4 rounded-2xl text-white font-bold text-lg shadow-lg shadow-blue-900/30 transition"
                >
                  {loading ? (
                    <>
                      <RefreshCw size={21} className="animate-spin" />
                      Processing Recharge...
                    </>
                  ) : (
                    <>
                      <Zap size={21} />
                      Recharge Now
                      <ArrowUpRight size={20} />
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                  <ShieldCheck size={15} className="text-emerald-400" />
                  Secure wallet transaction
                </div>
              </form>
            </div>
          </div>

          {/* Right Cards */}
          <div className="space-y-6">

            {/* Preview */}
            <div className="bg-[#151f32] border border-slate-700/70 rounded-3xl p-6 shadow-xl">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Zap size={19} className="text-yellow-400" />
                Recharge Preview
              </h2>

              <div className="mt-6 space-y-5">
                <div className="flex justify-between gap-3">
                  <span className="text-slate-400 text-sm">Mobile</span>
                  <span className="font-semibold text-sm">
                    {mobile || "----------"}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-slate-400 text-sm">Operator</span>
                  <span className="font-semibold text-sm">{operator}</span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-slate-400 text-sm">Amount</span>
                  <span className="font-bold text-emerald-400 text-lg">
                    ₹{amount || "0"}
                  </span>
                </div>

                <div className="border-t border-slate-700 pt-4 flex justify-between">
                  <span className="text-slate-400 text-sm">
                    Balance After Recharge*
                  </span>
                  <span className="text-white font-bold">
                    ₹{Math.max(0, wallet - Number(amount || 0)).toFixed(2)}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-500 mt-4">
                *Estimated balance, assuming the recharge succeeds and no
                additional charges apply.
              </p>
            </div>

            {/* Service Info */}
            <div className="bg-[#151f32] border border-slate-700/70 rounded-3xl p-6 shadow-xl">
              <h2 className="text-lg font-bold">Recharge Information</h2>

              <div className="mt-6 space-y-5">
                <div className="flex items-start gap-3">
                  <div className="bg-emerald-500/15 p-2 rounded-xl">
                    <CheckCircle2 className="text-emerald-400" size={20} />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Wallet Payment</p>
                    <p className="text-slate-400 text-xs mt-1">
                      Recharge amount will be deducted from your wallet.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="bg-blue-500/15 p-2 rounded-xl">
                    <ShieldCheck className="text-blue-400" size={20} />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Secure Processing</p>
                    <p className="text-slate-400 text-xs mt-1">
                      Track your recharge status in transaction history.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="bg-yellow-500/15 p-2 rounded-xl">
                    <Clock3 className="text-yellow-400" size={20} />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Status Updates</p>
                    <p className="text-slate-400 text-xs mt-1">
                      Recharge status depends on provider confirmation.
                    </p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Recharge History */}
        <div className="bg-[#151f32] border border-slate-700/70 rounded-3xl p-5 sm:p-8 shadow-xl mt-7">

          <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold flex items-center gap-3">
                <History className="text-blue-400" />
                Recent Recharges
              </h2>
              <p className="text-slate-400 text-sm mt-2">
                Your latest mobile recharge transactions
              </p>
            </div>

            <button
              onClick={() => {
                const id = userId();
                if (id) fetchHistory(id);
              }}
              disabled={historyLoading}
              className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 px-4 py-2.5 rounded-xl text-sm transition disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={historyLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {historyLoading ? (
            <div className="text-center py-12 text-slate-400">
              Loading recharge history...
            </div>
          ) : history.length === 0 ? (
            <div className="text-center py-14 bg-[#0b1220] rounded-2xl border border-slate-800">
              <History size={36} className="mx-auto text-slate-600 mb-3" />
              <p className="text-slate-300 font-medium">
                No recharge history found
              </p>
              <p className="text-slate-500 text-sm mt-2">
                Your recharge transactions will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead>
                  <tr className="border-b border-slate-700 text-left">
                    <th className="py-4 px-3 text-slate-400 text-xs uppercase">
                      Mobile
                    </th>
                    <th className="py-4 px-3 text-slate-400 text-xs uppercase">
                      Operator
                    </th>
                    <th className="py-4 px-3 text-slate-400 text-xs uppercase">
                      Amount
                    </th>
                    <th className="py-4 px-3 text-slate-400 text-xs uppercase">
                      Status
                    </th>
                    <th className="py-4 px-3 text-slate-400 text-xs uppercase">
                      Transaction ID
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {history.map((item, index) => (
                    <tr
                      key={item._id || index}
                      className="border-b border-slate-800 hover:bg-slate-800/40 transition"
                    >
                      <td className="py-5 px-3 font-semibold">
                        {item.mobile}
                      </td>
                      <td className="px-3 text-slate-300">
                        {item.operator}
                      </td>
                      <td className="px-3 font-bold text-emerald-400">
                        ₹{item.amount}
                      </td>
                      <td className="px-3">
                        <span
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                            item.status === "Success"
                              ? "bg-emerald-500/15 text-emerald-400"
                              : item.status === "Pending"
                              ? "bg-yellow-500/15 text-yellow-400"
                              : "bg-red-500/15 text-red-400"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="px-3 text-cyan-400 text-sm">
                        {item.transactionId || item._id || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </section>
    </main>
  );
}
