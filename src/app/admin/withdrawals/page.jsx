
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";

import {
  Landmark,
  RefreshCw,
  Search,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  IndianRupee,
  User,
  Phone,
  Calendar,
  Building2,
  CreditCard,
  Eye,
  X,
  Wallet,
  FileText,
} from "lucide-react";

const API = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://maxpayb.onrender.com/api"
).replace(/\/+$/, "");

const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const getAuthConfig = () => {
  if (typeof window === "undefined") return {};

  const token = localStorage.getItem("adminToken");

  return {
    headers: token
      ? { Authorization: `Bearer ${token}` }
      : {},
  };
};

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const statusColor = (status) => {
  switch (status) {
    case "Pending":
      return "bg-yellow-100 text-yellow-800";
    case "Processing":
      return "bg-blue-100 text-blue-700";
    case "Paid":
      return "bg-green-100 text-green-700";
    case "Rejected":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-600";
  }
};

export default function AdminWithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selected, setSelected] = useState(null);
  const [utrNumber, setUtrNumber] = useState("");
  const [adminRemark, setAdminRemark] = useState("");

  const [errorMessage, setErrorMessage] = useState("");
  const [notice, setNotice] = useState("");

  /* ==============================
     FETCH WITHDRAWALS
  ============================== */

  const fetchWithdrawals = useCallback(async () => {
    try {
      setErrorMessage("");

      const response = await axios.get(
        `${API}/withdrawal/admin/all`,
        getAuthConfig()
      );

      if (response.data?.success === false) {
        throw new Error(
          response.data.message || "Unable to load withdrawals."
        );
      }

      setWithdrawals(
        Array.isArray(response.data?.withdrawals)
          ? response.data.withdrawals
          : []
      );
    } catch (error) {
      console.error("Withdrawal Loading Error:", error);

      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          "Withdrawal requests load nahi ho payi."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchWithdrawals();
  }, [fetchWithdrawals]);

  /* ==============================
     FILTER WITHDRAWALS
  ============================== */

  const filteredWithdrawals = useMemo(() => {
    const query = search.trim().toLowerCase();

    return withdrawals.filter((item) => {
      const user =
        item.userId && typeof item.userId === "object"
          ? item.userId
          : {};

      const matchesSearch =
        !query ||
        [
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
          .includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [withdrawals, search, statusFilter]);

  /* ==============================
     SUMMARY
  ============================== */

  const getCount = (status) =>
    withdrawals.filter((item) => item.status === status).length;

  const getAmount = (status) =>
    withdrawals
      .filter((item) => item.status === status)
      .reduce(
        (total, item) => total + Number(item.amount || 0),
        0
      );

  const totalRequested = withdrawals.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  );

  /* ==============================
     OPEN REQUEST
  ============================== */

  const openDetails = (item) => {
    setSelected(item);
    setUtrNumber(item.utrNumber || "");
    setAdminRemark(item.adminRemark || "");
    setNotice("");
    setErrorMessage("");
  };

  /* ==============================
     UPDATE STATUS
  ============================== */

  const updateStatus = async (status) => {
    if (!selected?._id) return;

    if (status === "Paid" && !utrNumber.trim()) {
      setErrorMessage("Paid karne ke liye UTR number required hai.");
      return;
    }

    const message =
      status === "Paid"
        ? "Kya bank transfer actually complete ho gaya hai?"
        : status === "Rejected"
        ? "Request reject karne par amount user ke wallet mein refund hoga. Continue?"
        : "Request ko Processing status mein change karna hai?";

    if (!window.confirm(message)) return;

    setProcessingId(selected._id);
    setErrorMessage("");
    setNotice("");

    try {
      const response = await axios.patch(
        `${API}/withdrawal/admin/${selected._id}/status`,
        {
          status,
          utrNumber: utrNumber.trim(),
          adminRemark: adminRemark.trim(),
        },
        getAuthConfig()
      );

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Status update failed."
        );
      }

      setNotice(
        response.data.message ||
          `Withdrawal ${status} successfully.`
      );

      setSelected(null);
      setUtrNumber("");
      setAdminRemark("");

      await fetchWithdrawals();
    } catch (error) {
      console.error("Withdrawal Status Error:", error);

      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          "Withdrawal status update nahi ho paya."
      );
    } finally {
      setProcessingId("");
    }
  };

  /* ==============================
     REFRESH
  ============================== */

  const handleRefresh = () => {
    setRefreshing(true);
    fetchWithdrawals();
  };

  /* ==============================
     LOADING
  ============================== */

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-7">
        <div className="flex min-h-[60vh] items-center justify-center">
          <RefreshCw
            size={28}
            className="animate-spin text-blue-600"
          />
          <span className="ml-3 text-sm text-gray-600">
            Loading withdrawal requests...
          </span>
        </div>
      </div>
    );
  }

  /* ==============================
     MAIN UI
  ============================== */

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-7">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* HEADER */}

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-blue-600">
              <Landmark size={18} />
              Admin / Bank Withdrawal
            </div>

            <h1 className="text-2xl font-bold text-gray-900">
              Bank Withdrawal Management
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage user withdrawal requests and manual bank payments.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-lg border bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* ALERTS */}

        {errorMessage && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {notice && (
          <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            <CheckCircle2 size={19} />
            <span>{notice}</span>
          </div>
        )}

        {/* SUMMARY CARDS */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Total Requests
              </p>
              <FileText className="text-blue-600" size={22} />
            </div>

            <h2 className="mt-3 text-2xl font-bold text-gray-900">
              {withdrawals.length}
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              {money(totalRequested)} requested
            </p>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Pending Requests
              </p>
              <Clock className="text-yellow-600" size={22} />
            </div>

            <h2 className="mt-3 text-2xl font-bold text-yellow-600">
              {getCount("Pending")}
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              {money(getAmount("Pending"))}
            </p>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Processing
              </p>
              <AlertCircle className="text-blue-600" size={22} />
            </div>

            <h2 className="mt-3 text-2xl font-bold text-blue-600">
              {getCount("Processing")}
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              {money(getAmount("Processing"))}
            </p>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Paid Amount
              </p>
              <CheckCircle2 className="text-green-600" size={22} />
            </div>

            <h2 className="mt-3 text-2xl font-bold text-green-600">
              {money(getAmount("Paid"))}
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              {getCount("Paid")} completed requests
            </p>
          </div>
        </div>

        {/* WITHDRAWAL REQUESTS */}

        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

          <div className="flex flex-col justify-between gap-3 border-b p-5 md:flex-row md:items-center">
            <div>
              <h2 className="flex items-center gap-2 font-semibold text-gray-900">
                <Landmark size={21} className="text-blue-600" />
                Withdrawal Requests

                {getCount("Pending") > 0 && (
                  <span className="rounded-full bg-yellow-100 px-2.5 py-1 text-xs font-bold text-yellow-800">
                    {getCount("Pending")} Pending
                  </span>
                )}
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Check bank details and manage user withdrawal payments.
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-3 top-3 text-gray-400"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search user or bank..."
                  className="w-full rounded-lg border py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 sm:w-60"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
              >
                <option value="All">All Requests</option>
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Paid">Paid</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* TABLE */}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">User</th>
                  <th className="px-5 py-4">Bank Details</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredWithdrawals.length > 0 ? (
                  filteredWithdrawals.map((item) => {
                    const user =
                      item.userId &&
                      typeof item.userId === "object"
                        ? item.userId
                        : {};

                    return (
                      <tr
                        key={item._id}
                        className="hover:bg-gray-50"
                      >
                        <td className="px-5 py-4">
                          <p className="font-semibold text-gray-900">
                            {user.name || "Unknown User"}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {user.mobile || user.email || "-"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="font-semibold text-gray-900">
                            {item.bankName}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {item.accountHolderName}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            A/C: {item.accountNumber || "Not available"}
                          </p>

                          <p className="text-xs text-gray-500">
                            IFSC: {item.ifscCode}
                          </p>
                        </td>

                        <td className="px-5 py-4 font-bold text-gray-900">
                          {money(item.amount)}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-xs text-gray-500">
                          {formatDate(item.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColor(
                              item.status
                            )}`}
                          >
                            {item.status}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => openDetails(item)}
                            className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                          >
                            <Eye size={15} />
                            Manage
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-12 text-center text-gray-500"
                    >
                      <Landmark
                        size={32}
                        className="mx-auto mb-2 text-gray-300"
                      />

                      No withdrawal requests found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t bg-gray-50 px-5 py-3 text-xs text-gray-500">
            Showing {filteredWithdrawals.length} of {withdrawals.length} requests
          </div>
        </div>

        {/* GUIDELINES */}

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Wallet size={21} className="text-blue-600" />
            <h2 className="font-semibold text-gray-900">
              Withdrawal Guidelines
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-lg bg-blue-50 p-4">
              <p className="font-semibold text-blue-800">
                Processing
              </p>
              <p className="mt-1 text-sm text-blue-700">
                Request ko Processing tab karein jab payment process kar rahe hon.
              </p>
            </div>

            <div className="rounded-lg bg-green-50 p-4">
              <p className="font-semibold text-green-800">
                Mark Paid
              </p>
              <p className="mt-1 text-sm text-green-700">
                Actual bank transfer complete hone ke baad UTR number daal kar Paid karein.
              </p>
            </div>

            <div className="rounded-lg bg-red-50 p-4">
              <p className="font-semibold text-red-800">
                Reject
              </p>
              <p className="mt-1 text-sm text-red-700">
                Reject karne par backend user ke wallet mein amount refund karega.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* DETAILS MODAL */}

      {selected && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="my-auto w-full max-w-2xl overflow-hidden rounded-xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b p-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Manage Withdrawal
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Request ID: {selected._id}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="max-h-[65vh] space-y-5 overflow-y-auto p-5">

              {/* USER DETAILS */}

              <div className="rounded-lg border bg-gray-50 p-4">
                <h3 className="mb-3 text-sm font-semibold text-gray-900">
                  User Information
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <User size={17} className="text-gray-400" />
                    {selected.userId?.name || "Unknown User"}
                  </div>

                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <Phone size={17} className="text-gray-400" />
                    {selected.userId?.mobile || "-"}
                  </div>
                </div>
              </div>

              {/* BANK DETAILS */}

              <div className="rounded-lg border border-blue-100 bg-blue-50/50 p-4">
                <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900">
                  <Building2 size={18} className="text-blue-600" />
                  Bank Account Details
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-gray-500">
                      Account Holder Name
                    </p>
                    <p className="mt-1 font-semibold text-gray-900">
                      {selected.accountHolderName}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Bank Name
                    </p>
                    <p className="mt-1 font-semibold text-gray-900">
                      {selected.bankName}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Account Number
                    </p>
                    <p className="mt-1 break-all font-bold text-gray-900">
                      {selected.accountNumber || "Not available"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      IFSC Code
                    </p>
                    <p className="mt-1 font-bold text-gray-900">
                      {selected.ifscCode}
                    </p>
                  </div>
                </div>
              </div>

              {/* AMOUNT */}

              <div className="rounded-lg border border-green-100 bg-green-50 p-4">
                <p className="text-sm text-green-700">
                  Withdrawal Amount
                </p>

                <h3 className="mt-1 text-3xl font-bold text-green-700">
                  {money(selected.amount)}
                </h3>
              </div>

              {/* STATUS */}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="mb-2 text-xs text-gray-500">
                    Current Status
                  </p>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusColor(
                      selected.status
                    )}`}
                  >
                    {selected.status}
                  </span>
                </div>

                <div className="text-right text-xs text-gray-500">
                  <p>Request Date</p>
                  <p className="mt-1 font-medium text-gray-700">
                    {formatDate(selected.createdAt)}
                  </p>
                </div>
              </div>

              {selected.status === "Paid" && (
                <div className="rounded-lg bg-green-50 p-4">
                  <p className="text-xs font-semibold text-green-800">
                    Bank UTR Number
                  </p>
                  <p className="mt-1 font-bold text-green-700">
                    {selected.utrNumber || "-"}
                  </p>
                </div>
              )}

              {selected.status === "Rejected" && (
                <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                  This request has been rejected. Backend refund processing was triggered.
                </div>
              )}

              {/* ADMIN INPUTS */}

              {["Pending", "Processing"].includes(selected.status) && (
                <>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Admin Remark
                    </label>

                    <textarea
                      value={adminRemark}
                      onChange={(e) => setAdminRemark(e.target.value)}
                      rows={2}
                      placeholder="Enter admin remark..."
                      className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Bank UTR Number (Required for Paid)
                    </label>

                    <input
                      type="text"
                      value={utrNumber}
                      onChange={(e) => setUtrNumber(e.target.value)}
                      placeholder="Enter bank transfer UTR number"
                      className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-blue-500"
                    />
                  </div>
                </>
              )}
            </div>

            {/* MODAL ACTIONS */}

            <div className="flex flex-wrap justify-end gap-2 border-t bg-gray-50 p-4">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg border bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
              >
                Close
              </button>

              {["Pending", "Processing"].includes(selected.status) && (
                <>
                  <button
                    type="button"
                    disabled={!!processingId}
                    onClick={() => updateStatus("Processing")}
                    className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    Processing
                  </button>

                  <button
                    type="button"
                    disabled={!!processingId}
                    onClick={() => updateStatus("Rejected")}
                    className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    Reject
                  </button>

                  <button
                    type="button"
                    disabled={!!processingId}
                    onClick={() => updateStatus("Paid")}
                    className="rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                  >
                    {processingId ? "Please wait..." : "Mark Paid"}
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
