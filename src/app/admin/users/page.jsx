
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

import {
  Users,
  Wallet,
  Search,
  Trash2,
  RefreshCw,
  Mail,
  Phone,
  ShieldCheck,
  UserX,
  X,
  Plus,
  Minus,
  IndianRupee,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://maxpayb.onrender.com/api";

export default function AdminUsersPage() {
  const router = useRouter();

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  // WALLET STATES
  const [walletModal, setWalletModal] = useState(null);
  const [walletAmount, setWalletAmount] = useState("");
  const [walletRemark, setWalletRemark] = useState("");
  const [walletLoading, setWalletLoading] = useState(false);

  // AUTH CONFIG
  const authConfig = () => {
    const token = localStorage.getItem("adminToken");

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // FETCH USERS
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.replace("/admin/login");
        return;
      }

      const response = await axios.get(
        `${API_URL}/admin/users`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const allUsers = Array.isArray(response.data.users)
        ? response.data.users
        : [];

      const normalUsers = allUsers.filter(
        (user) => user.role !== "admin"
      );

      setUsers(normalUsers);
    } catch (err) {
      console.error(
        "Users Fetch Error:",
        err.response?.data || err.message
      );

      if (
        err.response?.status === 401 ||
        err.response?.status === 403
      ) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("admin");
        router.replace("/admin/login");
        return;
      }

      setError(
        err.response?.data?.message ||
          "Users load nahi ho sake. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // SEARCH FILTER
  const filteredUsers = useMemo(() => {
    const value = search.toLowerCase().trim();

    if (!value) return users;

    return users.filter((user) =>
      [
        user.name,
        user.email,
        user.mobile,
        user.status,
      ]
        .filter(Boolean)
        .some((item) =>
          String(item).toLowerCase().includes(value)
        )
    );
  }, [users, search]);

  // TOTAL WALLET
  const totalWallet = users.reduce(
    (total, user) => total + Number(user.wallet || 0),
    0
  );

  const activeUsers = users.filter(
    (user) => user.status === "Active"
  ).length;

  const blockedUsers = users.filter(
    (user) => user.status === "Blocked"
  ).length;

  // FORMAT CURRENCY
  const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });

  // OPEN WALLET MODAL
  const openWalletModal = (user, type) => {
    setWalletAmount("");
    setWalletRemark("");

    setWalletModal({
      user,
      type,
    });
  };

  // CLOSE WALLET MODAL
  const closeWalletModal = () => {
    if (walletLoading) return;

    setWalletModal(null);
    setWalletAmount("");
    setWalletRemark("");
  };

  // ADD / DEDUCT WALLET MONEY
  const submitWalletAction = async () => {
    if (!walletModal || walletLoading) return;

    const { user, type } = walletModal;
    const amountText = walletAmount.trim();
    const amount = Number(amountText);

    if (
      !amountText ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      alert("Please enter a valid amount.");
      return;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(amountText)) {
      alert("Maximum 2 decimal places are allowed.");
      return;
    }

    if (type === "deduct" && !walletRemark.trim()) {
      alert("Please enter deduction reason.");
      return;
    }

    const actionName = type === "add" ? "ADD" : "DEDUCT";

    const confirmed = window.confirm(
      `Are you sure you want to ${actionName} ₹${formatAmount(
        amount
      )} ${type === "add" ? "to" : "from"} ${
        user.name || "this customer"
      }'s wallet?`
    );

    if (!confirmed) return;

    try {
      setWalletLoading(true);

      const endpoint =
        type === "add"
          ? `${API_URL}/wallet/admin/add`
          : `${API_URL}/wallet/admin/deduct`;

      const response = await axios.post(
        endpoint,
        {
          userId: user._id,
          amount,
          remark: walletRemark.trim(),
        },
        authConfig()
      );

      if (response.data?.success === false) {
        throw new Error(
          response.data?.message || "Wallet transaction failed."
        );
      }

      alert(
        type === "add"
          ? "Money added successfully."
          : "Money deducted successfully."
      );

      setWalletModal(null);
      setWalletAmount("");
      setWalletRemark("");

      await fetchUsers();
    } catch (err) {
      console.error(
        "Wallet Action Error:",
        err.response?.data || err.message
      );

      alert(
        err.response?.data?.message ||
          err.message ||
          "Wallet transaction failed."
      );
    } finally {
      setWalletLoading(false);
    }
  };

  // DELETE USER
  const deleteUser = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this user? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.replace("/admin/login");
        return;
      }

      await axios.delete(
        `${API_URL}/admin/user/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setUsers((previousUsers) =>
        previousUsers.filter((user) => user._id !== id)
      );
    } catch (err) {
      console.error(
        "Delete User Error:",
        err.response?.data || err.message
      );

      alert(
        err.response?.data?.message ||
          "User delete nahi hua. Backend route check karein."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // STAT CARDS
  const stats = [
    {
      title: "Total Customers",
      value: users.length,
      icon: <Users size={25} />,
      gradient: "from-blue-500 to-indigo-600",
      subtitle: "Registered customers",
    },
    {
      title: "Total Wallet Balance",
      value: `₹${formatAmount(totalWallet)}`,
      icon: <Wallet size={25} />,
      gradient: "from-emerald-500 to-green-600",
      subtitle: "Combined customer wallet",
    },
    {
      title: "Active Customers",
      value: activeUsers,
      icon: <ShieldCheck size={25} />,
      gradient: "from-cyan-500 to-blue-500",
      subtitle: "Currently active",
    },
    {
      title: "Blocked Customers",
      value: blockedUsers,
      icon: <UserX size={25} />,
      gradient: "from-orange-500 to-red-500",
      subtitle: "Blocked accounts",
    },
  ];

  return (
    <main className="min-h-screen bg-[#f4f7fe] p-4 sm:p-6 lg:p-8">

      {/* HEADER */}

      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-blue-100 p-3 text-blue-600">
            <Users size={28} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-gray-800 sm:text-3xl">
              Users Management
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage customers and their wallet balances
            </p>
          </div>
        </div>

        <button
          onClick={fetchUsers}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 font-medium text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={18}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* STATISTICS */}

      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item, index) => (
          <div
            key={index}
            className={`rounded-2xl bg-gradient-to-r ${item.gradient} p-6 text-white shadow-lg`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-white/85">
                  {item.title}
                </p>

                <h2 className="mt-4 text-3xl font-bold">
                  {item.value}
                </h2>
              </div>

              <div className="rounded-xl bg-white/20 p-3">
                {item.icon}
              </div>
            </div>

            <p className="mt-4 text-xs text-white/75">
              {item.subtitle}
            </p>
          </div>
        ))}
      </div>

      {/* USERS TABLE */}

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        {/* TABLE HEADER */}

        <div className="border-b border-gray-100 p-5 sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-800">
                All Customers
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Showing {filteredUsers.length} of {users.length} customers
              </p>
            </div>

            <div className="relative w-full lg:w-[350px]">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email or mobile..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-10 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ERROR */}

        {error && (
          <div className="m-5 flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-600 sm:flex-row sm:items-center">
            <p className="text-sm">{error}</p>

            <button
              onClick={fetchUsers}
              className="text-sm font-semibold underline"
            >
              Try Again
            </button>
          </div>
        )}

        {/* TABLE */}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px]">

            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Customer
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Contact
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Wallet Balance
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Status
                </th>

                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Joined
                </th>

                <th className="px-6 py-4 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Wallet Actions
                </th>

                <th className="px-6 py-4 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Delete
                </th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-20 text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />

                    <p className="mt-4 text-sm text-gray-500">
                      Loading customers...
                    </p>
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-20 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                      <Users size={30} />
                    </div>

                    <h3 className="mt-4 font-semibold text-gray-800">
                      {search
                        ? "No matching customers found"
                        : "No customers registered yet"}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      {search
                        ? "Try another name, email or mobile number."
                        : "Registered customers will appear here."}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr
                    key={user._id}
                    className="border-b border-gray-100 transition hover:bg-blue-50/40"
                  >

                    {/* CUSTOMER */}

                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-600">
                          {user.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>

                        <div>
                          <p className="font-semibold text-gray-800">
                            {user.name || "Unknown User"}
                          </p>

                          <p className="mt-1 text-xs text-gray-400">
                            ID: {user._id?.slice(-8)}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* CONTACT */}

                    <td className="px-6 py-5">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-gray-700">
                          <Mail size={15} className="text-gray-400" />
                          {user.email || "-"}
                        </div>

                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <Phone size={15} className="text-gray-400" />
                          {user.mobile || "-"}
                        </div>
                      </div>
                    </td>

                    {/* WALLET */}

                    <td className="px-6 py-5">
                      <p className="text-lg font-bold text-gray-800">
                        ₹{formatAmount(user.wallet)}
                      </p>
                    </td>

                    {/* STATUS */}

                    <td className="px-6 py-5">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                          user.status === "Active"
                            ? "bg-green-100 text-green-700"
                            : user.status === "Blocked"
                            ? "bg-red-100 text-red-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        <span className="h-2 w-2 rounded-full bg-current" />
                        {user.status || "Unknown"}
                      </span>
                    </td>

                    {/* JOINED */}

                    <td className="px-6 py-5 text-sm text-gray-600">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString(
                            "en-IN",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            }
                          )
                        : "-"}
                    </td>

                    {/* WALLET ACTIONS */}

                    <td className="px-6 py-5">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => openWalletModal(user, "add")}
                          title="Add Money"
                          className="flex items-center gap-1.5 rounded-lg bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 transition hover:bg-green-100"
                        >
                          <Plus size={15} />
                          Add
                        </button>

                        <button
                          type="button"
                          onClick={() => openWalletModal(user, "deduct")}
                          title="Deduct Money"
                          className="flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                        >
                          <Minus size={15} />
                          Deduct
                        </button>
                      </div>
                    </td>

                    {/* DELETE */}

                    <td className="px-6 py-5 text-center">
                      <button
                        onClick={() => deleteUser(user._id)}
                        disabled={deletingId === user._id}
                        title="Delete User"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-500 transition hover:bg-red-100 disabled:opacity-50"
                      >
                        {deletingId === user._id ? (
                          <RefreshCw
                            size={18}
                            className="animate-spin"
                          />
                        ) : (
                          <Trash2 size={18} />
                        )}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* FOOTER */}

        {!loading && users.length > 0 && (
          <div className="flex flex-col justify-between gap-2 border-t border-gray-100 bg-gray-50 px-6 py-4 sm:flex-row sm:items-center">
            <p className="text-sm text-gray-500">
              Total {users.length} registered customers
            </p>

            <p className="text-sm font-medium text-gray-600">
              Wallet Total: ₹{formatAmount(totalWallet)}
            </p>
          </div>
        )}
      </div>

      {/* WALLET MODAL */}

      {walletModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeWalletModal();
            }
          }}
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">

            {/* MODAL HEADER */}

            <div
              className={`flex items-center justify-between p-5 text-white ${
                walletModal.type === "add"
                  ? "bg-gradient-to-r from-green-500 to-emerald-600"
                  : "bg-gradient-to-r from-red-500 to-rose-600"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-white/20 p-2">
                  {walletModal.type === "add" ? (
                    <Plus size={23} />
                  ) : (
                    <Minus size={23} />
                  )}
                </div>

                <div>
                  <h2 className="text-lg font-bold">
                    {walletModal.type === "add"
                      ? "Add Wallet Money"
                      : "Deduct Wallet Money"}
                  </h2>

                  <p className="text-xs text-white/80">
                    Customer wallet management
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeWalletModal}
                disabled={walletLoading}
                className="rounded-lg p-2 transition hover:bg-white/20 disabled:opacity-50"
              >
                <X size={21} />
              </button>
            </div>

            {/* MODAL BODY */}

            <div className="space-y-4 p-5">

              {/* CUSTOMER INFO */}

              <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                <p className="text-xs font-medium text-gray-500">
                  Customer
                </p>

                <p className="mt-1 font-bold text-gray-800">
                  {walletModal.user.name || "Unknown User"}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  {walletModal.user.mobile || walletModal.user.email || "-"}
                </p>

                <div className="mt-3 flex items-center justify-between border-t border-gray-200 pt-3">
                  <span className="text-sm text-gray-600">
                    Current Balance
                  </span>

                  <span className="text-lg font-bold text-gray-800">
                    ₹{formatAmount(walletModal.user.wallet)}
                  </span>
                </div>
              </div>

              {/* AMOUNT */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Amount (₹)
                </label>

                <div className="relative">
                  <IndianRupee
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={walletAmount}
                    onChange={(e) => setWalletAmount(e.target.value)}
                    placeholder="Enter amount"
                    disabled={walletLoading}
                    className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-lg font-semibold text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
                  />
                </div>
              </div>

              {/* REMARK */}

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Remark / Reason

                  {walletModal.type === "deduct" && (
                    <span className="ml-1 text-red-500">*</span>
                  )}
                </label>

                <textarea
                  value={walletRemark}
                  onChange={(e) => setWalletRemark(e.target.value)}
                  required={walletModal.type === "deduct"}
                  disabled={walletLoading}
                  placeholder={
                    walletModal.type === "add"
                      ? "Optional: Admin added money"
                      : "Enter reason for deducting money"
                  }
                  rows={3}
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
                />
              </div>

              {/* INFO */}

              <div
                className={`rounded-xl p-3 text-xs ${
                  walletModal.type === "add"
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {walletModal.type === "add"
                  ? "The entered amount will be credited to the customer's wallet."
                  : "The entered amount will be deducted from the customer's wallet. Deduction reason is required."}
              </div>

              {/* BUTTONS */}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeWalletModal}
                  disabled={walletLoading}
                  className="flex-1 rounded-xl border border-gray-200 px-4 py-3 font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={submitWalletAction}
                  disabled={
                    walletLoading ||
                    !walletAmount ||
                    (walletModal.type === "deduct" &&
                      !walletRemark.trim())
                  }
                  className={`flex-1 rounded-xl px-4 py-3 font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    walletModal.type === "add"
                      ? "bg-green-600 hover:bg-green-700"
                      : "bg-red-600 hover:bg-red-700"
                  }`}
                >
                  {walletLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <RefreshCw size={16} className="animate-spin" />
                      Processing...
                    </span>
                  ) : walletModal.type === "add" ? (
                    "Add Money"
                  ) : (
                    "Deduct Money"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
