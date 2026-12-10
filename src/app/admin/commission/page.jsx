
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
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
  TrendingUp,
  Clock,
  Crown,
  Plus,
  Wallet,
  Activity,
  Calculator,
} from "lucide-react";

const API = "https://maxpayb.onrender.com/api";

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
  error?.response?.data?.error ||
  error?.message ||
  "Something went wrong. Please try again.";

const inputClass =
  "w-full rounded-xl border border-gray-300 bg-white p-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100";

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
  const [refreshing, setRefreshing] = useState(false);
  const [earningLoading, setEarningLoading] = useState(true);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [earningError, setEarningError] = useState("");

  const [previewAmount, setPreviewAmount] = useState("1000");
  const [filterService, setFilterService] = useState("All");

  const headers = useMemo(
    () => ({
      Authorization: `Bearer ${token}`,
    }),
    [token]
  );

  const logout = useCallback(() => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("admin");
    router.replace("/admin/login");
  }, [router]);

  const handleApiError = useCallback(
    (err) => {
      if ([401, 403].includes(err?.response?.status)) {
        logout();
        return;
      }

      setError(getError(err));
    },
    [logout]
  );

  // LOAD COMMISSION RULES
  const loadCommissions = useCallback(async () => {
    const response = await axios.get(`${API}/commission/all`, {
      headers,
    });

    const records = response.data.commissions || [];

    setCommissions(records);

    return records;
  }, [headers]);

  // LOAD OWNER EARNINGS
  const loadEarnings = useCallback(async () => {
    setEarningLoading(true);
    setEarningError("");

    try {
      const [summaryResponse, historyResponse] =
        await Promise.all([
          axios.get(`${API}/owner-earning/summary`, { headers }),
          axios.get(`${API}/owner-earning/all`, { headers }),
        ]);

      const summaryData = summaryResponse.data;

      setSummary(summaryData.summary || summaryData || {});
      setEarnings(historyResponse.data.earnings || []);
    } catch (err) {
      if ([401, 403].includes(err?.response?.status)) {
        logout();
      } else {
        setEarningError(getError(err));
      }
    } finally {
      setEarningLoading(false);
    }
  }, [headers, logout]);

  // LOAD ALL DATA
  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      await Promise.all([
        loadCommissions(),
        loadEarnings(),
      ]);
    } catch (err) {
      handleApiError(err);
    } finally {
      setLoading(false);
    }
  }, [loadCommissions, loadEarnings, handleApiError]);

  // ADMIN TOKEN
  useEffect(() => {
    const savedToken = localStorage.getItem("adminToken");

    if (!savedToken) {
      router.replace("/admin/login");
      return;
    }

    setToken(savedToken);
  }, [router]);

  useEffect(() => {
    if (token) {
      loadAll();
    }
  }, [token, loadAll]);

  // UPDATE FORM
  const updateForm = (key, value) => {
    setForm((old) => ({
      ...old,
      [key]: value,
    }));
  };

  // SERVICE CHANGE
  // Wallet always uses operator All
  const handleServiceChange = (value) => {
    setForm((old) => ({
      ...old,
      service: value,
      operator: value === "Wallet" ? "All" : "All",
    }));

    setMessage("");
    setError("");
  };

  // RESET FORM
  const resetForm = () => {
    setForm(initialForm);
    setEditing(false);
    setMessage("");
    setError("");
  };

  // EDIT COMMISSION
  const handleEdit = (item) => {
    setForm({
      service: item.service,
      operator: item.service === "Wallet" ? "All" : item.operator,
      commissionType: item.commissionType,
      providerCommission: String(item.providerCommission ?? 0),
      retailerCommission: String(item.retailerCommission ?? 0),
      ownerCommission: String(item.ownerCommission ?? 0),
      status: item.status || "Active",
    });

    setEditing(true);
    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // SAVE AND VERIFY COMMISSION
  const handleSave = async (e) => {
    e.preventDefault();

    if (!token) {
      setError("Admin session not found. Please login again.");
      return;
    }

    setSaving(true);
    setMessage("");
    setError("");

    const payload = {
      ...form,
      service: form.service,
      operator: form.service === "Wallet" ? "All" : form.operator,
      providerCommission: Number(form.providerCommission),
      retailerCommission: Number(form.retailerCommission),
      ownerCommission: Number(form.ownerCommission),
    };

    const values = [
      payload.providerCommission,
      payload.retailerCommission,
      payload.ownerCommission,
    ];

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
      payload.commissionType === "Percent" &&
      values.some((value) => value > 100)
    ) {
      setError("Percentage cannot be greater than 100.");
      setSaving(false);
      return;
    }

    if (
      payload.retailerCommission + payload.ownerCommission >
      payload.providerCommission
    ) {
      setError(
        "Retailer + Owner commission cannot exceed Provider commission."
      );
      setSaving(false);
      return;
    }

    try {
      // SAVE RULE
      const saveResponse = await axios.post(
        `${API}/commission/create`,
        payload,
        { headers }
      );

      if (!saveResponse.data?.success) {
        throw new Error(
          saveResponse.data?.message || "Commission save failed."
        );
      }

      // VERIFY RULE FROM BACKEND
      const verifyResponse = await axios.get(
        `${API}/commission/all`,
        { headers }
      );

      const records = verifyResponse.data.commissions || [];

      const savedRule = records.find(
        (item) =>
          item.service === payload.service &&
          item.operator === payload.operator
      );

      if (!savedRule) {
        throw new Error(
          "Commission save response received, but the rule was not found in the live commission list."
        );
      }

      // VERIFY SAVED VALUES
      const valuesMatch =
        Number(savedRule.providerCommission) ===
          payload.providerCommission &&
        Number(savedRule.retailerCommission) ===
          payload.retailerCommission &&
        Number(savedRule.ownerCommission) ===
          payload.ownerCommission &&
        savedRule.commissionType === payload.commissionType &&
        savedRule.status === payload.status;

      if (!valuesMatch) {
        throw new Error(
          "Commission rule found, but saved values do not match submitted values."
        );
      }

      setCommissions(records);

      setMessage(
        `${payload.service === "Wallet" ? "Wallet Deposit" : payload.service} commission saved and verified successfully. Retailer commission: ${savedRule.retailerCommission}${savedRule.commissionType === "Percent" ? "%" : " ₹"}.`
      );

      setForm(initialForm);
      setEditing(false);
    } catch (err) {
      handleApiError(err);
    } finally {
      setSaving(false);
    }
  };

  // COMMISSION CALCULATOR
  const calculate = (amountValue) => {
    const amount = Math.max(0, Number(amountValue) || 0);

    const provider = Number(form.providerCommission || 0);
    const retailer = Number(form.retailerCommission || 0);
    const owner = Number(form.ownerCommission || 0);

    if (form.commissionType === "Percent") {
      return {
        provider: (amount * provider) / 100,
        retailer: (amount * retailer) / 100,
        owner: (amount * owner) / 100,
        remaining:
          (amount * (provider - retailer - owner)) / 100,
      };
    }

    return {
      provider,
      retailer,
      owner,
      remaining: Math.max(0, provider - retailer - owner),
    };
  };

  const preview = calculate(previewAmount);

  // WALLET DEPOSIT PREVIEW
  const walletPreview = useMemo(() => {
    const amount = Number(previewAmount);

    const walletRule = commissions.find(
      (item) =>
        item.service === "Wallet" &&
        item.operator === "All" &&
        item.status === "Active"
    );

    const rule = editing && form.service === "Wallet"
      ? form
      : walletRule;

    if (
      !rule ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return {
        available: false,
        commission: 0,
        total: amount > 0 ? amount : 0,
        type: "Percent",
        rate: 0,
      };
    }

    const rate = Number(rule.retailerCommission || 0);

    const commission =
      rule.commissionType === "Percent"
        ? Number(((amount * rate) / 100).toFixed(2))
        : Number(rate.toFixed(2));

    return {
      available: true,
      commission,
      total: Number((amount + commission).toFixed(2)),
      type: rule.commissionType,
      rate,
    };
  }, [previewAmount, commissions, editing, form]);

  // REFRESH
  const refresh = async () => {
    setRefreshing(true);
    setMessage("");
    setError("");

    try {
      await Promise.all([
        loadCommissions(),
        loadEarnings(),
      ]);

      setMessage("Data refreshed successfully.");
    } catch (err) {
      handleApiError(err);
    } finally {
      setRefreshing(false);
    }
  };

  // FILTER
  const filteredCommissions = commissions.filter(
    (item) =>
      filterService === "All" ||
      item.service === filterService
  );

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

  // STAT CARD
  const StatCard = ({
    title,
    value,
    icon: Icon,
    color,
    prefix = "₹",
  }) => (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-gray-500">
          {title}
        </p>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={21} />
        </div>
      </div>

      <h2 className="mt-3 text-2xl font-bold text-gray-900">
        {prefix}{money(value)}
      </h2>
    </div>
  );

  // CALCULATOR CARD
  const CommissionBox = ({
    title,
    value,
    description,
  }) => (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <p className="text-xs font-medium text-gray-500">
        {title}
      </p>

      <p className="mt-2 text-xl font-bold text-gray-900">
        ₹{money(value)}
      </p>

      <p className="mt-1 text-xs text-gray-500">
        {description}
      </p>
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
              Manage provider, retailer and owner commissions for MaxPay.
            </p>
          </div>

          <button
            onClick={refresh}
            disabled={refreshing || loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={refreshing ? "animate-spin" : ""}
            />

            {refreshing ? "Refreshing..." : "Refresh Data"}
          </button>
        </div>

        {/* SUCCESS MESSAGE */}
        {message && (
          <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 size={19} />
            <span>{message}</span>
          </div>
        )}

        {/* ERROR MESSAGE */}
        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} />
            <span>{error}</span>
          </div>
        )}

        {/* OWNER SUMMARY */}
        <section>
          <div className="mb-3 flex items-center gap-2">
            <Crown size={20} className="text-purple-600" />

            <h2 className="font-bold text-gray-900">
              Owner Earning Overview
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Credited Earnings"
              value={summary.totalEarning}
              icon={Wallet}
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
              title="Total Earning Records"
              value={summary.totalTransactions}
              icon={Activity}
              color="bg-blue-100 text-blue-700"
              prefix=""
            />
          </div>
        </section>

        {/* COMMISSION FORM */}
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {editing ? "Edit Commission Rule" : "Add Commission Rule"}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Configure provider, retailer and owner commission.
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

              {/* SERVICE */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Service
                </label>

                <select
                  value={form.service}
                  disabled={editing}
                  onChange={(e) => handleServiceChange(e.target.value)}
                  className={inputClass}
                >
                  <option value="Recharge">Recharge</option>
                  <option value="BBPS">BBPS</option>
                  <option value="DMT">DMT</option>
                  <option value="Wallet">Wallet Deposit</option>
                </select>
              </div>

              {/* OPERATOR */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Operator
                </label>

                <select
                  value={form.service === "Wallet" ? "All" : form.operator}
                  disabled={editing || form.service === "Wallet"}
                  onChange={(e) => updateForm("operator", e.target.value)}
                  className={inputClass}
                >
                  <option value="All">All Operators</option>

                  {form.service !== "Wallet" && (
                    <>
                      <option value="Jio">Jio</option>
                      <option value="Airtel">Airtel</option>
                      <option value="Vi">Vi</option>
                      <option value="BSNL">BSNL</option>
                    </>
                  )}
                </select>

                {form.service === "Wallet" && (
                  <p className="mt-1 text-xs text-green-700">
                    Wallet Deposit automatically uses All Operators.
                  </p>
                )}
              </div>

              {/* COMMISSION TYPE */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Commission Type
                </label>

                <select
                  value={form.commissionType}
                  onChange={(e) => updateForm("commissionType", e.target.value)}
                  className={inputClass}
                >
                  <option value="Percent">Percentage (%)</option>
                  <option value="Flat">Flat Amount (₹)</option>
                </select>
              </div>

              {/* COMMISSION VALUES */}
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
                    max={form.commissionType === "Percent" ? "100" : undefined}
                    step="0.01"
                    required
                    value={form[key]}
                    onChange={(e) => updateForm(key, e.target.value)}
                    className={inputClass}
                  />
                </div>
              ))}

              {/* STATUS */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Rule Status
                </label>

                <select
                  value={form.status}
                  onChange={(e) => updateForm("status", e.target.value)}
                  className={inputClass}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            {/* WALLET INFORMATION */}
            {form.service === "Wallet" && (
              <div className="rounded-xl border border-green-200 bg-green-50 p-4">
                <div className="flex items-start gap-3">
                  <Wallet size={22} className="mt-1 text-green-700" />

                  <div>
                    <h3 className="font-bold text-green-800">
                      Wallet Deposit Commission
                    </h3>

                    <p className="mt-1 text-sm text-green-700">
                      Retailer commission is credited to the user's wallet
                      after the admin approves the Manual QR payment.
                    </p>

                    <p className="mt-2 text-xs font-semibold text-green-800">
                      Backend service: Wallet | Operator: All
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* CALCULATOR */}
            <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
              <div className="mb-4 flex items-center gap-2">
                <Calculator className="text-blue-600" size={21} />

                <div>
                  <h3 className="font-bold text-gray-900">
                    Live Commission Calculator
                  </h3>

                  <p className="text-xs text-gray-500">
                    Preview based on current form values.
                  </p>
                </div>
              </div>

              <div className="mb-4 max-w-xs">
                <label className="mb-1 block text-xs font-semibold text-gray-600">
                  Transaction Amount (₹)
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={previewAmount}
                  onChange={(e) => setPreviewAmount(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <CommissionBox
                  title="Provider Commission"
                  value={preview.provider}
                  description="Total commission pool"
                />

                <CommissionBox
                  title="Retailer Commission"
                  value={preview.retailer}
                  description="Retailer wallet allocation"
                />

                <CommissionBox
                  title="Owner Commission"
                  value={preview.owner}
                  description="Owner earning allocation"
                />

                <CommissionBox
                  title="Unallocated Commission"
                  value={preview.remaining}
                  description="Remaining provider pool"
                />
              </div>
            </div>

            {/* WALLET CREDIT PREVIEW */}
            {form.service === "Wallet" && (
              <div className="rounded-xl border border-green-200 bg-green-50 p-4">
                <h3 className="font-bold text-green-800">
                  Wallet Deposit Credit Preview
                </h3>

                <p className="mt-1 text-xs text-green-700">
                  User wallet mein deposit + retailer commission credit hoga.
                </p>

                <div className="mt-4 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Deposit Amount</span>
                    <strong>₹{money(previewAmount)}</strong>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      Retailer Commission (
                      {form.commissionType === "Percent"
                        ? `${form.retailerCommission}%`
                        : "Flat"}
                      )
                    </span>

                    <strong className="text-green-700">
                      +₹{money(
                        form.commissionType === "Percent"
                          ? (Number(previewAmount || 0) *
                              Number(form.retailerCommission || 0)) /
                              100
                          : form.retailerCommission
                      )}
                    </strong>
                  </div>

                  <div className="border-t border-green-200 pt-3">
                    <div className="flex justify-between">
                      <span className="font-bold text-gray-900">
                        Total Wallet Credit
                      </span>

                      <strong className="text-xl text-green-700">
                        ₹{money(
                          Number(previewAmount || 0) +
                          (form.commissionType === "Percent"
                            ? (Number(previewAmount || 0) *
                                Number(form.retailerCommission || 0)) /
                                100
                            : Number(form.retailerCommission || 0))
                        )}
                      </strong>
                    </div>
                  </div>
                </div>

                <p className="mt-3 text-xs text-amber-700">
                  This is a preview only. Actual commission is saved
                  with the payment request and credited after approval.
                </p>
              </div>
            )}

            {/* SAVE BUTTON */}
            <button
              type="submit"
              disabled={saving || !token}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60 sm:w-auto"
            >
              {saving ? (
                <RefreshCw size={18} className="animate-spin" />
              ) : editing ? (
                <Save size={18} />
              ) : (
                <Plus size={18} />
              )}

              {saving
                ? "Saving and Verifying..."
                : editing
                ? "Update Commission Rule"
                : "Save Commission Rule"}
            </button>
          </form>
        </section>

        {/* COMMISSION RULES */}
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Commission Settings
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                All configured service and operator rules.
              </p>
            </div>

            <select
              value={filterService}
              onChange={(e) => setFilterService(e.target.value)}
              className="rounded-xl border border-gray-300 bg-white p-2.5 text-sm"
            >
              <option value="All">All Services</option>
              <option value="Recharge">Recharge</option>
              <option value="BBPS">BBPS</option>
              <option value="DMT">DMT</option>
              <option value="Wallet">Wallet Deposit</option>
            </select>
          </div>

          {loading ? (
            <div className="p-10 text-center text-gray-500">
              Loading commission settings...
            </div>
          ) : filteredCommissions.length === 0 ? (
            <div className="p-10 text-center text-gray-500">
              No commission rules found.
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
                  {filteredCommissions.map((item) => (
                    <tr key={item._id} className="hover:bg-gray-50">
                      <td className="p-4 font-semibold text-gray-900">
                        {item.service === "Wallet"
                          ? "Wallet Deposit"
                          : item.service}
                      </td>

                      <td className="p-4">{item.operator}</td>

                      <td className="p-4">{item.commissionType}</td>

                      <td className="p-4 font-semibold">
                        {item.providerCommission}
                        {item.commissionType === "Percent" ? "%" : " ₹"}
                      </td>

                      <td className="p-4 font-semibold text-green-700">
                        {item.retailerCommission}
                        {item.commissionType === "Percent" ? "%" : " ₹"}
                      </td>

                      <td className="p-4">
                        {item.ownerCommission}
                        {item.commissionType === "Percent" ? "%" : " ₹"}
                      </td>

                      <td className="p-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(item.status)}`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td className="p-4">
                        <button
                          type="button"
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
                Records will appear when backend transaction
                processing creates OwnerEarning entries.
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
                        <div>
                          {item.rechargeId?.transactionId || "-"}
                        </div>

                        <div className="text-xs text-gray-500">
                          {item.rechargeId?.mobile || ""}
                        </div>
                      </td>

                      <td className="p-4 font-bold text-green-700">
                        ₹{money(item.amount)}
                      </td>

                      <td className="p-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(item.status)}`}
                        >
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

        {/* INFORMATION */}
        <section className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
          <h3 className="font-bold text-gray-900">
            How MaxPay Commission Works
          </h3>

          <div className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
            <div className="rounded-xl bg-white p-4">
              <p className="font-bold text-blue-700">
                1. Provider Commission
              </p>

              <p className="mt-1 text-gray-600">
                Total commission pool configured for a transaction.
              </p>
            </div>

            <div className="rounded-xl bg-white p-4">
              <p className="font-bold text-green-700">
                2. Retailer Commission
              </p>

              <p className="mt-1 text-gray-600">
                For wallet deposits, retailer commission is
                credited to the user's wallet after admin approval.
              </p>
            </div>

            <div className="rounded-xl bg-white p-4">
              <p className="font-bold text-purple-700">
                3. Owner Commission
              </p>

              <p className="mt-1 text-gray-600">
                Owner commission is an allocation in the rule.
                Separate earning records require backend integration.
              </p>
            </div>
          </div>

          <p className="mt-4 text-xs text-gray-600">
            Wallet Deposit commission is processed by the manual
            payment approval controller. The commission calculator
            is only a preview and does not move money.
          </p>
        </section>
      </div>
    </div>
  );
}
