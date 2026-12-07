
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";

import {
  Wallet,
  PlusCircle,
  MinusCircle,
  RefreshCw,
  Search,
  Users,
  ArrowDownLeft,
  ArrowUpRight,
  History,
  IndianRupee,
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
  Clock,
  Check,
  X,
  Eye,
  CreditCard,
  FileText,
} from "lucide-react";

const API = (
  process.env.NEXT_PUBLIC_API_URL || "https://maxpayb.onrender.com/api"
).replace(/\/+$/, "");

const SERVER_URL = API.replace(/\/api$/i, "");

const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const getUserId = (user) => user?._id || user?.id || "";

const getUserName = (user) =>
  user?.name || user?.fullName || user?.email || "Unknown User";

const getAuthConfig = () => {
  if (typeof window === "undefined") return {};

  const token =
    localStorage.getItem("adminToken") ||
    localStorage.getItem("token");

  return {
    headers: token
      ? { Authorization: `Bearer ${token}` }
      : {},
  };
};

const getScreenshotUrl = (path) => {
  if (!path) return "";

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  return `${SERVER_URL}${path.startsWith("/") ? "" : "/"}${path}`;
};

export default function AdminWalletPage() {
  const [users, setUsers] = useState([]);
  const [history, setHistory] = useState([]);
  const [manualOrders, setManualOrders] = useState([]);

  const [mode, setMode] = useState("Credit");
  const [userId, setUserId] = useState("");
  const [amount, setAmount] = useState("");
  const [remark, setRemark] = useState("");

  const [search, setSearch] = useState("");
  const [ledgerSearch, setLedgerSearch] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatus, setOrderStatus] = useState("Pending");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState("");

  const [notice, setNotice] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  const [previewImage, setPreviewImage] = useState("");

  /* ==============================
     FETCH USERS
  ============================== */

  const fetchUsers = useCallback(async () => {
    const response = await axios.get(
      `${API}/admin/users`,
      getAuthConfig()
    );

    const list = response.data?.users || [];

    setUsers(
      Array.isArray(list)
        ? list.filter((user) => user.role === "user")
        : []
    );
  }, []);

  /* ==============================
     FETCH WALLET LEDGER
  ============================== */

  const fetchHistory = useCallback(async () => {
    const response = await axios.get(
      `${API}/admin/wallet`,
      getAuthConfig()
    );

    setHistory(
      Array.isArray(response.data?.history)
        ? response.data.history
        : []
    );
  }, []);

  /* ==============================
     FETCH MANUAL QR REQUESTS
  ============================== */

  const fetchManualOrders = useCallback(async () => {
    const response = await axios.get(
      `${API}/admin/wallet/manual-orders`,
      {
        ...getAuthConfig(),
        params: orderStatus === "All"
          ? {}
          : { status: orderStatus },
      }
    );

    setManualOrders(
      Array.isArray(response.data?.orders)
        ? response.data.orders
        : []
    );
  }, [orderStatus]);

  /* ==============================
     LOAD ALL DATA
  ============================== */

  const loadData = useCallback(async () => {
    setErrorMessage("");

    try {
      await Promise.all([
        fetchUsers(),
        fetchHistory(),
        fetchManualOrders(),
      ]);
    } catch (error) {
      console.error("Admin Wallet Loading Error:", error);

      setErrorMessage(
        error.response?.data?.message ||
          "Wallet data load nahi ho paya. Admin login aur backend check karein."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [fetchUsers, fetchHistory, fetchManualOrders]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  /* ==============================
     FILTER USERS
  ============================== */

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return users;

    return users.filter((user) => {
      return (
        String(user.name || "").toLowerCase().includes(query) ||
        String(user.email || "").toLowerCase().includes(query) ||
        String(user.mobile || "").includes(query)
      );
    });
  }, [users, search]);

  const selectedUser = users.find(
    (user) => String(getUserId(user)) === String(userId)
  );

  /* ==============================
     SUMMARY
  ============================== */

  const totalWalletBalance = useMemo(
    () =>
      users.reduce(
        (total, user) => total + Number(user.wallet || 0),
        0
      ),
    [users]
  );

  const totalCredits = useMemo(
    () =>
      history
        .filter((item) =>
          ["credit", "refund", "commission"].includes(
            String(item.type || "").toLowerCase()
          )
        )
        .reduce(
          (total, item) => total + Number(item.amount || 0),
          0
        ),
    [history]
  );

  const totalDebits = useMemo(
    () =>
      history
        .filter(
          (item) =>
            String(item.type || "").toLowerCase() === "debit"
        )
        .reduce(
          (total, item) => total + Number(item.amount || 0),
          0
        ),
    [history]
  );

  const pendingCount = manualOrders.filter(
    (order) => order.status === "Pending"
  ).length;

  /* ==============================
     FILTER LEDGER
  ============================== */

  const filteredHistory = useMemo(() => {
    const query = ledgerSearch.trim().toLowerCase();

    if (!query) return history;

    return history.filter((item) => {
      const user =
        item.userId && typeof item.userId === "object"
          ? item.userId
          : {};

      return (
        String(user.name || "").toLowerCase().includes(query) ||
        String(user.email || "").toLowerCase().includes(query) ||
        String(user.mobile || "").includes(query) ||
        String(item.type || "").toLowerCase().includes(query) ||
        String(item.service || "").toLowerCase().includes(query) ||
        String(item.remark || "").toLowerCase().includes(query)
      );
    });
  }, [history, ledgerSearch]);

  /* ==============================
     FILTER MANUAL ORDERS
  ============================== */

  const filteredOrders = useMemo(() => {
    const query = orderSearch.trim().toLowerCase();

    if (!query) return manualOrders;

    return manualOrders.filter((order) => {
      const user =
        order.userId && typeof order.userId === "object"
          ? order.userId
          : {};

      return (
        String(user.name || "").toLowerCase().includes(query) ||
        String(user.email || "").toLowerCase().includes(query) ||
        String(user.mobile || "").includes(query) ||
        String(order.merchantOrderId || "").toLowerCase().includes(query) ||
        String(order.paymentReference || "").toLowerCase().includes(query)
      );
    });
  }, [manualOrders, orderSearch]);

  /* ==============================
     ADD / DEDUCT WALLET
  ============================== */

  const handleTransaction = async (e) => {
    e.preventDefault();

    setNotice(null);
    setErrorMessage("");

    if (!userId) {
      setErrorMessage("Please select a user.");
      return;
    }

    const numericAmount = Number(amount);

    if (
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0 ||
      !/^\d+(\.\d{1,2})?$/.test(amount.trim())
    ) {
      setErrorMessage(
        "Valid amount enter karein. Maximum 2 decimal places."
      );
      return;
    }

    if (numericAmount > 1000000) {
      setErrorMessage("Maximum amount ₹10,00,000 hai.");
      return;
    }

    if (!remark.trim()) {
      setErrorMessage("Wallet transaction ke liye remark required hai.");
      return;
    }

    if (
      mode === "Debit" &&
      numericAmount > Number(selectedUser?.wallet || 0)
    ) {
      setErrorMessage(
        "User ke wallet mein sufficient balance nahi hai."
      );
      return;
    }

    const confirmed = window.confirm(
      `${mode === "Credit" ? "Add" : "Deduct"} ${money(numericAmount)} ${
        getUserName(selectedUser)
      } ke wallet mein karna hai?`
    );

    if (!confirmed) return;

    setSubmitting(true);

    try {
      const response = await axios.post(
        `${API}/admin/user/${userId}/wallet`,
        {
          type: mode,
          amount: numericAmount,
          remark: remark.trim(),
        },
        getAuthConfig()
      );

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Transaction failed."
        );
      }

      setNotice({
        type: "success",
        message:
          response.data.message || "Wallet updated successfully.",
      });

      setAmount("");
      setRemark("");

      await Promise.all([fetchUsers(), fetchHistory()]);
    } catch (error) {
      console.error("Wallet Transaction Error:", error);

      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          "Wallet transaction failed."
      );
    } finally {
      setSubmitting(false);
    }
  };

  /* ==============================
     APPROVE MANUAL PAYMENT
  ============================== */

  const handleApprove = async (order) => {
    const confirmed = window.confirm(
      `Kya aap ${money(order.amount)} payment approve karna chahte hain?\n\nApprove hone par user ka wallet credit ho jayega.`
    );

    if (!confirmed) return;

    setProcessingId(order._id);
    setNotice(null);
    setErrorMessage("");

    try {
      const response = await axios.patch(
        `${API}/admin/wallet/manual-orders/${order._id}/approve`,
        {
          remark: "Payment verified by admin",
        },
        getAuthConfig()
      );

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Payment approval failed."
        );
      }

      setNotice({
        type: "success",
        message:
          response.data.message ||
          "Payment approved and wallet credited.",
      });

      await Promise.all([
        fetchUsers(),
        fetchHistory(),
        fetchManualOrders(),
      ]);
    } catch (error) {
      console.error("Approve Payment Error:", error);

      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          "Payment approval failed."
      );
    } finally {
      setProcessingId("");
    }
  };

  /* ==============================
     REJECT MANUAL PAYMENT
  ============================== */

  const handleReject = async (order) => {
    const reason = window.prompt(
      "Payment reject karne ka reason enter karein:"
    );

    if (reason === null) return;

    if (!reason.trim()) {
      setErrorMessage("Rejection reason required hai.");
      return;
    }

    const confirmed = window.confirm(
      "Kya aap is payment request ko reject karna chahte hain?"
    );

    if (!confirmed) return;

    setProcessingId(order._id);
    setNotice(null);
    setErrorMessage("");

    try {
      const response = await axios.patch(
        `${API}/admin/wallet/manual-orders/${order._id}/reject`,
        {
          remark: reason.trim(),
        },
        getAuthConfig()
      );

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Payment rejection failed."
        );
      }

      setNotice({
        type: "success",
        message: response.data.message || "Payment rejected.",
      });

      await fetchManualOrders();
    } catch (error) {
      console.error("Reject Payment Error:", error);

      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          "Payment rejection failed."
      );
    } finally {
      setProcessingId("");
    }
  };

  /* ==============================
     HELPERS
  ============================== */

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const getTransactionColor = (type) => {
    const value = String(type || "").toLowerCase();

    if (["credit", "refund", "commission"].includes(value)) {
      return "bg-green-50 text-green-700";
    }

    return "bg-red-50 text-red-700";
  };

  const getStatusColor = (status) => {
    if (status === "Success") {
      return "bg-green-100 text-green-700";
    }

    if (status === "Rejected") {
      return "bg-red-100 text-red-700";
    }

    return "bg-yellow-100 text-yellow-800";
  };

  /* ==============================
     LOADING
  ============================== */

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <RefreshCw
          className="animate-spin text-blue-600"
          size={30}
        />
        <span className="ml-3 text-gray-600">
          Loading wallet...
        </span>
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
            <h1 className="text-2xl font-bold text-gray-900">
              Wallet Management
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage user wallets and manual QR payments.
            </p>
          </div>

          <button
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
            <span>{notice.message}</span>
          </div>
        )}

        {/* SUMMARY CARDS */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Total Users</p>
              <Users className="text-blue-600" size={22} />
            </div>

            <h2 className="mt-3 text-2xl font-bold text-gray-900">
              {users.length}
            </h2>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Total Wallet Balance
              </p>
              <Wallet className="text-indigo-600" size={22} />
            </div>

            <h2 className="mt-3 text-2xl font-bold text-gray-900">
              {money(totalWalletBalance)}
            </h2>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Total Credits</p>
              <ArrowDownLeft className="text-green-600" size={22} />
            </div>

            <h2 className="mt-3 text-2xl font-bold text-green-600">
              {money(totalCredits)}
            </h2>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Total Debits</p>
              <ArrowUpRight className="text-red-600" size={22} />
            </div>

            <h2 className="mt-3 text-2xl font-bold text-red-600">
              {money(totalDebits)}
            </h2>
          </div>
        </div>

        {/* MANUAL QR PAYMENT REQUESTS */}

        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

          <div className="flex flex-col justify-between gap-3 border-b p-5 md:flex-row md:items-center">
            <div>
              <h2 className="flex items-center gap-2 font-semibold text-gray-900">
                <CreditCard size={21} className="text-blue-600" />
                Manual QR Payment Requests

                {pendingCount > 0 && (
                  <span className="rounded-full bg-yellow-100 px-2.5 py-1 text-xs font-bold text-yellow-800">
                    {pendingCount} Pending
                  </span>
                )}
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Verify payment screenshot before approving wallet credit.
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-3 top-3 text-gray-400"
                />

                <input
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search payment..."
                  className="w-full rounded-lg border py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 sm:w-52"
                />
              </div>

              <select
                value={orderStatus}
                onChange={(e) => setOrderStatus(e.target.value)}
                className="rounded-lg border bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
              >
                <option value="Pending">Pending</option>
                <option value="Success">Approved</option>
                <option value="Rejected">Rejected</option>
                <option value="All">All Requests</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">User</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Payment Reference</th>
                  <th className="px-5 py-4">Screenshot</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredOrders.length > 0 ? (
                  filteredOrders.map((order) => {
                    const user =
                      order.userId &&
                      typeof order.userId === "object"
                        ? order.userId
                        : {};

                    const screenshot = getScreenshotUrl(
                      order.paymentScreenshot
                    );

                    const isProcessing =
                      processingId === order._id;

                    return (
                      <tr
                        key={order._id}
                        className="hover:bg-gray-50"
                      >
                        <td className="px-5 py-4">
                          <p className="font-semibold text-gray-900">
                            {user.name || "Unknown User"}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {user.mobile || user.email || "-"}
                          </p>

                          <p className="mt-1 text-[11px] text-gray-400">
                            {order.merchantOrderId}
                          </p>
                        </td>

                        <td className="px-5 py-4 font-bold text-gray-900">
                          {money(order.amount)}
                        </td>

                        <td className="px-5 py-4 text-gray-700">
                          {order.paymentReference || "-"}
                        </td>

                        <td className="px-5 py-4">
                          {screenshot ? (
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewImage(screenshot)
                              }
                              className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-50"
                            >
                              <Eye size={15} />
                              View Screenshot
                            </button>
                          ) : (
                            <span className="text-xs text-gray-400">
                              No screenshot
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(
                              order.status
                            )}`}
                          >
                            {order.status}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-xs text-gray-500">
                          {formatDate(order.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          {order.status === "Pending" ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={isProcessing}
                                onClick={() =>
                                  handleApprove(order)
                                }
                                className="inline-flex items-center gap-1 rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                              >
                                {isProcessing ? (
                                  <RefreshCw
                                    size={13}
                                    className="animate-spin"
                                  />
                                ) : (
                                  <Check size={14} />
                                )}
                                Approve
                              </button>

                              <button
                                type="button"
                                disabled={isProcessing}
                                onClick={() =>
                                  handleReject(order)
                                }
                                className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                              >
                                <X size={14} />
                                Reject
                              </button>
                            </div>
                          ) : (
                            <div className="max-w-[180px] text-xs text-gray-500">
                              {order.reviewRemark || "-"}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-12 text-center text-gray-500"
                    >
                      <CreditCard
                        size={30}
                        className="mx-auto mb-2 text-gray-300"
                      />
                      No payment requests found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t bg-gray-50 px-5 py-3 text-xs text-gray-500">
            Showing {filteredOrders.length} payment requests
          </div>
        </div>

        {/* WALLET ACTION */}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">

          <div className="rounded-xl border bg-white p-5 shadow-sm lg:col-span-3">

            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                <Wallet size={22} />
              </div>

              <div>
                <h2 className="font-semibold text-gray-900">
                  User Wallet Transaction
                </h2>

                <p className="text-xs text-gray-500">
                  Manually add or deduct money from a user's wallet.
                </p>
              </div>
            </div>

            {/* MODE */}

            <div className="mb-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setMode("Credit");
                  setErrorMessage("");
                  setNotice(null);
                }}
                className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-semibold ${
                  mode === "Credit"
                    ? "border-green-600 bg-green-50 text-green-700"
                    : "border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                <PlusCircle size={18} />
                Add Money
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode("Debit");
                  setErrorMessage("");
                  setNotice(null);
                }}
                className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-semibold ${
                  mode === "Debit"
                    ? "border-red-600 bg-red-50 text-red-700"
                    : "border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                <MinusCircle size={18} />
                Deduct Money
              </button>
            </div>

            <form
              onSubmit={handleTransaction}
              className="space-y-4"
            >

              {/* SEARCH USER */}

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Search User
                </label>

                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-3.5 text-gray-400"
                  />

                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by name, email or mobile..."
                    className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* SELECT USER */}

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Select User
                </label>

                <select
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  required
                  className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="">Choose a user</option>

                  {filteredUsers.map((user) => (
                    <option
                      key={getUserId(user)}
                      value={getUserId(user)}
                    >
                      {getUserName(user)} —{" "}
                      {user.mobile || user.email || "No contact"}
                    </option>
                  ))}
                </select>

                {filteredUsers.length === 0 && (
                  <p className="mt-2 text-xs text-gray-500">
                    No users found.
                  </p>
                )}
              </div>

              {/* SELECTED USER */}

              {selectedUser && (
                <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
                  <p className="text-xs text-blue-700">
                    Selected User
                  </p>

                  <p className="mt-1 font-semibold text-gray-900">
                    {getUserName(selectedUser)}
                  </p>

                  <p className="mt-1 text-sm text-gray-600">
                    Current Wallet Balance:{" "}
                    <strong className="text-blue-700">
                      {money(selectedUser.wallet)}
                    </strong>
                  </p>
                </div>
              )}

              {/* AMOUNT */}

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Amount (₹)
                </label>

                <div className="relative">
                  <IndianRupee
                    size={17}
                    className="absolute left-3 top-3.5 text-gray-400"
                  />

                  <input
                    type="number"
                    min="0.01"
                    max="1000000"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Enter amount"
                    required
                    className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* REMARK */}

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Remark (Required)
                </label>

                <textarea
                  value={remark}
                  onChange={(e) => setRemark(e.target.value)}
                  rows={3}
                  required
                  placeholder="Enter reason for wallet adjustment..."
                  className="w-full resize-none rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || users.length === 0}
                className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 ${
                  mode === "Credit"
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {submitting ? (
                  <>
                    <RefreshCw
                      size={17}
                      className="animate-spin"
                    />
                    Processing...
                  </>
                ) : mode === "Credit" ? (
                  <>
                    <PlusCircle size={18} />
                    Add Money to Wallet
                  </>
                ) : (
                  <>
                    <MinusCircle size={18} />
                    Deduct Money from Wallet
                  </>
                )}
              </button>
            </form>
          </div>

          {/* GUIDELINES */}

          <div className="rounded-xl border bg-white p-5 shadow-sm lg:col-span-2">
            <div className="mb-4 flex items-center gap-2">
              <History size={21} className="text-blue-600" />

              <h2 className="font-semibold text-gray-900">
                Wallet Guidelines
              </h2>
            </div>

            <div className="space-y-4 text-sm">

              <div className="rounded-lg bg-green-50 p-4">
                <p className="font-semibold text-green-800">
                  Add Money
                </p>

                <p className="mt-1 text-green-700">
                  User ke wallet mein amount credit hoga aur
                  transaction ledger mein save hoga.
                </p>
              </div>

              <div className="rounded-lg bg-red-50 p-4">
                <p className="font-semibold text-red-800">
                  Deduct Money
                </p>

                <p className="mt-1 text-red-700">
                  User ke wallet se amount debit hoga.
                  Insufficient balance hone par transaction reject hoga.
                </p>
              </div>

              <div className="rounded-lg bg-blue-50 p-4">
                <p className="font-semibold text-blue-800">
                  Manual QR Payment
                </p>

                <p className="mt-1 text-blue-700">
                  Screenshot verify karne ke baad hi payment approve
                  karein. Approval par wallet automatically credit hoga.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* WALLET LEDGER */}

        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

          <div className="flex flex-col justify-between gap-3 border-b p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="flex items-center gap-2 font-semibold text-gray-900">
                <History size={20} className="text-blue-600" />
                Wallet Transaction Ledger
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Complete record of wallet credits and debits.
              </p>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search
                size={17}
                className="absolute left-3 top-3.5 text-gray-400"
              />

              <input
                type="text"
                value={ledgerSearch}
                onChange={(e) => setLedgerSearch(e.target.value)}
                placeholder="Search transactions..."
                className="w-full rounded-lg border py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">User</th>
                  <th className="px-5 py-4">Type</th>
                  <th className="px-5 py-4">Service</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Balance Before</th>
                  <th className="px-5 py-4">Balance After</th>
                  <th className="px-5 py-4">Remark</th>
                  <th className="px-5 py-4">Date</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredHistory.length > 0 ? (
                  filteredHistory.map((item) => {
                    const user =
                      item.userId &&
                      typeof item.userId === "object"
                        ? item.userId
                        : {};

                    const type = String(item.type || "");

                    const isCredit = [
                      "credit",
                      "refund",
                      "commission",
                    ].includes(type.toLowerCase());

                    return (
                      <tr
                        key={item._id}
                        className="hover:bg-gray-50"
                      >
                        <td className="px-5 py-4">
                          <p className="font-medium text-gray-900">
                            {user.name || "Unknown User"}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {user.mobile || user.email || "-"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getTransactionColor(
                              type
                            )}`}
                          >
                            {type || "-"}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {item.service || "-"}
                        </td>

                        <td
                          className={`px-5 py-4 font-semibold ${
                            isCredit
                              ? "text-green-600"
                              : "text-red-600"
                          }`}
                        >
                          {isCredit ? "+" : "-"}
                          {money(item.amount)}
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {money(item.balanceBefore)}
                        </td>

                        <td className="px-5 py-4 font-medium text-gray-900">
                          {money(item.balanceAfter)}
                        </td>

                        <td className="max-w-[200px] truncate px-5 py-4 text-gray-600">
                          {item.remark || "-"}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                          {formatDate(item.createdAt)}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-5 py-12 text-center text-gray-500"
                    >
                      <Wallet
                        size={30}
                        className="mx-auto mb-2 text-gray-300"
                      />
                      No wallet transactions found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t bg-gray-50 px-5 py-3 text-xs text-gray-500">
            Showing {filteredHistory.length} of {history.length} transactions
          </div>
        </div>
      </div>

      {/* SCREENSHOT PREVIEW MODAL */}

      {previewImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setPreviewImage("")}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-3xl rounded-xl bg-white p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold text-gray-800">
                <ImageIcon size={19} />
                Payment Screenshot
              </div>

              <button
                type="button"
                onClick={() => setPreviewImage("")}
                className="rounded-lg p-2 text-gray-600 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex max-h-[75vh] items-center justify-center overflow-auto rounded-lg bg-gray-100 p-2">
              <img
                src={previewImage}
                alt="Payment screenshot"
                className="max-h-[70vh] max-w-full rounded-lg object-contain"
              />
            </div>

            <div className="mt-3 flex justify-end">
              <a
                href={previewImage}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
              >
                Open Original Image
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
