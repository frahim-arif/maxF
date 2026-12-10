
"use client";

import { useEffect, useState } from "react";
import {
  Menu,
  Wallet,
  Send,
  UserRound,
  Smartphone,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ArrowLeftRight,
} from "lucide-react";

import Sidebar from "../../Components/Sidebar";

const API = "https://maxpayb.onrender.com/api";

export default function TransferPage() {
  const [token, setToken] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [balance, setBalance] = useState(0);
  const [mobile, setMobile] = useState("");
  const [amount, setAmount] = useState("");

  const [receiver, setReceiver] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [transferring, setTransferring] = useState(false);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const headers = (currentToken) => ({
    Authorization: `Bearer ${currentToken}`,
    "Content-Type": "application/json",
  });

  const fetchBalance = async (currentToken) => {
    const res = await fetch(`${API}/wallet/balance`, {
      headers: headers(currentToken),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.message || "Unable to fetch wallet balance");
    }

    setBalance(Number(data.wallet || 0));
  };

  useEffect(() => {
    const savedToken = localStorage.getItem("token");

    if (!savedToken) {
      setError("Login session missing. Please login again.");
      setLoading(false);
      return;
    }

    setToken(savedToken);

    fetchBalance(savedToken)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const verifyReceiver = async () => {
    setError("");
    setSuccess("");
    setReceiver(null);

    if (!/^\d{10}$/.test(mobile.trim())) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }

    try {
      setVerifying(true);

      const res = await fetch(`${API}/wallet/transfer/verify`, {
        method: "POST",
        headers: headers(token),
        body: JSON.stringify({ mobile: mobile.trim() }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Receiver verification failed");
      }

      setReceiver(data.receiver);
      setSuccess("Receiver verified successfully.");
    } catch (err) {
      setError(err.message || "Unable to verify receiver");
    } finally {
      setVerifying(false);
    }
  };

  const transferMoney = async () => {
    setError("");
    setSuccess("");

    const transferAmount = Number(amount);

    if (!receiver) {
      setError("Please verify receiver first.");
      return;
    }

    if (
      !Number.isFinite(transferAmount) ||
      transferAmount <= 0 ||
      Math.round(transferAmount * 100) !== transferAmount * 100
    ) {
      setError("Enter a valid amount with maximum 2 decimal places.");
      return;
    }

    if (transferAmount > balance) {
      setError("Insufficient wallet balance.");
      return;
    }

    const confirmed = window.confirm(
      `Transfer ₹${transferAmount.toFixed(2)} to ${receiver.name} (${receiver.mobile})?`
    );

    if (!confirmed) return;

    try {
      setTransferring(true);

      const res = await fetch(`${API}/wallet/transfer`, {
        method: "POST",
        headers: headers(token),
        body: JSON.stringify({
          mobile: receiver.mobile,
          amount: transferAmount,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Money transfer failed");
      }

      setBalance(Number(data.wallet || 0));
      setAmount("");
      setMobile("");
      setReceiver(null);

      setSuccess(
        `₹${transferAmount.toFixed(2)} transferred successfully to ${data.receiver?.name || "receiver"}.`
      );

      await fetchBalance(token);
    } catch (err) {
      setError(err.message || "Money transfer failed");
    } finally {
      setTransferring(false);
    }
  };

  return (
    <main className="flex min-h-screen w-full max-w-full overflow-x-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-gray-900 text-white">

      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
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

      {/* MAIN */}
      <section className="min-w-0 w-full flex-1 overflow-x-hidden p-3 sm:p-5 md:p-7 lg:p-8">

        {/* HEADER */}
        <header className="mb-6 flex items-center gap-3 rounded-2xl border border-slate-800 bg-[#111c30] p-4 shadow-xl sm:p-5">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-xl bg-slate-800 p-2.5 lg:hidden"
            aria-label="Open navigation"
          >
            <Menu size={23} />
          </button>

          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-bold sm:text-3xl">
              Transfer Wallet Money
            </h1>
            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              Send money to another MaxPay user
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              fetchBalance(token).catch((err) => setError(err.message))
            }
            disabled={!token || loading}
            className="rounded-xl border border-slate-700 bg-slate-800 p-3 text-blue-300 hover:bg-slate-700"
            title="Refresh balance"
          >
            <RefreshCw size={19} />
          </button>
        </header>

        {/* BALANCE */}
        <div className="mb-6 w-full max-w-2xl rounded-2xl border border-blue-400/20 bg-gradient-to-r from-blue-600 to-indigo-700 p-5 shadow-xl sm:p-7">
          <div className="flex items-center gap-2 text-blue-100">
            <Wallet size={21} />
            <span className="text-sm font-semibold">
              Available Wallet Balance
            </span>
          </div>

          <h2 className="mt-3 text-4xl font-extrabold sm:text-5xl">
            ₹{balance.toFixed(2)}
          </h2>
        </div>

        {/* ALERTS */}
        {error && (
          <div className="mb-5 flex gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            <AlertCircle size={19} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-5 flex gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
            <CheckCircle2 size={19} className="shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* TRANSFER FORM */}
        <section className="w-full max-w-2xl rounded-2xl border border-white/10 bg-white/[0.06] p-4 shadow-xl sm:rounded-3xl sm:p-7">

          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-blue-600/20 p-3 text-blue-400">
              <ArrowLeftRight size={25} />
            </div>

            <div>
              <h2 className="text-xl font-bold">
                Send Money
              </h2>
              <p className="text-xs text-slate-400">
                Enter receiver details below
              </p>
            </div>
          </div>

          {/* MOBILE */}
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Receiver Mobile Number
            </label>

            <div className="flex min-w-0 gap-2">
              <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-white/10 bg-slate-800 px-3">
                <Smartphone size={19} className="shrink-0 text-slate-400" />
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => {
                    setMobile(e.target.value.replace(/\D/g, "").slice(0, 10));
                    setReceiver(null);
                    setSuccess("");
                    setError("");
                  }}
                  placeholder="Enter 10-digit mobile"
                  className="w-full min-w-0 bg-transparent py-4 text-white outline-none"
                />
              </div>

              <button
                type="button"
                onClick={verifyReceiver}
                disabled={verifying || mobile.length !== 10 || !token}
                className="shrink-0 rounded-xl bg-blue-600 px-4 text-sm font-bold hover:bg-blue-500 disabled:opacity-50"
              >
                {verifying ? "Checking..." : "Verify"}
              </button>
            </div>
          </div>

          {/* RECEIVER DETAILS */}
          {receiver && (
            <div className="mt-5 flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
              <div className="rounded-full bg-emerald-500/20 p-3 text-emerald-400">
                <UserRound size={23} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs text-emerald-400">
                  Verified Receiver
                </p>
                <h3 className="mt-1 truncate font-bold text-white">
                  {receiver.name}
                </h3>
                <p className="text-sm text-slate-400">
                  {receiver.mobile}
                </p>
              </div>

              <CheckCircle2 className="shrink-0 text-emerald-400" />
            </div>
          )}

          {/* AMOUNT */}
          <div className="mt-6">
            <label className="mb-2 block text-sm font-semibold">
              Transfer Amount (₹)
            </label>

            <input
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError("");
              }}
              placeholder="Enter amount"
              className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-4 text-lg text-white outline-none focus:border-blue-500"
            />

            <p className="mt-2 text-xs text-slate-500">
              Available balance: ₹{balance.toFixed(2)}
            </p>
          </div>

          {/* TRANSFER BUTTON */}
          <button
            type="button"
            onClick={transferMoney}
            disabled={
              !receiver ||
              !amount ||
              transferring ||
              loading
            }
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-4 font-bold text-white shadow-lg transition hover:from-blue-500 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send size={19} />
            {transferring ? "Transferring..." : "Transfer Money"}
          </button>

          <p className="mt-4 text-center text-xs leading-relaxed text-slate-500">
            Please verify the receiver details before transferring.
            Successful transfers cannot be reversed automatically.
          </p>
        </section>

        <footer className="mt-10 pb-5 text-center text-xs text-slate-600">
          MaxPay • Wallet Transfer
        </footer>
      </section>
    </main>
  );
}
