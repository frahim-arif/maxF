
"use client";

import { useEffect, useState, useCallback } from "react";
import AdminSidebar from "../../../Components/AdminSidebar";
import {
  Landmark,
  RefreshCw,
  Search,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  IndianRupee,
  User,
  Phone,
  Calendar,
  Building2,
  CreditCard,
  Loader2,
  Eye,
  X,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://maxpayb.onrender.com/api";

export default function AdminWithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [utrNumber, setUtrNumber] = useState("");
  const [adminRemark, setAdminRemark] = useState("");

  const getToken = () =>
    typeof window !== "undefined"
      ? localStorage.getItem("adminToken")
      : null;

  const loadWithdrawals = useCallback(async () => {
    try {
      setLoading(true);

      const token = getToken();

      if (!token) {
        alert("Admin login required.");
        return;
      }

      const response = await fetch(`${API_URL}/withdrawal/admin/all`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || "Unable to load withdrawals");
      }

      setWithdrawals(data.withdrawals || []);
    } catch (error) {
      alert(error.message || "Failed to load withdrawal requests.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWithdrawals();
  }, [loadWithdrawals]);

  const updateStatus = async (status) => {
    if (!selected?._id) return;

    if (status === "Paid" && !utrNumber.trim()) {
      alert("Please enter bank UTR number.");
      return;
    }

    const confirmation = window.confirm(
      status === "Paid"
        ? "Have you completed the actual bank transfer?"
        : status === "Rejected"
        ? "Reject this request? Amount will be refunded to the user's wallet."
        : "Move this request to Processing?"
    );

    if (!confirmation) return;

    try {
      setActionLoading(true);

      const response = await fetch(
        `${API_URL}/withdrawal/admin/${selected._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
          },
          body: JSON.stringify({
            status,
            utrNumber: utrNumber.trim(),
            adminRemark: adminRemark.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || "Status update failed");
      }

      alert(data.message || `Withdrawal marked ${status}.`);

      setSelected(null);
      setUtrNumber("");
      setAdminRemark("");

      await loadWithdrawals();
    } catch (error) {
      alert(error.message || "Unable to update withdrawal.");
    } finally {
      setActionLoading(false);
    }
  };

  const money = (value) =>
    `₹${Number(value || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const filteredWithdrawals = withdrawals.filter((item) => {
    const user = item.userId || {};

    const matchesSearch = [
      user.name,
      user.mobile,
      item.accountHolderName,
      item.bankName,
      item.accountNumber,
      item.ifscCode,
      item.utrNumber,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const totalAmount = (status) =>
    withdrawals
      .filter((item) => item.status === status)
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const statusStyle = (status) => {
    switch (status) {
      case "Pending":
        return "bg-amber-100 text-amber-700";
      case "Processing":
        return "bg-blue-100 text-blue-700";
      case "Paid":
        return "bg-emerald-100 text-emerald-700";
      case "Rejected":
        return "bg-red-100 text-red-700";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <AdminSidebar />

      <main className="min-h-screen p-4 pt-20 sm:p-6 lg:ml-[270px] lg:p-8">
        <div className="mx-auto max-w-7xl">

          {/* HEADER */}
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-600">
                <Landmark size={18} />
                Admin / Bank Withdrawal
              </div>

              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                Bank Withdrawal Requests
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Manage user bank withdrawal requests and payments.
              </p>
            </div>

            <button
              onClick={loadWithdrawals}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {/* SUMMARY CARDS */}
          <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                title: "Pending Requests",
                status: "Pending",
                icon: Clock,
                color: "amber",
              },
              {
                title: "Processing",
                status: "Processing",
                icon: AlertCircle,
                color: "blue",
              },
              {
                title: "Paid Amount",
                status: "Paid",
                icon: CheckCircle,
                color: "emerald",
              },
              {
                title: "Rejected",
                status: "Rejected",
                icon: XCircle,
                color: "red",
              },
            ].map((card) => {
              const Icon = card.icon;
              const count = withdrawals.filter(
                (item) => item.status === card.status
              ).length;

              return (
                <div
                  key={card.status}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        {card.title}
                      </p>
                      <h2 className="mt-2 text-2xl font-bold text-slate-900">
                        {count}
                      </h2>
                      <p className="mt-1 text-xs text-slate-400">
                        {money(totalAmount(card.status))}
                      </p>
                    </div>

                    <div
                      className={`rounded-xl p-3 ${
                        card.color === "amber"
                          ? "bg-amber-50 text-amber-600"
                          : card.color === "blue"
                          ? "bg-blue-50 text-blue-600"
                          : card.color === "emerald"
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-red-50 text-red-600"
                      }`}
                    >
                      <Icon size={23} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* FILTERS */}
          <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-3 md:flex-row">
              <div className="relative flex-1">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={19}
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, mobile, bank, account..."
                  className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="All">All Requests</option>
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Paid">Paid</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* REQUEST TABLE */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h2 className="font-bold text-slate-900">
                Withdrawal Requests
              </h2>
              <span className="text-sm text-slate-500">
                {filteredWithdrawals.length} requests
              </span>
            </div>

            {loading ? (
              <div className="flex justify-center py-16">
                <Loader2 className="animate-spin text-blue-600" size={32} />
              </div>
            ) : filteredWithdrawals.length === 0 ? (
              <div className="py-16 text-center">
                <Landmark className="mx-auto mb-3 text-slate-300" size={42} />
                <p className="font-semibold text-slate-700">
                  No withdrawal requests found
                </p>
                <p className="mt-1 text-sm text-slate-400">
                  Requests will appear here after users submit them.
                </p>
              </div>
            ) : (
              <>
                {/* DESKTOP TABLE */}
                <div className="hidden overflow-x-auto lg:block">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-5 py-4">User</th>
                        <th className="px-5 py-4">Bank Details</th>
                        <th className="px-5 py-4">Amount</th>
                        <th className="px-5 py-4">Date</th>
                        <th className="px-5 py-4">Status</th>
                        <th className="px-5 py-4 text-right">Action</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {filteredWithdrawals.map((item) => (
                        <tr key={item._id} className="hover:bg-slate-50">
                          <td className="px-5 py-4">
                            <p className="font-semibold text-slate-800">
                              {item.userId?.name || "Unknown User"}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {item.userId?.mobile || "No mobile"}
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            <p className="font-semibold text-slate-800">
                              {item.bankName}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {item.accountHolderName}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              A/C: {item.accountNumber}
                            </p>
                            <p className="text-xs text-slate-500">
                              IFSC: {item.ifscCode}
                            </p>
                          </td>

                          <td className="px-5 py-4 font-bold text-slate-900">
                            {money(item.amount)}
                          </td>

                          <td className="px-5 py-4 text-xs text-slate-500">
                            {item.createdAt
                              ? new Date(item.createdAt).toLocaleString("en-IN")
                              : "-"}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(
                                item.status
                              )}`}
                            >
                              {item.status}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-right">
                            <button
                              onClick={() => {
                                setSelected(item);
                                setUtrNumber(item.utrNumber || "");
                                setAdminRemark(item.adminRemark || "");
                              }}
                              className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100"
                            >
                              <Eye size={15} />
                              Manage
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* MOBILE CARDS */}
                <div className="space-y-3 p-4 lg:hidden">
                  {filteredWithdrawals.map((item) => (
                    <div
                      key={item._id}
                      className="rounded-xl border border-slate-200 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-bold text-slate-800">
                            {item.userId?.name || "Unknown User"}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {item.userId?.mobile || "No mobile"}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(
                            item.status
                          )}`}
                        >
                          {item.status}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div>
                          <p className="text-xs text-slate-500">
                            {item.bankName}
                          </p>
                          <p className="mt-1 font-bold text-slate-900">
                            {money(item.amount)}
                          </p>
                        </div>

                        <button
                          onClick={() => {
                            setSelected(item);
                            setUtrNumber(item.utrNumber || "");
                            setAdminRemark(item.adminRemark || "");
                          }}
                          className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white"
                        >
                          Manage
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </main>

      {/* MANAGE MODAL */}
      {selected && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-3 sm:p-5">
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Manage Withdrawal
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Request ID: {selected._id}
                </p>
              </div>

              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="max-h-[65vh] space-y-5 overflow-y-auto p-5">
              {/* USER */}
              <div className="rounded-xl bg-slate-50 p-4">
                <h3 className="mb-3 text-sm font-bold text-slate-800">
                  User Information
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <User size={16} />
                    {selected.userId?.name || "Unknown User"}
                  </div>

                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Phone size={16} />
                    {selected.userId?.mobile || "No mobile"}
                  </div>
                </div>
              </div>

              {/* BANK */}
              <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <Building2 size={17} />
                  Bank Account Details
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-slate-500">Account Holder</p>
                    <p className="mt-1 font-semibold text-slate-900">
                      {selected.accountHolderName}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Bank Name</p>
                    <p className="mt-1 font-semibold text-slate-900">
                      {selected.bankName}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Account Number</p>
                    <p className="mt-1 break-all font-bold text-slate-900">
                      {selected.accountNumber}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">IFSC Code</p>
                    <p className="mt-1 font-bold text-slate-900">
                      {selected.ifscCode}
                    </p>
                  </div>
                </div>
              </div>

              {/* AMOUNT */}
              <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                <p className="text-sm text-emerald-700">
                  Withdrawal Amount
                </p>
                <h3 className="mt-1 text-3xl font-extrabold text-emerald-800">
                  {money(selected.amount)}
                </h3>
              </div>

              {/* EXISTING STATUS */}
              <div>
                <p className="mb-2 text-xs font-semibold text-slate-500">
                  Current Status
                </p>
                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-bold ${statusStyle(
                    selected.status
                  )}`}
                >
                  {selected.status}
                </span>
              </div>

              {selected.status === "Paid" && (
                <div className="rounded-xl bg-emerald-50 p-4 text-sm">
                  <p className="font-semibold text-emerald-800">
                    UTR Number
                  </p>
                  <p className="mt-1 text-emerald-700">
                    {selected.utrNumber || "-"}
                  </p>
                </div>
              )}

              {selected.status === "Rejected" && (
                <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
                  This request was rejected. The wallet refund was handled by the backend.
                </div>
              )}

              {/* ACTIONS */}
              {["Pending", "Processing"].includes(selected.status) && (
                <>
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Admin Remark (Optional)
                    </label>
                    <textarea
                      value={adminRemark}
                      onChange={(e) => setAdminRemark(e.target.value)}
                      rows={2}
                      placeholder="Enter payment or rejection note..."
                      className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Bank UTR Number (Required for Paid)
                    </label>
                    <input
                      value={utrNumber}
                      onChange={(e) => setUtrNumber(e.target.value)}
                      placeholder="Enter bank transfer UTR"
                      className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-500"
                    />
                  </div>
                </>
              )}
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 p-5">
              <button
                onClick={() => setSelected(null)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>

              {["Pending", "Processing"].includes(selected.status) && (
                <>
                  <button
                    disabled={actionLoading}
                    onClick={() => updateStatus("Processing")}
                    className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    Processing
                  </button>

                  <button
                    disabled={actionLoading}
                    onClick={() => updateStatus("Rejected")}
                    className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    Reject
                  </button>

                  <button
                    disabled={actionLoading}
                    onClick={() => updateStatus("Paid")}
                    className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {actionLoading ? "Please wait..." : "Mark Paid"}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
