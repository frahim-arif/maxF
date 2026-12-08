
"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import {
  BadgePercent,
  RefreshCw,
  Save,
  Edit,
  X,
  CheckCircle2,
  AlertCircle,
  IndianRupee,
  TrendingUp,
  Clock,
  Crown,
  Plus,
} from "lucide-react";

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://maxpayb.onrender.com/api";

const initialForm = {
  service: "Recharge",
  operator: "All",
  commissionType: "Percent",
  providerCommission: "3",
  retailerCommission: "1",
  ownerCommission: "2",
  status: "Active",
};

const money = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const getError = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  "Something went wrong";

export default function CommissionPage() {
  const router = useRouter();

  const [token, setToken] = useState("");
  const [commissions, setCommissions] = useState([]);
  const [earnings, setEarnings] = useState([]);
  const [summary, setSummary] = useState({});
  const [form, setForm] = useState(initialForm);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [earningError, setEarningError] = useState("");
  const [earningLoading, setEarningLoading] = useState(true);
  const [previewAmount, setPreviewAmount] = useState("1000");

  const headers = token
    ? { Authorization: `Bearer ${token}` }
    : {};

  const loadCommissions = useCallback(async () => {
    const response = await axios.get(`${API}/commission/all`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    setCommissions(response.data.commissions || []);
  }, [token]);

  const loadEarnings = useCallback(async () => {
    setEarningLoading(true);
    setEarningError("");

    const results = await Promise.allSettled([
      axios.get(`${API}/owner-earning/summary`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
      axios.get(`${API}/owner-earning/all`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
    ]);

    if (results[0].status === "fulfilled") {
      const data = results[0].value.data;
      setSummary(data.summary || data);
    } else {
      setEarningError(getError(results[0].reason));
    }

    if (results[1].status === "fulfilled") {
      setEarnings(results[1].value.data.earnings || []);
    } else {
      setEarningError((old) =>
        old || getError(results[1].reason)
      );
    }

    setEarningLoading(false);
  }, [token]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      await loadCommissions();
    } catch (err) {
      if ([401, 403].includes(err.response?.status)) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("admin");
        router.replace("/admin/login");
        return;
      }

      setError(getError(err));
    }

    await loadEarnings();
    setLoading(false);
  }, [loadCommissions, loadEarnings, router]);

  useEffect(() => {
    const savedToken = localStorage.getItem("adminToken");

    if (!savedToken) {
      router.replace("/admin/login");
      return;
    }

    setToken(savedToken);
  }, [router]);

  useEffect(() => {
    if (token) loadAll();
  }, [token, loadAll]);

  const updateForm = (key, value) => {
    setForm((old) => ({ ...old, [key]: value }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditing(false);
    setMessage("");
    setError("");
  };

  const handleEdit = (item) => {
    setForm({
      service: item.service,
      operator: item.operator,
      commissionType: item.commissionType,
      providerCommission: String(item.providerCommission ?? 0),
      retailerCommission: String(item.retailerCommission ?? 0),
      ownerCommission: String(item.ownerCommission ?? 0),
      status: item.status || "Active",
    });

    setEditing(true);
    setMessage("");
    setError("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    const provider = Number(form.providerCommission);
    const retailer = Number(form.retailerCommission);
    const owner = Number(form.ownerCommission);

    const values = [provider, retailer, owner];

    if (
      values.some(
        (value) => !Number.isFinite(value) || value < 0
      )
    ) {
      setError("Please enter valid non-negative commission values.");
      setSaving(false);
      return;
    }

    if (
      form.commissionType === "Percent" &&
      values.some((value) => value > 100)
    ) {
      setError("Percentage cannot be greater than 100.");
      setSaving(false);
      return;
    }

    if (retailer + owner > provider) {
      setError(
        "Retailer + Owner commission cannot exceed Provider commission."
      );
      setSaving(false);
      return;
    }

    try {
      const response = await axios.post(
        `${API}/commission/create`,
        {
          ...form,
          providerCommission: provider,
          retailerCommission: retailer,
          ownerCommission: owner,
        },
        { headers }
      );

      setMessage(
        response.data.message ||
          "Commission settings saved successfully."
      );

      resetForm();
      await loadCommissions();
    } catch (err) {
      if ([401, 403].includes(err.response?.status)) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("admin");
        router.replace("/admin/login");
      } else {
        setError(getError(err));
      }
    } finally {
      setSaving(false);
    }
  };

  const calculate = (value) => {
    const amount = Math.max(0, Number(value) || 0);
    const rate = (field) => Number(form[field] || 0);

    if (form.commissionType === "Percent") {
      return {
        provider: (amount * rate("providerCommission")) / 100,
        retailer: (amount * rate("retailerCommission")) / 100,
        owner: (amount * rate("ownerCommission")) / 100,
      };
    }

    return {
      provider: rate("providerCommission"),
      retailer: rate("retailerCommission"),
      owner: rate("ownerCommission"),
    };
  };

  const preview = calculate(previewAmount);

  const refresh = async () => {
    setMessage("");
    setError("");

    try {
      await loadCommissions();
      await loadEarnings();
      setMessage("Data refreshed successfully.");
    } catch (err) {
      setError(getError(err));
    }
  };

  const statusClass = (status) => {
    if (status === "Active" || status === "Credited") {
      return "bg-green-100 text-green-700";
    }
    if (status === "Pending") {
      return "bg-yellow-100 text-yellow-700";
    }
    if (status === "Reversed" || status === "Inactive") {
      return "bg-red-100 text-red-700";
    }
    return "bg-gray-100 text-gray-700";
  };

  const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={21} />
        </div>
      </div>
      <h2 className="mt-3 text-2xl font-bold text-gray-900">
        ₹{money(value)}
      </h2>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* HEADER */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <BadgePercent className="text-blue-600" size={28} />
              <h1 className="text-2xl font-bold text-gray-900">
                Commission Management
              </h1>
            </div>
            <p className="mt-1 text-sm text-gray-500">
              Manage provider, retailer and owner commissions.
            </p>
          </div>

          <button
            onClick={refresh}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {/* ALERTS */}
        {message && (
          <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 size={19} />
            {message}
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        {/* SUMMARY */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Owner Earnings"
            value={summary.totalEarning}
            icon={Crown}
            color="bg-purple-100 text-purple-700"
          />
          <StatCard
            title="Pending Earnings"
            value={summary.pendingEarning}
            icon={Clock}
            color="bg-yellow-100 text-yellow-700"
          />
          <StatCard
            title="Reversed Earnings"
            value={summary.reversedEarning}
            icon={TrendingUp}
            color="bg-red-100 text-red-700"
          />
          <StatCard
            title="Total Transactions"
            value={summary.totalTransactions}
            icon={IndianRupee}
            color="bg-blue-100 text-blue-700"
          />
        </div>

        {/* COMMISSION FORM */}
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {editing ? "Edit Commission Rule" : "Add Commission Rule"}
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Configure commission distribution for each service.
              </p>
            </div>

            {editing && (
              <button
                type="button"
                onClick={resetForm}
                className="flex items-center gap-1 rounded-lg border px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
              >
                <X size={16} />
                Cancel
              </button>
            )}
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Service
                </label>
                <select
                  value={form.service}
                  disabled={editing}
                  onChange={(e) => updateForm("service", e.target.value)}
                  className="w-full rounded-xl border border-gray-300 bg-white p-3 text-sm outline-none focus:border-blue-500 disabled:bg-gray-100"
                >
                  <option value="Recharge">Recharge</option>
                  <option value="BBPS">BBPS</option>
                  <option value="DMT">DMT</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Operator
                </label>
                <select
                  value={form.operator}
                  disabled={editing}
                  onChange={(e) => updateForm("operator", e.target.value)}
                  className="w-full rounded-xl border border-gray-300 bg-white p-3 text-sm outline-none focus:border-blue-500 disabled:bg-gray-100"
                >
                  <option value="All">All Operators</option>
                  <option value="Jio">Jio</option>
                  <option value="Airtel">Airtel</option>
                  <option value="Vi">Vi</option>
                  <option value="BSNL">BSNL</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Commission Type
                </label>
                <select
                  value={form.commissionType}
                  onChange={(e) => updateForm("commissionType", e.target.value)}
                  className="w-full rounded-xl border border-gray-300 bg-white p-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="Percent">Percentage (%)</option>
                  <option value="Flat">Flat Amount (₹)</option>
                </select>
              </div>

              {[
                ["providerCommission", "Provider Commission"],
                ["retailerCommission", "Retailer Commission"],
                ["ownerCommission", "Owner Commission"],
              ].map(([key, label]) => (
                <div key={key}>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    {label} ({form.commissionType === "Percent" ? "%" : "₹"})
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={form[key]}
                    onChange={(e) => updateForm(key, e.target.value)}
                    className="w-full rounded-xl border border-gray-300 p-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              ))}

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Rule Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) => updateForm("status", e.target.value)}
                  className="w-full rounded-xl border border-gray-300 bg-white p-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            {/* LIVE PREVIEW */}
            <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
              <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-bold text-gray-900">
                    Commission Calculator
                  </h3>
                  <p className="text-xs text-gray-500">
                    Preview only — this does not credit any wallet.
                  </p>
                </div>

                <div className="w-full sm:w-48">
                  <label className="mb-1 block text-xs font-semibold text-gray-600">
                    Example Transaction Amount (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={previewAmount}
                    onChange={(e) => setPreviewAmount(e.target.value)}
                    className="w-full rounded-lg border border-blue-200 bg-white p-2 text-sm outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  ["Provider", preview.provider],
                  ["Retailer", preview.retailer],
                  ["Owner", preview.owner],
                ].map(([name, amount]) => (
                  <div key={name} className="rounded-xl bg-white p-3">
                    <p className="text-xs text-gray-500">{name} Commission</p>
                    <p className="mt-1 text-xl font-bold text-gray-900">
                      ₹{money(amount)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60 sm:w-auto"
            >
              {saving ? (
                <RefreshCw size={18} className="animate-spin" />
              ) : editing ? (
                <Save size={18} />
              ) : (
                <Plus size={18} />
              )}
              {saving ? "Saving..." : editing ? "Update Rule" : "Save Commission"}
            </button>
          </form>
        </section>

        {/* COMMISSION RULES */}
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b p-5">
            <h2 className="text-lg font-bold text-gray-900">
              Commission Settings
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              All configured commission rules.
            </p>
          </div>

          {loading ? (
            <div className="p-10 text-center text-gray-500">
              Loading commission settings...
            </div>
          ) : commissions.length === 0 ? (
            <div className="p-10 text-center text-gray-500">
              No commission rules found. Add your first rule above.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="p-4">Service</th>
                    <th className="p-4">Operator</th>
                    <th className="p-4">Type</th>
                    <th className="p-4">Provider</th>
                    <th className="p-4">Retailer</th>
                    <th className="p-4">Owner</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {commissions.map((item) => (
                    <tr key={item._id} className="hover:bg-gray-50">
                      <td className="p-4 font-semibold text-gray-900">
                        {item.service}
                      </td>
                      <td className="p-4">{item.operator}</td>
                      <td className="p-4">{item.commissionType}</td>
                      <td className="p-4">
                        {item.providerCommission}
                        {item.commissionType === "Percent" ? "%" : " ₹"}
                      </td>
                      <td className="p-4">
                        {item.retailerCommission}
                        {item.commissionType === "Percent" ? "%" : " ₹"}
                      </td>
                      <td className="p-4">
                        {item.ownerCommission}
                        {item.commissionType === "Percent" ? "%" : " ₹"}
                      </td>
                      <td className="p-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(item.status)}`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="p-4">
                        <button
                          onClick={() => handleEdit(item)}
                          className="flex items-center gap-1 rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-50"
                        >
                          <Edit size={14} />
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* OWNER EARNINGS */}
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b p-5">
            <div className="flex items-center gap-2">
              <Crown className="text-purple-600" size={21} />
              <h2 className="text-lg font-bold text-gray-900">
                Owner Earning History
              </h2>
            </div>
            <p className="mt-1 text-sm text-gray-500">
              Transaction-wise owner commission records.
            </p>
          </div>

          {earningError && (
            <div className="m-4 rounded-xl bg-yellow-50 p-3 text-sm text-yellow-800">
              Owner earning data could not be fully loaded: {earningError}
            </div>
          )}

          {earningLoading ? (
            <div className="p-10 text-center text-gray-500">
              Loading owner earnings...
            </div>
          ) : earnings.length === 0 ? (
            <div className="p-10 text-center text-gray-500">
              No owner earning records found yet.
              <p className="mt-2 text-xs">
                Records will appear after transaction processing creates OwnerEarning entries.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="p-4">Date</th>
                    <th className="p-4">User</th>
                    <th className="p-4">Service</th>
                    <th className="p-4">Transaction</th>
                    <th className="p-4">Earning</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {earnings.map((item) => (
                    <tr key={item._id} className="hover:bg-gray-50">
                      <td className="whitespace-nowrap p-4">
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleDateString("en-IN")
                          : "-"}
                      </td>
                      <td className="p-4">
                        <div className="font-semibold text-gray-900">
                          {item.userId?.name || "User"}
                        </div>
                        <div className="text-xs text-gray-500">
                          {item.userId?.mobile || ""}
                        </div>
                      </td>
                      <td className="p-4">{item.service || "-"}</td>
                      <td className="p-4">
                        <div>{item.rechargeId?.transactionId || "-"}</div>
                        <div className="text-xs text-gray-500">
                          {item.rechargeId?.mobile || ""}
                        </div>
                      </td>
                      <td className="p-4 font-bold text-green-700">
                        ₹{money(item.amount)}
                      </td>
                      <td className="p-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(item.status)}`}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* IMPORTANT NOTE */}
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <strong>Important:</strong> Commission settings and calculator are
          currently for configuration and preview. Saving a rule does not
          automatically credit retailer or owner wallets. Actual wallet
          credits require backend integration with successful service
          transactions.
        </div>
      </div>
    </div>
  );
}
