
"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

import {
  BadgePercent,
  Wallet,
  TrendingUp,
  Clock,
  Plus,
  RefreshCw,
  Save,
  Edit,
  X,
  CheckCircle2,
  AlertCircle,
  IndianRupee,
  History,
  Settings,
  Users,
  Crown,
} from "lucide-react";

const API =
  process.env.NEXT_PUBLIC_API_URL || "https://maxpayb.onrender.com/api";

const initialForm = {
  service: "Recharge",
  operator: "All",
  commissionType: "Percent",
  providerCommission: "",
  retailerCommission: "",
  ownerCommission: "",
  status: "Active",
};

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const formatDate = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function CommissionPage() {
  const router = useRouter();

  const [token, setToken] = useState("");
  const [form, setForm] = useState(initialForm);
  const [commissions, setCommissions] = useState([]);
  const [earnings, setEarnings] = useState([]);

  const [summary, setSummary] = useState({
    totalEarning: 0,
    pendingEarning: 0,
    reversedEarning: 0,
    totalTransactions: 0,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const loadData = useCallback(async (authToken) => {
    if (!authToken) return;

    setLoading(true);
    setError("");

    const authHeaders = {
      Authorization: `Bearer ${authToken}`,
    };

    try {
      const [commissionRes, summaryRes, earningRes] =
        await Promise.all([
          axios.get(`${API}/commission/all`, {
            headers: authHeaders,
          }),
          axios.get(`${API}/owner-earning/summary`, {
            headers: authHeaders,
          }),
          axios.get(`${API}/owner-earning/all`, {
            headers: authHeaders,
          }),
        ]);

      setCommissions(
        commissionRes.data.commissions || []
      );

      setSummary(
        summaryRes.data.summary || {
          totalEarning: 0,
          pendingEarning: 0,
          reversedEarning: 0,
          totalTransactions: 0,
        }
      );

      const earningData = earningRes.data;

      setEarnings(
        earningData.earnings ||
          earningData.records ||
          earningData.transactions ||
          []
      );
    } catch (err) {
      console.error("Commission page error:", err);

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
          "Data load nahi ho saka. Backend check karein."
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const savedToken = localStorage.getItem("adminToken");

    if (!savedToken) {
      router.replace("/admin/login");
      return;
    }

    setToken(savedToken);
    loadData(savedToken);
  }, [router, loadData]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setError("");
  };

  const handleEdit = (item) => {
    setForm({
      service: item.service || "Recharge",
      operator: item.operator || "All",
      commissionType: item.commissionType || "Percent",
      providerCommission: item.providerCommission ?? 0,
      retailerCommission: item.retailerCommission ?? 0,
      ownerCommission: item.ownerCommission ?? 0,
      status: item.status || "Active",
    });

    setEditingId(item._id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const provider = Number(form.providerCommission);
    const retailer = Number(form.retailerCommission);
    const owner = Number(form.ownerCommission);

    if (
      !Number.isFinite(provider) ||
      !Number.isFinite(retailer) ||
      !Number.isFinite(owner) ||
      provider < 0 ||
      retailer < 0 ||
      owner < 0
    ) {
      setError("Valid commission values enter karein.");
      return;
    }

    if (retailer + owner > provider) {
      setError(
        "Retailer aur Owner commission ka total Provider commission se zyada nahi ho sakta."
      );
      return;
    }

    if (
      form.commissionType === "Percent" &&
      (provider > 100 || retailer > 100 || owner > 100)
    ) {
      setError("Percentage 100 se zyada nahi ho sakta.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        service: form.service,
        operator: form.operator,
        commissionType: form.commissionType,
        providerCommission: provider,
        retailerCommission: retailer,
        ownerCommission: owner,
        status: form.status,
      };

      const response = await axios.post(
        `${API}/commission/create`,
        payload,
        { headers }
      );

      if (response.data.success) {
        setSuccess(
          editingId
            ? "Commission settings successfully updated."
            : "Commission settings successfully saved."
        );

        resetForm();
        await loadData(token);
      } else {
        setError(
          response.data.message || "Commission save nahi hua."
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Commission save karte waqt error aaya."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRefresh = () => {
    loadData(token);
  };

  return (
    <div className="min-h-screen bg-[#f4f7fe] p-4 pt-20 sm:p-6 sm:pt-20 lg:p-8">

      {/* HEADER */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-blue-600">
            <Settings size={16} />
            Admin Management
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">
            Commission Management
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage retailer commissions and MaxPay owner earnings.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh Data
        </button>
      </div>

      {/* ALERTS */}
      {error && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
          <AlertCircle size={19} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mb-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">
          <CheckCircle2 size={19} />
          {success}
        </div>
      )}

      {/* OWNER EARNING STATS */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Owner Earnings"
          value={money(summary.totalEarning)}
          icon={TrendingUp}
          gradient="from-blue-600 to-indigo-600"
          loading={loading}
        />

        <StatCard
          title="Pending Earnings"
          value={money(summary.pendingEarning)}
          icon={Clock}
          gradient="from-orange-500 to-amber-500"
          loading={loading}
        />

        <StatCard
          title="Reversed Earnings"
          value={money(summary.reversedEarning)}
          icon={RefreshCw}
          gradient="from-rose-500 to-red-500"
          loading={loading}
        />

        <StatCard
          title="Total Transactions"
          value={summary.totalTransactions || 0}
          icon={ReceiptIcon}
          gradient="from-violet-600 to-purple-600"
          loading={loading}
        />
      </div>

      {/* COMMISSION FORM */}
      <div className="mb-8 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <BadgePercent size={23} />
            </div>

            <div>
              <h2 className="text-lg font-extrabold text-slate-800">
                {editingId ? "Edit Commission" : "Commission Settings"}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Configure provider, retailer and owner commission.
              </p>
            </div>
          </div>

          {editingId && (
            <button
              onClick={resetForm}
              type="button"
              className="flex items-center gap-2 self-start rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-200"
            >
              <X size={16} />
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6">

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

            {/* SERVICE */}
            <FormField label="Service">
              <select
                name="service"
                value={form.service}
                onChange={handleChange}
                className="form-control"
              >
                <option value="Recharge">Recharge</option>
                <option value="BBPS">BBPS</option>
                <option value="DMT">DMT</option>
              </select>
            </FormField>

            {/* OPERATOR */}
            <FormField label="Operator">
              <select
                name="operator"
                value={form.operator}
                onChange={handleChange}
                className="form-control"
              >
                <option value="All">All Operators</option>
                <option value="Jio">Jio</option>
                <option value="Airtel">Airtel</option>
                <option value="Vi">Vi</option>
                <option value="BSNL">BSNL</option>
              </select>
            </FormField>

            {/* TYPE */}
            <FormField label="Commission Type">
              <select
                name="commissionType"
                value={form.commissionType}
                onChange={handleChange}
                className="form-control"
              >
                <option value="Percent">Percentage (%)</option>
                <option value="Flat">Flat Amount (₹)</option>
              </select>
            </FormField>

            {/* PROVIDER */}
            <FormField label="Provider Commission">
              <div className="relative">
                <input
                  type="number"
                  name="providerCommission"
                  min="0"
                  step="0.01"
                  required
                  value={form.providerCommission}
                  onChange={handleChange}
                  placeholder="Enter provider commission"
                  className="form-control pr-12"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  {form.commissionType === "Percent" ? "%" : "₹"}
                </span>
              </div>
            </FormField>

            {/* RETAILER */}
            <FormField label="Retailer Commission">
              <div className="relative">
                <input
                  type="number"
                  name="retailerCommission"
                  min="0"
                  step="0.01"
                  required
                  value={form.retailerCommission}
                  onChange={handleChange}
                  placeholder="Enter retailer commission"
                  className="form-control pr-12"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  {form.commissionType === "Percent" ? "%" : "₹"}
                </span>
              </div>
            </FormField>

            {/* OWNER */}
            <FormField label="MaxPay Owner Commission">
              <div className="relative">
                <input
                  type="number"
                  name="ownerCommission"
                  min="0"
                  step="0.01"
                  required
                  value={form.ownerCommission}
                  onChange={handleChange}
                  placeholder="Enter owner commission"
                  className="form-control pr-12"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  {form.commissionType === "Percent" ? "%" : "₹"}
                </span>
              </div>
            </FormField>

            {/* STATUS */}
            <FormField label="Status">
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="form-control"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </FormField>
          </div>

          {/* COMMISSION INFO */}
          <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
            <div className="flex items-start gap-3">
              <AlertCircle size={19} className="mt-0.5 shrink-0 text-blue-600" />

              <div className="text-xs leading-6 text-blue-800">
                <p className="font-bold">Commission calculation rules</p>
                <p>
                  Provider Commission = Retailer Commission + Owner Commission
                  (or more). Values must be configured according to your provider agreement.
                </p>
                <p>
                  Percentage commission is calculated on the transaction amount.
                  Flat commission is a fixed amount.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <RefreshCw size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}
              {saving ? "Saving..." : editingId ? "Update Commission" : "Save Commission"}
            </button>

            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-slate-200 bg-white px-7 py-3.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
            >
              Reset
            </button>
          </div>
        </form>
      </div>

      {/* COMMISSION SETTINGS TABLE */}
      <div className="mb-8 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 p-5 sm:p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Settings size={22} />
          </div>

          <div>
            <h2 className="text-lg font-extrabold text-slate-800">
              Saved Commission Settings
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Existing service and operator commission configurations.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead>
              <tr className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-4">Service</th>
                <th className="px-5 py-4">Operator</th>
                <th className="px-5 py-4">Type</th>
                <th className="px-5 py-4">Provider</th>
                <th className="px-5 py-4">Retailer</th>
                <th className="px-5 py-4">Owner</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="8" className="px-5 py-12 text-center text-sm text-slate-400">
                    Loading commission settings...
                  </td>
                </tr>
              ) : commissions.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-5 py-12 text-center">
                    <BadgePercent size={35} className="mx-auto mb-3 text-slate-300" />
                    <p className="font-bold text-slate-600">
                      No commission settings found
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Add your first commission configuration above.
                    </p>
                  </td>
                </tr>
              ) : (
                commissions.map((item) => (
                  <tr key={item._id} className="transition hover:bg-slate-50/70">
                    <td className="px-5 py-4 text-sm font-bold text-slate-700">
                      {item.service}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {item.operator}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {item.commissionType}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                      {formatCommission(item.providerCommission, item.commissionType)}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-emerald-600">
                      {formatCommission(item.retailerCommission, item.commissionType)}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-blue-600">
                      {formatCommission(item.ownerCommission, item.commissionType)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                          item.status === "Active"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => handleEdit(item)}
                        className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-600 transition hover:bg-blue-100"
                      >
                        <Edit size={14} />
                        Edit
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* OWNER EARNINGS HISTORY */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 p-5 sm:p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Crown size={22} />
          </div>

          <div>
            <h2 className="text-lg font-extrabold text-slate-800">
              MaxPay Owner Earnings
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Owner commission earning records.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left">
            <thead>
              <tr className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">User</th>
                <th className="px-5 py-4">Service</th>
                <th className="px-5 py-4">Operator</th>
                <th className="px-5 py-4">Transaction</th>
                <th className="px-5 py-4">Owner Earning</th>
                <th className="px-5 py-4">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-5 py-12 text-center text-sm text-slate-400">
                    Loading earning history...
                  </td>
                </tr>
              ) : earnings.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-5 py-12 text-center">
                    <History size={35} className="mx-auto mb-3 text-slate-300" />
                    <p className="font-bold text-slate-600">
                      No owner earning records yet
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Earning records will appear here when commission processing is integrated.
                    </p>
                  </td>
                </tr>
              ) : (
                earnings.map((item) => {
                  const user =
                    item.userId && typeof item.userId === "object"
                      ? item.userId
                      : null;

                  const recharge =
                    item.rechargeId && typeof item.rechargeId === "object"
                      ? item.rechargeId
                      : null;

                  return (
                    <tr key={item._id} className="transition hover:bg-slate-50/70">
                      <td className="px-5 py-4 text-xs text-slate-500">
                        {formatDate(item.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-bold text-slate-700">
                          {user?.name || "—"}
                        </p>
                        <p className="text-xs text-slate-400">
                          {user?.mobile || ""}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {item.service || "—"}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {item.operator || recharge?.operator || "—"}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {recharge?.transactionId || "—"}
                      </td>

                      <td className="px-5 py-4 text-sm font-extrabold text-emerald-600">
                        {money(item.amount)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                            item.status === "Credited"
                              ? "bg-emerald-50 text-emerald-700"
                              : item.status === "Pending"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {item.status || "—"}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* FOOTNOTE */}
      <div className="mt-6 flex items-start gap-2 rounded-xl border border-amber-100 bg-amber-50 p-4 text-xs leading-5 text-amber-800">
        <AlertCircle size={17} className="mt-0.5 shrink-0" />
        <p>
          Commission settings save karne se existing transactions par automatic
          earning credit nahi hoti. Actual retailer wallet credit aur MaxPay
          owner earning ke liye successful provider transaction ke saath backend
          commission processing integrate karna zaroori hai.
        </p>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, gradient, loading }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${gradient} p-5 text-white shadow-lg`}>
      <div className="absolute -right-5 -top-5 h-28 w-28 rounded-full bg-white/10" />

      <div className="relative flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-white/80">
            {title}
          </p>

          <h3 className="mt-3 text-2xl font-extrabold tracking-tight">
            {loading ? "..." : value}
          </h3>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-bold text-slate-600">
        {label}
      </span>

      {children}

      <style jsx>{`
        :global(.form-control) {
          width: 100%;
          min-height: 46px;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          background: #fff;
          padding: 10px 14px;
          color: #334155;
          font-size: 13px;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        :global(.form-control:focus) {
          border-color: #2563eb;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
        }
      `}</style>
    </label>
  );
}

function formatCommission(value, type) {
  return type === "Percent"
    ? `${Number(value || 0)}%`
    : money(value);
}

function ReceiptIcon(props) {
  return <IndianRupee {...props} />;
}
