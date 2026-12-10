
"use client";

import { useCallback, useEffect, useState } from "react";
import Sidebar from "../../Components/Sidebar";
import {
  Landmark,
  Wallet,
  ArrowDownToLine,
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://maxpayb.onrender.com/api";

export default function WithdrawalPage() {
  const [balance, setBalance] = useState(0);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    accountHolderName: "",
    bankName: "",
    accountNumber: "",
    confirmAccountNumber: "",
    ifscCode: "",
    amount: "",
  });

  const getToken = () => {
    if (typeof window === "undefined") return "";
    return localStorage.getItem("token") || "";
  };

  const loadData = useCallback(async () => {
    try {
      const token = getToken();

      if (!token) {
        setError("Please login to continue.");
        setLoading(false);
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [balanceResponse, historyResponse] = await Promise.all([
        fetch(`${API_URL}/wallet/balance`, { headers }),
        fetch(`${API_URL}/withdrawal/my`, { headers }),
      ]);

      const balanceData = await balanceResponse.json();
      const historyData = await historyResponse.json();

      if (balanceResponse.ok && balanceData.success) {
        setBalance(Number(balanceData.wallet || 0));
      }

      if (historyResponse.ok && historyData.success) {
        setHistory(historyData.withdrawals || []);
      }

      if (!balanceResponse.ok || !historyResponse.ok) {
        setError("Unable to load withdrawal information.");
      }
    } catch (err) {
      setError("Server connection failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        name === "ifscCode"
          ? value.toUpperCase()
          : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (form.accountNumber !== form.confirmAccountNumber) {
      setError("Account numbers do not match.");
      return;
    }

    if (Number(form.amount) > balance) {
      setError("Insufficient wallet balance.");
      return;
    }

    if (Number(form.amount) <= 0) {
      setError("Enter a valid withdrawal amount.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(`${API_URL}/withdrawal/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Withdrawal request failed.");
      }

      setMessage("Withdrawal request submitted successfully.");

      setForm({
        accountHolderName: "",
        bankName: "",
        accountNumber: "",
        confirmAccountNumber: "",
        ifscCode: "",
        amount: "",
      });

      await loadData();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const statusStyle = (status) => {
    switch (status) {
      case "Paid":
        return "bg-green-100 text-green-700";
      case "Rejected":
        return "bg-red-100 text-red-700";
      case "Processing":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <Sidebar />

      <main className="min-w-0 flex-1 p-4 md:p-7 lg:p-9">
        <div className="mx-auto max-w-6xl">

          <div className="mb-7">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
                <Landmark size={25} />
              </div>

              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  Bank Withdrawal
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Withdraw your MaxPay wallet balance to your bank account.
                </p>
              </div>
            </div>
          </div>

          {/* WALLET BALANCE */}

          <div className="mb-7 rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-700 p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-100">
                  Available Wallet Balance
                </p>

                <h2 className="mt-2 text-3xl font-bold">
                  ₹{balance.toFixed(2)}
                </h2>
              </div>

              <Wallet size={38} className="text-blue-200" />
            </div>
          </div>

          {/* MESSAGES */}

          {message && (
            <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
              {message}
            </div>
          )}

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-7 lg:grid-cols-5">

            {/* WITHDRAWAL FORM */}

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-3 md:p-7">
              <div className="mb-6 flex items-center gap-2">
                <ArrowDownToLine className="text-blue-700" size={22} />

                <h2 className="text-lg font-bold text-slate-900">
                  Withdrawal Details
                </h2>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Account Holder Name
                  </label>

                  <input
                    type="text"
                    name="accountHolderName"
                    value={form.accountHolderName}
                    onChange={handleChange}
                    placeholder="Enter account holder name"
                    maxLength={100}
                    required
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Bank Name
                  </label>

                  <input
                    type="text"
                    name="bankName"
                    value={form.bankName}
                    onChange={handleChange}
                    placeholder="e.g. State Bank of India"
                    maxLength={100}
                    required
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Account Number
                  </label>

                  <input
                    type="password"
                    name="accountNumber"
                    value={form.accountNumber}
                    onChange={handleChange}
                    placeholder="Enter bank account number"
                    autoComplete="off"
                    required
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Confirm Account Number
                  </label>

                  <input
                    type="text"
                    name="confirmAccountNumber"
                    value={form.confirmAccountNumber}
                    onChange={handleChange}
                    placeholder="Re-enter account number"
                    autoComplete="off"
                    required
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    IFSC Code
                  </label>

                  <input
                    type="text"
                    name="ifscCode"
                    value={form.ifscCode}
                    onChange={handleChange}
                    placeholder="e.g. SBIN0001234"
                    maxLength={11}
                    required
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 uppercase outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Withdrawal Amount (₹)
                  </label>

                  <input
                    type="number"
                    name="amount"
                    value={form.amount}
                    onChange={handleChange}
                    placeholder="Enter amount"
                    min="0.01"
                    max={balance}
                    step="0.01"
                    required
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting || loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3.5 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <RefreshCw size={18} className="animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <ArrowDownToLine size={19} />
                      Submit Withdrawal Request
                    </>
                  )}
                </button>

              </form>
            </div>

            {/* INFORMATION */}

            <div className="space-y-5 lg:col-span-2">

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center gap-2">
                  <ShieldCheck className="text-green-600" size={22} />
                  <h3 className="font-bold text-slate-900">
                    Important Information
                  </h3>
                </div>

                <ul className="space-y-3 text-sm leading-6 text-slate-600">
                  <li>• Enter correct bank account details.</li>
                  <li>• Withdrawal amount is deducted when the request is submitted.</li>
                  <li>• Admin will manually transfer money to your bank.</li>
                  <li>• Rejected requests are refunded to your wallet.</li>
                  <li>• Paid requests will show the bank UTR reference in your history.</li>
                </ul>
              </div>

              <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
                <h3 className="mb-2 font-bold text-blue-900">
                  Withdrawal Status
                </h3>

                <div className="space-y-3 text-sm text-blue-900">
                  <p><span className="font-semibold">Pending:</span> Request submitted.</p>
                  <p><span className="font-semibold">Processing:</span> Admin is processing payment.</p>
                  <p><span className="font-semibold">Paid:</span> Bank transfer completed.</p>
                  <p><span className="font-semibold">Rejected:</span> Request rejected and amount refunded.</p>
                </div>
              </div>

            </div>
          </div>

          {/* WITHDRAWAL HISTORY */}

          <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Withdrawal History
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Check your previous withdrawal requests.
                </p>
              </div>

              <button
                onClick={loadData}
                className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>

            {loading ? (
              <div className="p-10 text-center text-slate-500">
                Loading withdrawal history...
              </div>
            ) : history.length === 0 ? (
              <div className="p-10 text-center">
                <Landmark size={38} className="mx-auto mb-3 text-slate-300" />
                <p className="font-semibold text-slate-700">
                  No withdrawal requests yet
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Your withdrawal history will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-5 py-4">Date</th>
                      <th className="px-5 py-4">Bank</th>
                      <th className="px-5 py-4">Amount</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">UTR</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {history.map((item) => (
                      <tr key={item._id}>
                        <td className="px-5 py-4 text-slate-600">
                          {formatDate(item.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-800">
                            {item.bankName}
                          </p>
                          <p className="text-xs text-slate-500">
                            {item.accountHolderName}
                          </p>
                        </td>

                        <td className="px-5 py-4 font-bold text-slate-900">
                          ₹{Number(item.amount).toFixed(2)}
                        </td>

                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(item.status)}`}>
                            {item.status === "Paid" ? (
                              <CheckCircle2 size={13} />
                            ) : item.status === "Rejected" ? (
                              <XCircle size={13} />
                            ) : (
                              <Clock size={13} />
                            )}
                            {item.status}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {item.utrNumber || "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

          </div>

        </div>
      </main>
    </div>
  );
}
