
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Menu,
  Wallet,
  RefreshCw,
  ArrowDownToLine,
  ArrowUpFromLine,
  BadgePercent,
  Clock3,
  CheckCircle2,
  XCircle,
  ImagePlus,
  History,
  QrCode,
  ShieldCheck,
  Upload,
  IndianRupee,
  AlertCircle,
} from "lucide-react";

import Sidebar from "../../Components/Sidebar";

const API = "https://maxpayb.onrender.com/api";
const SERVER_URL = "https://maxpayb.onrender.com";

const formatMoney = (amount) =>
  Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const formatDate = (date) => {
  if (!date) return "-";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "-";

  return parsedDate.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const positiveTypes = ["Credit", "Refund", "Commission"];

export default function WalletPage() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [history, setHistory] = useState([]);
  const [orders, setOrders] = useState([]);
  const [paymentSetting, setPaymentSetting] = useState(null);

  const [balance, setBalance] = useState(0);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [adding, setAdding] = useState(false);

  const [addAmount, setAddAmount] = useState("");
  const [paymentReference, setPaymentReference] = useState("");
  const [screenshot, setScreenshot] = useState(null);

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const authHeaders = (currentToken) => ({
    Authorization: `Bearer ${currentToken}`,
  });

  const fetchBalance = async (currentToken) => {
    const res = await fetch(`${API}/wallet/balance`, {
      headers: authHeaders(currentToken),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.message || "Unable to fetch wallet balance");
    }

    setBalance(Number(data.wallet || 0));
  };

  const fetchWalletHistory = async (currentToken) => {
    const res = await fetch(`${API}/wallet/history`, {
      headers: authHeaders(currentToken),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.message || "Unable to fetch wallet history");
    }

    setHistory(data.history || []);
  };

  const fetchOrders = async (currentToken) => {
    const res = await fetch(`${API}/payment/wallet/my-orders`, {
      headers: authHeaders(currentToken),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.message || "Unable to fetch payment requests");
    }

    setOrders(data.orders || []);
  };

  const fetchPaymentSetting = async () => {
    const res = await fetch(`${API}/payment/wallet/qr-details`);
    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.message || "Unable to load payment QR");
    }

    setPaymentSetting(data.setting || data.data || data);
  };

  const loadWalletData = useCallback(async (currentToken) => {
    await Promise.all([
      fetchBalance(currentToken),
      fetchWalletHistory(currentToken),
      fetchOrders(currentToken),
      fetchPaymentSetting(),
    ]);
  }, []);

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (!storedToken || !storedUser) {
      setError("Login session missing. Please login again.");
      setLoading(false);
      return;
    }

    try {
      const parsedUser = JSON.parse(storedUser);

      setToken(storedToken);
      setUser(parsedUser);

      loadWalletData(storedToken)
        .catch((err) => {
          console.error("Wallet Loading Error:", err);
          setError(err.message || "Unable to load wallet");
        })
        .finally(() => setLoading(false));
    } catch (err) {
      console.error(err);
      setError("Invalid login session. Please login again.");
      setLoading(false);
    }
  }, [loadWalletData]);

  const refreshWallet = async () => {
    if (!token) return;

    try {
      setRefreshing(true);
      setError("");
      await loadWalletData(token);
    } catch (err) {
      setError(err.message || "Unable to refresh wallet");
    } finally {
      setRefreshing(false);
    }
  };

  const addMoney = async () => {
    if (!token) {
      setError("Please login again.");
      return;
    }

    const amount = Number(addAmount);

    if (!Number.isFinite(amount) || amount < 1 || amount > 100000) {
      setError("Amount ₹1 se ₹1,00,000 ke beech hona chahiye.");
      return;
    }

    if (Math.round(amount * 100) !== amount * 100) {
      setError("Maximum 2 decimal places allowed.");
      return;
    }

    if (!screenshot) {
      setError("Please upload your payment screenshot.");
      return;
    }

    if (screenshot.size > 5 * 1024 * 1024) {
      setError("Screenshot maximum 5MB ka hona chahiye.");
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(screenshot.type)) {
      setError("Only JPG, PNG aur WEBP images allowed hain.");
      return;
    }

    try {
      setAdding(true);
      setError("");
      setSuccessMessage("");

      const formData = new FormData();

      formData.append("amount", String(amount));
      formData.append("paymentReference", paymentReference.trim());
      formData.append("screenshot", screenshot);

      const res = await fetch(`${API}/payment/wallet/manual-order`, {
        method: "POST",
        headers: authHeaders(token),
        body: formData,
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Payment request failed");
      }

      setSuccessMessage(
        "Payment request submitted successfully. Please wait for admin approval."
      );

      setAddAmount("");
      setPaymentReference("");
      setScreenshot(null);

      const fileInput = document.getElementById("payment-screenshot");

      if (fileInput) {
        fileInput.value = "";
      }

      await loadWalletData(token);
    } catch (err) {
      console.error("Add Money Error:", err);
      setError(err.message || "Something went wrong");
    } finally {
      setAdding(false);
    }
  };

  const totals = useMemo(() => {
    const totalCredit = history
      .filter((item) => positiveTypes.includes(item.type))
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const totalDebit = history
      .filter((item) => item.type === "Debit")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const totalCommission = history
      .filter((item) => item.type === "Commission")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    return {
      totalCredit,
      totalDebit,
      totalCommission,
    };
  }, [history]);

  const qrImage = paymentSetting?.qrImage;

  const qrImageUrl = qrImage
    ? qrImage.startsWith("http") || qrImage.startsWith("data:")
      ? qrImage
      : `${SERVER_URL}${qrImage.startsWith("/") ? "" : "/"}${qrImage}`
    : null;

  const pendingOrders = orders.filter(
    (item) => item.status === "Pending"
  );

  const successfulOrders = orders.filter(
    (item) => item.status === "Success"
  );

  const getStatusStyle = (status) => {
    if (status === "Success") {
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-400";
    }

    if (status === "Rejected") {
      return "border-red-500/30 bg-red-500/10 text-red-400";
    }

    return "border-amber-500/30 bg-amber-500/10 text-amber-300";
  };

  const getTransactionStyle = (type) => {
    if (type === "Commission") {
      return {
        icon: BadgePercent,
        color: "text-emerald-400",
        background: "bg-emerald-500/10",
        sign: "+",
      };
    }

    if (type === "Credit" || type === "Refund") {
      return {
        icon: ArrowDownToLine,
        color: "text-emerald-400",
        background: "bg-emerald-500/10",
        sign: "+",
      };
    }

    return {
      icon: ArrowUpFromLine,
      color: "text-red-400",
      background: "bg-red-500/10",
      sign: "-",
    };
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-white">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-slate-700 border-t-blue-500" />
          <p className="text-sm text-slate-400">Loading your wallet...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen w-full overflow-x-hidden bg-[#080f1d] text-white">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div
        className={`fixed inset-y-0 left-0 z-50 h-screen w-[270px] transition-transform duration-300 lg:sticky lg:top-0 lg:translate-x-0 lg:shrink-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
      </div>

      <section className="min-w-0 flex-1 overflow-x-hidden p-3 sm:p-5 md:p-7 lg:p-8">
        <div className="mx-auto w-full max-w-7xl">
          {/* HEADER */}
          <header className="mb-7 flex items-center gap-3 rounded-2xl border border-white/10 bg-[#111c30] p-4 shadow-lg sm:p-5">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl bg-slate-800 p-2.5 text-white hover:bg-slate-700 lg:hidden"
            >
              <Menu size={22} />
            </button>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
                MaxPay Account
              </p>
              <h1 className="mt-1 text-xl font-bold sm:text-3xl">
                My Wallet
              </h1>
              <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                Welcome back, {user?.name || "User"}
              </p>
            </div>

            <button
              type="button"
              onClick={refreshWallet}
              disabled={refreshing}
              className="flex shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-slate-800 px-3 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-700 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={refreshing ? "animate-spin" : ""}
              />
              <span className="hidden sm:inline">
                {refreshing ? "Refreshing" : "Refresh"}
              </span>
            </button>
          </header>

          {/* ALERTS */}
          {error && (
            <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
              <span className="flex-1">{error}</span>
              <button
                type="button"
                onClick={() => setError("")}
                className="font-bold"
              >
                ×
              </button>
            </div>
          )}

          {successMessage && (
            <div className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
              <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
              <span className="flex-1">{successMessage}</span>
              <button
                type="button"
                onClick={() => setSuccessMessage("")}
                className="font-bold"
              >
                ×
              </button>
            </div>
          )}

          {/* BALANCE HERO */}
          <section className="relative mb-6 overflow-hidden rounded-3xl border border-blue-400/20 bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-800 p-6 shadow-2xl shadow-blue-950/30 sm:p-8">
            <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-28 left-1/3 h-56 w-56 rounded-full bg-indigo-300/10 blur-3xl" />

            <div className="relative flex flex-wrap items-start justify-between gap-5">
              <div>
                <div className="flex items-center gap-2 text-blue-100">
                  <div className="rounded-xl bg-white/15 p-2">
                    <Wallet size={22} />
                  </div>
                  <span className="text-sm font-semibold">
                    Available Wallet Balance
                  </span>
                </div>

                <h2 className="mt-5 break-all text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
                  ₹{formatMoney(balance)}
                </h2>

                <p className="mt-3 text-sm text-blue-100">
                  Your current usable wallet balance
                </p>
              </div>

              <div className="rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm">
                <ShieldCheck size={28} className="text-emerald-200" />
                <p className="mt-2 text-xs font-semibold text-blue-50">
                  Secure Wallet
                </p>
              </div>
            </div>

            <div className="relative mt-7 flex flex-wrap items-center gap-2 text-xs text-blue-100">
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5">
                MaxPay Wallet
              </span>
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5">
                Manual QR Payments
              </span>
            </div>
          </section>

          {/* SUMMARY CARDS */}
          <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <div className="rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 to-slate-900 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">Total Credit</p>
                  <h3 className="mt-3 break-all text-2xl font-bold text-emerald-400 sm:text-3xl">
                    ₹{formatMoney(totals.totalCredit)}
                  </h3>
                </div>
                <div className="rounded-xl bg-emerald-500/15 p-3 text-emerald-400">
                  <ArrowDownToLine size={23} />
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-500">
                All credits, refunds and commissions
              </p>
            </div>

            <div className="rounded-2xl border border-red-500/20 bg-gradient-to-br from-red-500/10 to-slate-900 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">Total Debit</p>
                  <h3 className="mt-3 break-all text-2xl font-bold text-red-400 sm:text-3xl">
                    ₹{formatMoney(totals.totalDebit)}
                  </h3>
                </div>
                <div className="rounded-xl bg-red-500/15 p-3 text-red-400">
                  <ArrowUpFromLine size={23} />
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-500">
                Total wallet deductions
              </p>
            </div>

            <div className="rounded-2xl border border-amber-500/20 bg-gradient-to-br from-amber-500/10 to-slate-900 p-5 sm:col-span-2 xl:col-span-1">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">Total Commission</p>
                  <h3 className="mt-3 break-all text-2xl font-bold text-amber-300 sm:text-3xl">
                    ₹{formatMoney(totals.totalCommission)}
                  </h3>
                </div>
                <div className="rounded-xl bg-amber-500/15 p-3 text-amber-300">
                  <BadgePercent size={23} />
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-500">
                Commission credited to your wallet
              </p>
            </div>
          </section>

          {/* QUICK REQUEST SUMMARY */}
          <section className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <p className="text-xs text-slate-400">Total Requests</p>
              <h3 className="mt-2 text-2xl font-bold">
                {orders.length}
              </h3>
            </div>

            <div className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.05] p-4">
              <p className="text-xs text-slate-400">Pending Requests</p>
              <h3 className="mt-2 text-2xl font-bold text-amber-300">
                {pendingOrders.length}
              </h3>
            </div>

            <div className="col-span-2 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.05] p-4 sm:col-span-1">
              <p className="text-xs text-slate-400">Approved Requests</p>
              <h3 className="mt-2 text-2xl font-bold text-emerald-400">
                {successfulOrders.length}
              </h3>
            </div>
          </section>

          {/* ADD MONEY */}
          <section className="mb-8 overflow-hidden rounded-3xl border border-white/10 bg-[#111c30] shadow-xl">
            <div className="border-b border-white/10 p-5 sm:p-7">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-500/15 p-3 text-blue-400">
                  <QrCode size={24} />
                </div>
                <div>
                  <h2 className="text-xl font-bold sm:text-2xl">
                    Add Money to Wallet
                  </h2>
                  <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                    Pay using the QR code and submit your payment details.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-7 p-5 sm:p-7 lg:grid-cols-2">
              {/* QR PANEL */}
              <div>
                <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-200">
                  <QrCode size={18} className="text-blue-400" />
                  Scan & Pay
                </h3>

                <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
                  {qrImageUrl ? (
                    <div className="rounded-xl bg-white p-3">
                      <img
                        src={qrImageUrl}
                        alt="MaxPay Wallet Payment QR Code"
                        className="mx-auto max-h-[320px] w-full max-w-[300px] object-contain"
                      />
                    </div>
                  ) : (
                    <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 text-center">
                      <QrCode size={42} className="text-slate-600" />
                      <p className="mt-3 font-semibold text-slate-300">
                        QR Code Not Available
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Admin has not uploaded a payment QR code.
                      </p>
                    </div>
                  )}

                  {paymentSetting?.payeeName && (
                    <div className="mt-4 text-center">
                      <p className="font-bold text-white">
                        {paymentSetting.payeeName}
                      </p>
                      {paymentSetting?.upiId && (
                        <p className="mt-1 break-all text-sm text-slate-400">
                          UPI ID: {paymentSetting.upiId}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-start gap-3 rounded-xl border border-blue-500/20 bg-blue-500/10 p-4">
                  <ShieldCheck
                    size={20}
                    className="mt-0.5 shrink-0 text-blue-400"
                  />
                  <p className="text-xs leading-relaxed text-blue-100">
                    Make payment only to the QR code displayed here. Submit
                    the correct UTR and payment screenshot for verification.
                  </p>
                </div>
              </div>

              {/* PAYMENT FORM */}
              <div>
                <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-200">
                  <Upload size={18} className="text-blue-400" />
                  Submit Payment Details
                </h3>

                <div className="space-y-5">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-300">
                      Amount (₹)
                    </label>
                    <div className="relative">
                      <IndianRupee
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                      />
                      <input
                        type="number"
                        min="1"
                        max="100000"
                        step="0.01"
                        value={addAmount}
                        onChange={(e) => setAddAmount(e.target.value)}
                        placeholder="Enter amount"
                        className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3.5 pl-11 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      Minimum ₹1 and maximum ₹1,00,000.
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-300">
                      UTR / Transaction Reference
                      <span className="ml-1 text-slate-500">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      value={paymentReference}
                      onChange={(e) => setPaymentReference(e.target.value)}
                      placeholder="Enter UTR number"
                      className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3.5 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-300">
                      Payment Screenshot
                    </label>

                    <label
                      htmlFor="payment-screenshot"
                      className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-600 bg-slate-950/70 px-4 py-7 text-center transition hover:border-blue-500 hover:bg-blue-500/5"
                    >
                      <ImagePlus size={30} className="text-blue-400" />
                      <span className="mt-3 text-sm font-semibold text-slate-200">
                        {screenshot ? "Change Screenshot" : "Upload Screenshot"}
                      </span>
                      <span className="mt-1 text-xs text-slate-500">
                        JPG, PNG or WEBP · Maximum 5MB
                      </span>
                      {screenshot && (
                        <span className="mt-3 max-w-full break-all text-xs text-emerald-400">
                          {screenshot.name}
                        </span>
                      )}
                    </label>

                    <input
                      id="payment-screenshot"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) =>
                        setScreenshot(e.target.files?.[0] || null)
                      }
                      className="hidden"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={addMoney}
                    disabled={adding || !qrImageUrl}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-4 text-sm font-bold text-white shadow-lg shadow-blue-950/30 transition hover:from-blue-500 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 sm:text-base"
                  >
                    {adding ? (
                      <>
                        <RefreshCw size={18} className="animate-spin" />
                        Submitting Request...
                      </>
                    ) : (
                      <>
                        <Upload size={18} />
                        Submit Payment Request
                      </>
                    )}
                  </button>

                  <p className="text-center text-xs leading-relaxed text-amber-300/80">
                    Your wallet will be credited only after the admin
                    verifies and approves your payment.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* PAYMENT REQUESTS */}
          <section className="mb-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-amber-500/10 p-2.5 text-amber-300">
                  <Clock3 size={21} />
                </div>
                <div>
                  <h2 className="text-xl font-bold">My Payment Requests</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Track your QR payment approvals
                  </p>
                </div>
              </div>

              <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-300">
                {pendingOrders.length} Pending
              </span>
            </div>

            {orders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-700 bg-white/[0.03] p-8 text-center">
                <Clock3 size={32} className="mx-auto text-slate-600" />
                <p className="mt-3 font-semibold text-slate-300">
                  No Payment Requests Yet
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Your submitted payment requests will appear here.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {orders.map((order) => (
                  <div
                    key={order._id}
                    className="rounded-2xl border border-white/10 bg-[#111c30] p-5 transition hover:border-white/20"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-slate-500">
                          Payment Amount
                        </p>
                        <h3 className="mt-1 text-2xl font-bold">
                          ₹{formatMoney(order.amount)}
                        </h3>
                      </div>

                      <span
                        className={`rounded-full border px-3 py-1.5 text-xs font-bold ${getStatusStyle(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </div>

                    <div className="mt-5 space-y-2 border-t border-white/10 pt-4">
                      <div className="flex flex-wrap justify-between gap-2 text-xs">
                        <span className="text-slate-500">Order ID</span>
                        <span className="break-all text-right text-slate-300">
                          {order.merchantOrderId}
                        </span>
                      </div>

                      {order.paymentReference && (
                        <div className="flex flex-wrap justify-between gap-2 text-xs">
                          <span className="text-slate-500">UTR Reference</span>
                          <span className="break-all text-right text-slate-300">
                            {order.paymentReference}
                          </span>
                        </div>
                      )}

                      <div className="flex flex-wrap justify-between gap-2 text-xs">
                        <span className="text-slate-500">Submitted</span>
                        <span className="text-right text-slate-300">
                          {formatDate(order.createdAt)}
                        </span>
                      </div>

                      {order.reviewRemark && (
                        <div className="mt-3 rounded-xl bg-slate-950/70 p-3">
                          <p className="text-xs text-slate-500">
                            Admin Remark
                          </p>
                          <p className="mt-1 break-words text-sm text-slate-300">
                            {order.reviewRemark}
                          </p>
                        </div>
                      )}
                    </div>

                    {order.status === "Success" && (
                      <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-500/10 p-3 text-xs text-emerald-400">
                        <CheckCircle2 size={17} />
                        Payment approved. Wallet credited.
                      </div>
                    )}

                    {order.status === "Rejected" && (
                      <div className="mt-4 flex items-center gap-2 rounded-xl bg-red-500/10 p-3 text-xs text-red-400">
                        <XCircle size={17} />
                        Payment request rejected.
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* TRANSACTION HISTORY */}
          <section className="mb-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-500/10 p-2.5 text-blue-400">
                  <History size={21} />
                </div>
                <div>
                  <h2 className="text-xl font-bold">
                    Wallet Transaction History
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    All wallet credits, debits and commissions
                  </p>
                </div>
              </div>

              <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-400">
                {history.length} Transactions
              </span>
            </div>

            {history.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-700 bg-white/[0.03] p-8 text-center">
                <History size={32} className="mx-auto text-slate-600" />
                <p className="mt-3 font-semibold text-slate-300">
                  No Transactions Found
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Your wallet transaction history will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111c30]">
                <div className="divide-y divide-white/[0.07]">
                  {history.map((item) => {
                    const style = getTransactionStyle(item.type);
                    const TransactionIcon = style.icon;

                    return (
                      <div
                        key={item._id}
                        className="flex flex-wrap items-center justify-between gap-4 p-4 transition hover:bg-white/[0.03] sm:p-5"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <div
                            className={`shrink-0 rounded-xl p-3 ${style.background} ${style.color}`}
                          >
                            <TransactionIcon size={21} />
                          </div>

                          <div className="min-w-0">
                            <h3 className="break-words text-sm font-bold text-white sm:text-base">
                              {item.type === "Commission"
                                ? "Wallet Commission"
                                : `${item.service || "Wallet"} ${item.type}`}
                            </h3>

                            <p className="mt-1 break-words text-xs text-slate-400">
                              {item.remark || "Wallet transaction"}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {formatDate(item.createdAt)}
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0 text-right">
                          <p className={`text-lg font-bold sm:text-xl ${style.color}`}>
                            {style.sign}₹{formatMoney(item.amount)}
                          </p>

                          <span className="mt-1 inline-block rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-semibold text-slate-400">
                            {item.type}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* FOOTER */}
          <footer className="border-t border-white/10 py-6 text-center">
            <p className="text-xs font-semibold tracking-wide text-slate-500">
              MAXPAY • USER WALLET
            </p>
            <p className="mt-1 text-[11px] text-slate-600">
              Secure payments · Transparent transactions
            </p>
          </footer>
        </div>
      </section>
    </main>
  );
}
