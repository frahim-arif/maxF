
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Menu,
  Wallet,
  RefreshCw,
  ArrowDownToLine,
  ArrowUpFromLine,
  BadgePercent,
  CheckCircle2,
  XCircle,
  QrCode,
  Upload,
  IndianRupee,
  History,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

import Sidebar from "../../Components/Sidebar";

const API = "https://maxpayb.onrender.com/api";
const SERVER_URL = "https://maxpayb.onrender.com";

// MONEY FORMAT
const formatMoney = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

// DATE FORMAT
const formatDate = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

// AUTH HEADERS
const authHeaders = (token) => ({
  Authorization: `Bearer ${token}`,
});

export default function WalletPage() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // WALLET DATA
  const [balance, setBalance] = useState(0);
  const [history, setHistory] = useState([]);
  const [orders, setOrders] = useState([]);
  const [paymentSetting, setPaymentSetting] = useState(null);

  // ADMIN RETAILER COMMISSION RULES
  const [retailerRules, setRetailerRules] = useState([]);

  // WALLET DEPOSIT COMMISSION
  const [commissionRule, setCommissionRule] = useState({
    commissionType: "Percent",
    retailerCommission: 0,
  });

  // PAYMENT FORM
  const [amount, setAmount] = useState("");
  const [paymentReference, setPaymentReference] = useState("");
  const [screenshot, setScreenshot] = useState(null);

  // LOADING STATES
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [adding, setAdding] = useState(false);

  // MESSAGES
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // LOAD WALLET DATA
  const loadWalletData = useCallback(async (currentToken) => {
    const headers = authHeaders(currentToken);

    const [
      balanceRes,
      historyRes,
      ordersRes,
      settingRes,
      commissionRes,
      retailerRulesRes,
    ] = await Promise.all([
      fetch(`${API}/wallet/balance`, { headers }),
      fetch(`${API}/wallet/history`, { headers }),
      fetch(`${API}/payment/wallet/my-orders`, { headers }),
      fetch(`${API}/payment/wallet/qr-details`),
      fetch(`${API}/payment/wallet/commission-details`, {
        headers,
      }),

      // Retailer commission API
     fetch(`${API}/commission/all`, {
  headers,
}).catch(() => null),
    ]);

    const [
      balanceData,
      historyData,
      ordersData,
      settingData,
      commissionData,
    ] = await Promise.all([
      balanceRes.json(),
      historyRes.json(),
      ordersRes.json(),
      settingRes.json(),
      commissionRes.json(),
    ]);

    // RETAILER RULE RESPONSE
    let retailerRulesData = null;

    if (retailerRulesRes) {
      retailerRulesData = await retailerRulesRes
        .json()
        .catch(() => null);
    }

    // BALANCE VALIDATION
    if (!balanceRes.ok || !balanceData.success) {
      throw new Error(
        balanceData.message || "Wallet balance load nahi hua."
      );
    }

    // HISTORY VALIDATION
    if (!historyRes.ok || !historyData.success) {
      throw new Error(
        historyData.message || "Transaction history load nahi hui."
      );
    }

    // ORDERS VALIDATION
    if (!ordersRes.ok || !ordersData.success) {
      throw new Error(
        ordersData.message || "Payment requests load nahi hui."
      );
    }

    // QR VALIDATION
    if (!settingRes.ok || !settingData.success) {
      throw new Error(
        settingData.message || "Payment QR load nahi hua."
      );
    }

    // WALLET COMMISSION VALIDATION
    if (!commissionRes.ok || !commissionData.success) {
      throw new Error(
        commissionData.message || "Commission details load nahi hui."
      );
    }

    // SET WALLET DATA
    setBalance(Number(balanceData.wallet || 0));
    setHistory(historyData.history || []);
    setOrders(ordersData.orders || []);

    setPaymentSetting(
      settingData.setting || settingData.data || settingData
    );

    // WALLET DEPOSIT COMMISSION
    setCommissionRule({
      commissionType: commissionData.commissionType || "Percent",
      retailerCommission: Number(
        commissionData.retailerCommission || 0
      ),
    });

   // ACTIVE RETAILER COMMISSION RULES
if (
  retailerRulesRes?.ok &&
  retailerRulesData?.success
) {
  const activeRetailerRules = (
    retailerRulesData.commissions || []
  )
    .filter(
      (rule) =>
        rule.status === "Active" &&
        Number(rule.retailerCommission) > 0
    )
    .map((rule) => ({
      _id: rule._id,
      service: rule.service,
      operator: rule.operator,
      commissionType: rule.commissionType,
      retailerCommission: rule.retailerCommission,
    }));

  setRetailerRules(activeRetailerRules);
} else {
  setRetailerRules([]);

  console.error(
    "Commission API Error:",
    retailerRulesData?.message || "API unavailable"
  );
}
  }, []);

  // INITIAL LOAD
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (!storedToken || !storedUser) {
      setError(
        "Login session nahi mila. Please dobara login karein."
      );

      setLoading(false);
      return;
    }

    try {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));

      loadWalletData(storedToken)
        .catch((err) => {
          console.error("Wallet Error:", err);

          setError(
            err.message || "Wallet load nahi hua."
          );
        })
        .finally(() => {
          setLoading(false);
        });
    } catch (err) {
      console.error(err);

      setError(
        "Login session invalid hai. Please dobara login karein."
      );

      setLoading(false);
    }
  }, [loadWalletData]);

  // REFRESH WALLET
  const refreshWallet = async () => {
    if (!token) return;

    try {
      setRefreshing(true);
      setError("");

      await loadWalletData(token);
    } catch (err) {
      setError(
        err.message || "Wallet refresh nahi hua."
      );
    } finally {
      setRefreshing(false);
    }
  };

  // COMMISSION PREVIEW
  const enteredAmount = Number(amount);

  const validPreviewAmount =
    Number.isFinite(enteredAmount) &&
    enteredAmount >= 1 &&
    enteredAmount <= 100000 &&
    Math.round(enteredAmount * 100) ===
      enteredAmount * 100;

  const previewCommission = useMemo(() => {
    if (!validPreviewAmount) return 0;

    const rate = Number(
      commissionRule.retailerCommission || 0
    );

    if (commissionRule.commissionType === "Percent") {
      return Number(
        ((enteredAmount * rate) / 100).toFixed(2)
      );
    }

    return Number(rate.toFixed(2));
  }, [
    validPreviewAmount,
    enteredAmount,
    commissionRule,
  ]);

  const previewTotal = validPreviewAmount
    ? Number(
        (enteredAmount + previewCommission).toFixed(2)
      )
    : 0;

  // ADD MONEY
  const addMoney = async () => {
    if (!token) {
      setError("Please dobara login karein.");
      return;
    }

    const enteredAmount = Number(amount);

    if (
      !Number.isFinite(enteredAmount) ||
      enteredAmount < 1 ||
      enteredAmount > 100000
    ) {
      setError(
        "Amount ₹1 se ₹1,00,000 ke beech hona chahiye."
      );
      return;
    }

    if (
      Math.round(enteredAmount * 100) !==
      enteredAmount * 100
    ) {
      setError("Maximum 2 decimal places allowed.");
      return;
    }

    if (!screenshot) {
      setError("Payment screenshot upload karein.");
      return;
    }

    if (screenshot.size > 5 * 1024 * 1024) {
      setError("Screenshot maximum 5MB ka hona chahiye.");
      return;
    }

    if (
      !["image/jpeg", "image/png", "image/webp"].includes(
        screenshot.type
      )
    ) {
      setError(
        "Only JPG, PNG aur WEBP images allowed hain."
      );
      return;
    }

    try {
      setAdding(true);
      setError("");
      setSuccessMessage("");

      const formData = new FormData();

      formData.append("amount", String(enteredAmount));
      formData.append(
        "paymentReference",
        paymentReference.trim()
      );
      formData.append("screenshot", screenshot);

      const response = await fetch(
        `${API}/payment/wallet/manual-order`,
        {
          method: "POST",
          headers: authHeaders(token),
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Payment request submit nahi hui."
        );
      }

      const savedCommission = Number(
        data.order?.commissionAmount ??
          data.breakdown?.commissionAmount ??
          0
      );

      const savedTotal = Number(
        data.order?.totalCredit ??
          data.breakdown?.totalCredit ??
          enteredAmount + savedCommission
      );

      setSuccessMessage(
        `Payment request submit ho gayi. Deposit ₹${formatMoney(
          enteredAmount
        )} + Commission ₹${formatMoney(
          savedCommission
        )} = Total ₹${formatMoney(
          savedTotal
        )}. Admin approval ka wait karein.`
      );

      setAmount("");
      setPaymentReference("");
      setScreenshot(null);

      const fileInput = document.getElementById(
        "payment-screenshot"
      );

      if (fileInput) {
        fileInput.value = "";
      }

      await loadWalletData(token);
    } catch (err) {
      console.error("Add Money Error:", err);

      setError(
        err.message || "Something went wrong."
      );
    } finally {
      setAdding(false);
    }
  };

  // WALLET TOTALS
  const totals = useMemo(() => {
    const totalCredit = history
      .filter((item) =>
        ["Credit", "Refund"].includes(item.type)
      )
      .reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0
      );

    const totalDebit = history
      .filter((item) => item.type === "Debit")
      .reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0
      );

    const totalCommission = history
      .filter((item) => item.type === "Commission")
      .reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0
      );

    return {
      totalCredit,
      totalDebit,
      totalCommission,
    };
  }, [history]);

  // QR IMAGE
  const qrImage = paymentSetting?.qrImage;

  const qrImageUrl = qrImage
    ? qrImage.startsWith("http") ||
      qrImage.startsWith("data:")
      ? qrImage
      : `${SERVER_URL}${
          qrImage.startsWith("/") ? "" : "/"
        }${qrImage}`
    : null;

  // PENDING ORDERS
  const pendingOrders = orders.filter(
    (item) => item.status === "Pending"
  );

  // STATUS STYLE
  const getStatusClass = (status) => {
    if (status === "Success") {
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-400";
    }

    if (status === "Rejected") {
      return "border-red-500/20 bg-red-500/10 text-red-400";
    }

    return "border-amber-500/20 bg-amber-500/10 text-amber-400";
  };

  // TRANSACTION STYLE
  const getTransactionStyle = (type) => {
    if (type === "Commission") {
      return {
        icon: BadgePercent,
        color: "text-emerald-400",
        sign: "+",
      };
    }

    if (type === "Credit" || type === "Refund") {
      return {
        icon: ArrowDownToLine,
        color: "text-emerald-400",
        sign: "+",
      };
    }

    return {
      icon: ArrowUpFromLine,
      color: "text-red-400",
      sign: "-",
    };
  };

  // LOADING SCREEN
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <div className="text-center">
          <RefreshCw
            className="mx-auto mb-3 animate-spin text-blue-400"
            size={32}
          />

          <p className="text-sm text-slate-400">
            Loading wallet...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen overflow-x-hidden bg-slate-950 text-white">

      {/* MOBILE SIDEBAR OVERLAY */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-[270px] transition-transform lg:sticky lg:top-0 lg:translate-x-0 ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
      </div>

      <section className="min-w-0 flex-1 p-3 sm:p-5 lg:p-7">
        <div className="mx-auto max-w-6xl">

          {/* HEADER */}
          <header className="mb-5 flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900 p-4">

            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg bg-slate-800 p-2 lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={21} />
            </button>

            <div className="min-w-0 flex-1">
              <h1 className="text-xl font-bold sm:text-2xl">
                My Wallet
              </h1>

              <p className="mt-1 text-xs text-slate-400">
                Welcome, {user?.name || "User"}
              </p>
            </div>

            <button
              type="button"
              onClick={refreshWallet}
              disabled={refreshing}
              className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm transition hover:bg-slate-800 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={
                  refreshing ? "animate-spin" : ""
                }
              />

              <span className="hidden sm:inline">
                {refreshing
                  ? "Refreshing..."
                  : "Refresh"}
              </span>
            </button>
          </header>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
              <AlertCircle
                size={18}
                className="shrink-0"
              />

              <span className="flex-1">
                {error}
              </span>

              <button
                type="button"
                onClick={() => setError("")}
              >
                ×
              </button>
            </div>
          )}

          {/* SUCCESS MESSAGE */}
          {successMessage && (
            <div className="mb-4 flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
              <CheckCircle2
                size={18}
                className="shrink-0"
              />

              <span className="flex-1">
                {successMessage}
              </span>

              <button
                type="button"
                onClick={() => setSuccessMessage("")}
              >
                ×
              </button>
            </div>
          )}

          {/* WALLET BALANCE */}
          <section className="mb-5 rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-700 p-5 sm:p-7">

            <div className="flex items-center gap-2 text-blue-100">
              <Wallet size={22} />

              <span className="text-sm font-medium">
                Available Balance
              </span>
            </div>

            <h2 className="mt-3 break-all text-4xl font-bold sm:text-5xl">
              ₹{formatMoney(balance)}
            </h2>

            <p className="mt-2 text-xs text-blue-100">
              Your current wallet balance
            </p>

            {/* TOTAL COMMISSION EARNED */}
            <div className="mt-5 rounded-xl border border-white/20 bg-white/10 p-4">
              <div className="flex items-center gap-2 text-blue-100">
                <BadgePercent size={20} />

                <span className="text-sm font-medium">
                  Total Commission Earned
                </span>
              </div>

              <h3 className="mt-2 text-2xl font-bold text-emerald-300">
                ₹{formatMoney(totals.totalCommission)}
              </h3>

              <p className="mt-1 text-xs text-blue-100">
                Your total wallet commission
              </p>
            </div>
          </section>

          {/* MY COMMISSION RATES */}
          <section className="mb-6 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 p-5">

              <div>
                <h2 className="flex items-center gap-2 text-lg font-bold">
                  <BadgePercent
                    className="text-emerald-400"
                    size={21}
                  />

                  My Commission Rates
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Your active retailer commission rates
                </p>
              </div>

              <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
                {retailerRules.length} Active Rules
              </span>
            </div>

            {retailerRules.length === 0 ? (
              <div className="p-8 text-center">

                <BadgePercent
                  size={32}
                  className="mx-auto text-slate-600"
                />

                <p className="mt-3 text-sm font-medium text-slate-300">
                  No active commission rules
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Active retailer rates will appear here.
                </p>

              </div>
            ) : (
              <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3">

                {retailerRules.map((rule) => (
                  <div
                    key={rule._id}
                    className="rounded-xl border border-slate-800 bg-slate-950 p-4 transition hover:border-emerald-500/40"
                  >

                    <div className="flex items-center justify-between gap-2">

                      <div>
                        <p className="text-sm font-semibold text-white">
                          {rule.service === "Wallet"
                            ? "Wallet Deposit"
                            : rule.service}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {rule.operator === "All"
                            ? "All Operators"
                            : rule.operator}
                        </p>
                      </div>

                      <div className="rounded-lg bg-emerald-500/10 p-2">
                        <BadgePercent
                          size={20}
                          className="text-emerald-400"
                        />
                      </div>

                    </div>

                    <div className="mt-5">

                      <p className="text-xs text-slate-500">
                        Retailer Commission
                      </p>

                      <p className="mt-1 text-2xl font-bold text-emerald-400">
                        {rule.commissionType === "Percent"
                          ? `${Number(
                              rule.retailerCommission || 0
                            )}%`
                          : `₹${formatMoney(
                              rule.retailerCommission
                            )}`}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {rule.commissionType === "Percent"
                          ? "Percentage of transaction amount"
                          : "Fixed commission per transaction"}
                      </p>

                    </div>

                    <div className="mt-4 flex items-center gap-2 border-t border-slate-800 pt-3">

                      <CheckCircle2
                        size={15}
                        className="text-emerald-400"
                      />

                      <span className="text-xs text-emerald-400">
                        Active
                      </span>

                    </div>

                  </div>
                ))}

              </div>
            )}
          </section>

          {/* WALLET SUMMARY */}
          <section className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <p className="text-sm text-slate-400">
                Total Credit
              </p>

              <p className="mt-2 text-2xl font-bold text-emerald-400">
                ₹{formatMoney(totals.totalCredit)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <p className="text-sm text-slate-400">
                Total Debit
              </p>

              <p className="mt-2 text-2xl font-bold text-red-400">
                ₹{formatMoney(totals.totalDebit)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <p className="text-sm text-slate-400">
                Total Commission
              </p>

              <p className="mt-2 text-2xl font-bold text-emerald-400">
                ₹{formatMoney(totals.totalCommission)}
              </p>
            </div>

          </section>

          {/* ADD MONEY */}
          <section className="mb-6 rounded-xl border border-slate-800 bg-slate-900 p-4 sm:p-6">

            <div className="mb-5">
              <h2 className="text-lg font-bold">
                Add Money
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                QR scan karke payment karein aur details submit karein.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">

              {/* PAYMENT QR */}
              <div>

                <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                  <QrCode
                    size={18}
                    className="text-blue-400"
                  />

                  Payment QR Code
                </h3>

                <div className="rounded-xl border border-slate-700 bg-slate-950 p-4">

                  {qrImageUrl ? (
                    <div className="rounded-lg bg-white p-3">
                      <img
                        src={qrImageUrl}
                        alt="Payment QR Code"
                        className="mx-auto max-h-[280px] w-full max-w-[280px] object-contain"
                      />
                    </div>
                  ) : (
                    <div className="flex min-h-[220px] flex-col items-center justify-center text-center">

                      <QrCode
                        size={40}
                        className="text-slate-600"
                      />

                      <p className="mt-3 text-sm text-slate-400">
                        Payment QR available nahi hai.
                      </p>

                    </div>
                  )}

                  {paymentSetting?.payeeName && (
                    <div className="mt-3 text-center">

                      <p className="font-semibold">
                        {paymentSetting.payeeName}
                      </p>

                      {paymentSetting?.upiId && (
                        <p className="mt-1 break-all text-xs text-slate-400">
                          UPI ID: {paymentSetting.upiId}
                        </p>
                      )}

                    </div>
                  )}

                </div>

                <p className="mt-3 flex items-start gap-2 text-xs text-slate-400">
                  <ShieldCheck
                    size={16}
                    className="shrink-0 text-blue-400"
                  />

                  Payment karne ke baad sahi UTR aur screenshot submit karein.
                </p>

              </div>

              {/* PAYMENT FORM */}
              <div>

                <h3 className="mb-3 text-sm font-semibold">
                  Payment Details
                </h3>

                <div className="space-y-4">

                  {/* AMOUNT */}
                  <div>

                    <label className="mb-2 block text-sm text-slate-300">
                      Amount (₹)
                    </label>

                    <div className="relative">

                      <IndianRupee
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                      />

                      <input
                        type="number"
                        min="1"
                        max="100000"
                        step="0.01"
                        value={amount}
                        onChange={(e) =>
                          setAmount(e.target.value)
                        }
                        placeholder="Enter amount"
                        className="w-full rounded-lg border border-slate-700 bg-slate-950 py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
                      />

                    </div>

                    <p className="mt-1 text-xs text-slate-500">
                      Minimum ₹1 · Maximum ₹1,00,000
                    </p>

                    {/* COMMISSION PREVIEW */}
                    {validPreviewAmount && (
                      <div className="mt-3 rounded-xl border border-blue-500/30 bg-blue-500/10 p-4">

                        <div className="flex justify-between gap-3 text-sm">

                          <span className="text-slate-300">
                            Deposit Amount
                          </span>

                          <span className="font-semibold">
                            ₹{formatMoney(enteredAmount)}
                          </span>

                        </div>

                        <div className="mt-2 flex justify-between gap-3 text-sm">

                          <span className="text-slate-300">
                            Commission (
                            {commissionRule.commissionType === "Percent"
                              ? `${commissionRule.retailerCommission}%`
                              : "Flat"}
                            )
                          </span>

                          <span className="font-semibold text-emerald-400">
                            +₹{formatMoney(previewCommission)}
                          </span>

                        </div>

                        <div className="my-3 border-t border-blue-500/20" />

                        <div className="flex justify-between gap-3">

                          <span className="font-bold">
                            Total Wallet Credit
                          </span>

                          <span className="text-lg font-bold text-emerald-400">
                            ₹{formatMoney(previewTotal)}
                          </span>

                        </div>

                        <p className="mt-2 text-xs text-amber-400">
                          Commission admin approval ke baad wallet mein credit hoga.
                        </p>

                      </div>
                    )}

                  </div>

                  {/* UTR */}
                  <div>

                    <label className="mb-2 block text-sm text-slate-300">
                      UTR / Transaction Reference (Optional)
                    </label>

                    <input
                      type="text"
                      value={paymentReference}
                      onChange={(e) =>
                        setPaymentReference(e.target.value)
                      }
                      placeholder="Enter UTR number"
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-3 text-sm outline-none focus:border-blue-500"
                    />

                  </div>

                  {/* SCREENSHOT */}
                  <div>

                    <label className="mb-2 block text-sm text-slate-300">
                      Payment Screenshot
                    </label>

                    <input
                      id="payment-screenshot"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) =>
                        setScreenshot(
                          e.target.files?.[0] || null
                        )
                      }
                      className="block w-full cursor-pointer rounded-lg border border-slate-700 bg-slate-950 p-3 text-xs text-slate-400 file:mr-3 file:rounded-md file:border-0 file:bg-blue-600 file:px-3 file:py-2 file:text-white"
                    />

                    {screenshot && (
                      <p className="mt-2 break-all text-xs text-emerald-400">
                        Selected: {screenshot.name}
                      </p>
                    )}

                    <p className="mt-1 text-xs text-slate-500">
                      JPG, PNG, WEBP · Maximum 5MB
                    </p>

                  </div>

                  {/* SUBMIT PAYMENT */}
                  <button
                    type="button"
                    onClick={addMoney}
                    disabled={adding || !qrImageUrl}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {adding ? (
                      <>
                        <RefreshCw
                          size={17}
                          className="animate-spin"
                        />

                        Submitting...
                      </>
                    ) : (
                      <>
                        <Upload size={17} />

                        Submit Payment Request
                      </>
                    )}
                  </button>

                  <p className="text-center text-xs text-amber-400">
                    Payment admin approval ke baad wallet mein add hogi.
                  </p>

                </div>

              </div>

            </div>
          </section>

          {/* PAYMENT REQUESTS */}
          <section className="mb-6 rounded-xl border border-slate-800 bg-slate-900 p-4 sm:p-6">

            <div className="mb-4 flex items-center justify-between gap-3">

              <div>
                <h2 className="text-lg font-bold">
                  Payment Requests
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Apni submitted payments ka status dekhein.
                </p>
              </div>

              <span className="rounded-full bg-amber-500/10 px-3 py-1.5 text-xs text-amber-400">
                {pendingOrders.length} Pending
              </span>

            </div>

            {orders.length === 0 ? (
              <p className="rounded-lg bg-slate-950 p-5 text-center text-sm text-slate-500">
                Abhi koi payment request nahi hai.
              </p>
            ) : (
              <div className="space-y-3">

                {orders.map((order) => {
                  const orderCommission = Number(
                    order.commissionAmount || 0
                  );

                  const orderTotal = Number(
                    order.totalCredit ??
                      Number(order.amount || 0) +
                        orderCommission
                  );

                  return (
                    <div
                      key={order._id}
                      className="rounded-lg border border-slate-800 bg-slate-950 p-4"
                    >

                      <div className="flex flex-wrap items-center justify-between gap-3">

                        <div>
                          <p className="text-xs text-slate-500">
                            Deposit Amount
                          </p>

                          <p className="mt-1 text-xl font-bold">
                            ₹{formatMoney(order.amount)}
                          </p>
                        </div>

                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStatusClass(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>

                      </div>

                      {/* AMOUNT BREAKDOWN */}
                      <div className="mt-3 space-y-2 rounded-lg border border-slate-800 bg-slate-900 p-3 text-sm">

                        <div className="flex justify-between gap-2">

                          <span className="text-slate-400">
                            Deposit
                          </span>

                          <span className="text-slate-200">
                            ₹{formatMoney(order.amount)}
                          </span>

                        </div>

                        <div className="flex justify-between gap-2">

                          <span className="text-slate-400">
                            Commission
                          </span>

                          <span className="text-emerald-400">
                            +₹{formatMoney(orderCommission)}
                          </span>

                        </div>

                        <div className="flex justify-between gap-2 border-t border-slate-700 pt-2">

                          <span className="font-semibold text-slate-200">
                            Total Wallet Credit
                          </span>

                          <span className="font-bold text-emerald-400">
                            ₹{formatMoney(orderTotal)}
                          </span>

                        </div>

                        {order.status === "Pending" && (
                          <p className="text-xs text-amber-400">
                            Approval ke baad ye total amount wallet mein credit hoga.
                          </p>
                        )}

                      </div>

                      {/* ORDER DETAILS */}
                      <div className="mt-3 space-y-2 border-t border-slate-800 pt-3 text-xs">

                        <div className="flex flex-wrap justify-between gap-2">

                          <span className="text-slate-500">
                            Order ID
                          </span>

                          <span className="break-all text-slate-300">
                            {order.merchantOrderId || order._id}
                          </span>

                        </div>

                        {order.paymentReference && (
                          <div className="flex flex-wrap justify-between gap-2">

                            <span className="text-slate-500">
                              UTR
                            </span>

                            <span className="break-all text-slate-300">
                              {order.paymentReference}
                            </span>

                          </div>
                        )}

                        <div className="flex flex-wrap justify-between gap-2">

                          <span className="text-slate-500">
                            Submitted
                          </span>

                          <span className="text-slate-300">
                            {formatDate(order.createdAt)}
                          </span>

                        </div>

                      </div>

                      {/* ADMIN REMARK */}
                      {order.reviewRemark && (
                        <div className="mt-3 rounded-lg bg-slate-900 p-3 text-xs">

                          <p className="text-slate-500">
                            Admin Remark
                          </p>

                          <p className="mt-1 text-slate-300">
                            {order.reviewRemark}
                          </p>

                        </div>
                      )}

                      {/* SUCCESS STATUS */}
                      {order.status === "Success" && (
                        <p className="mt-3 flex items-center gap-2 text-xs text-emerald-400">
                          <CheckCircle2 size={16} />

                          Payment approved. Wallet credited.
                        </p>
                      )}

                      {/* REJECTED STATUS */}
                      {order.status === "Rejected" && (
                        <p className="mt-3 flex items-center gap-2 text-xs text-red-400">
                          <XCircle size={16} />

                          Payment request rejected.
                        </p>
                      )}

                    </div>
                  );
                })}

              </div>
            )}

          </section>

          {/* TRANSACTION HISTORY */}
          <section className="rounded-xl border border-slate-800 bg-slate-900 p-4 sm:p-6">

            <div className="mb-4 flex items-center justify-between gap-3">

              <div>
                <h2 className="text-lg font-bold">
                  Transaction History
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Wallet ke sabhi transactions.
                </p>
              </div>

              <History
                size={21}
                className="text-blue-400"
              />

            </div>

            {history.length === 0 ? (
              <p className="rounded-lg bg-slate-950 p-5 text-center text-sm text-slate-500">
                Abhi koi transaction nahi hai.
              </p>
            ) : (
              <div className="divide-y divide-slate-800">

                {history.map((item) => {
                  const style = getTransactionStyle(
                    item.type
                  );

                  const TransactionIcon = style.icon;

                  return (
                    <div
                      key={item._id}
                      className="flex items-center justify-between gap-3 py-4"
                    >

                      <div className="flex min-w-0 items-center gap-3">

                        <div className="rounded-lg bg-slate-800 p-2.5">

                          <TransactionIcon
                            size={19}
                            className={style.color}
                          />

                        </div>

                        <div className="min-w-0">

                          <p className="break-words text-sm font-semibold">
                            {item.type === "Commission"
                              ? "Wallet Commission"
                              : `${item.service || "Wallet"} ${item.type}`}
                          </p>

                          <p className="mt-1 break-words text-xs text-slate-400">
                            {item.remark || "Wallet transaction"}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {formatDate(item.createdAt)}
                          </p>

                        </div>

                      </div>

                      <div className="shrink-0 text-right">

                        <p className={`font-bold ${style.color}`}>
                          {style.sign}₹{formatMoney(item.amount)}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {item.type}
                        </p>

                      </div>

                    </div>
                  );
                })}

              </div>
            )}

          </section>

          {/* FOOTER */}
          <footer className="py-6 text-center text-xs text-slate-600">
            MAXPAY · USER WALLET
          </footer>

        </div>
      </section>
    </main>
  );
}
