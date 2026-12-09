"use client";

import { useEffect, useMemo, useState } from "react";
import Sidebar from "../../Components/Sidebar";
import api from "@/lib/api";

import {
  Smartphone,
  Wallet,
  CheckCircle2,
  Clock3,
  Zap,
  Menu,
  X,
  History,
  ArrowUpRight,
  ShieldCheck,
  RefreshCw,
  IndianRupee,
  Search,
  SlidersHorizontal,
  ChevronRight,
  ChevronDown,
  Tv,
  Film,
  Gamepad2,
  Cloud,
  Palette,
  Wifi,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  FALLBACK PLAN DATA                                                 */
/*  Plans pehle backend se aate hain: GET /recharge/plans?operator=Jio */
/*  API fail ho ya empty ho to ye demo plans dikhte hain.             */
/* ------------------------------------------------------------------ */
const FALLBACK_PLANS = {
  Jio: [
    {
      id: "jio-349",
      price: 349,
      validity: 28,
      data: "Unlimited 5G + 2GB/day",
      badge: "5G + JioHotstar + Canva Pro Lite",
      tab: "Popular",
      tags: ["5g", "2gb"],
      benefits:
        "Jio Special benefits: True 5G Unlimited Plan + JioHotstar Mobile + Canva Pro Lite",
      perks: ["5G", "JioHotstar", "Canva", "YouTube", "Cloud"],
      extra: 1,
    },
    {
      id: "jio-200",
      price: 200,
      validity: 28,
      data: "Unlimited 5G + 30 GB",
      badge: "30GB + 15 OTTs + Unlimited 5G",
      tab: "Popular",
      tags: ["5g", "ott"],
      benefits: "Jio OTT Pass (No Calls & No SMS) - 15 OTT apps + 1000 TV channels",
      perks: ["OTT", "YouTube", "Prime", "SonyLIV", "JioHotstar"],
      extra: 4,
    },
    {
      id: "jio-399",
      price: 399,
      validity: 28,
      data: "Unlimited 4G + 5G",
      badge: "Unlimited Data 4G+5G & OTTs",
      tab: "Unlimited 4G+5G",
      tags: ["5g", "ott"],
      benefits:
        "Jio Special benefits: JioGames Mobile, Fancode & JioHotstar Mobile + Hollywood + Canva Pro",
      perks: ["4G+5G", "5G", "JioHotstar", "Canva", "Games"],
      extra: 3,
    },
    {
      id: "jio-899",
      price: 899,
      validity: 90,
      data: "Unlimited 5G + 2GB/day + 20GB",
      badge: "5G + JioHotstar + Canva Pro Lite",
      tab: "Popular",
      tags: ["5g", "2gb"],
      benefits:
        "Jio Special benefits: True 5G Unlimited Plan + JioHotstar Mobile + Canva Pro Lite",
      perks: ["5G", "JioHotstar", "Canva", "YouTube", "Cloud"],
      extra: 0,
    },
    {
      id: "jio-3999",
      price: 3999,
      validity: 365,
      data: "Unlimited 4G + 5G",
      badge: "Unlimited Data 4G+5G & OTTs",
      tab: "Unlimited 4G+5G",
      tags: ["5g", "ott"],
      benefits:
        "FanCode Subscription + Jio Special benefits: JioHotstar Mobile + Hollywood + Canva Pro Lite",
      perks: ["4G+5G", "5G", "FanCode", "JioHotstar", "Canva"],
      extra: 2,
    },
    {
      id: "jio-49",
      price: 49,
      validity: 2,
      data: "2 GB",
      badge: "Data Pack",
      tab: "Data Addon",
      tags: [],
      benefits: "Data add-on pack. Base plan required for calls & SMS.",
      perks: ["Data"],
      extra: 0,
    },
    {
      id: "jio-629",
      price: 629,
      validity: 84,
      data: "Unlimited 5G + 1.5GB/day",
      badge: "True 5G Unlimited",
      tab: "True 5G Unlimited",
      tags: ["5g", "1.5gb"],
      benefits: "True 5G Unlimited Plan + JioHotstar Mobile",
      perks: ["5G", "JioHotstar"],
      extra: 0,
    },
  ],
  Airtel: [
    {
      id: "airtel-299",
      price: 299,
      validity: 28,
      data: "1GB/day + Unlimited Calls",
      badge: "Popular Pack",
      tab: "Popular",
      tags: [],
      benefits: "Unlimited calls + 100 SMS/day + Airtel Xstream Play",
      perks: ["Calls", "Xstream"],
      extra: 0,
    },
    {
      id: "airtel-549",
      price: 549,
      validity: 56,
      data: "2GB/day + Unlimited 5G",
      badge: "5G Unlimited",
      tab: "Unlimited 4G+5G",
      tags: ["5g", "2gb"],
      benefits: "Unlimited 5G + Xstream Play + Wynk Music",
      perks: ["5G", "Xstream", "Wynk"],
      extra: 0,
    },
  ],
  Vi: [
    {
      id: "vi-299",
      price: 299,
      validity: 28,
      data: "1.5GB/day + Unlimited Calls",
      badge: "Hero Unlimited",
      tab: "Popular",
      tags: ["1.5gb"],
      benefits: "Binge All Night + Weekend Data Rollover",
      perks: ["Calls", "Vi Movies"],
      extra: 0,
    },
  ],
  BSNL: [
    {
      id: "bsnl-199",
      price: 199,
      validity: 30,
      data: "2GB/day + Unlimited Calls",
      badge: "Value Plan",
      tab: "Popular",
      tags: ["2gb"],
      benefits: "Unlimited calls + 100 SMS/day",
      perks: ["Calls"],
      extra: 0,
    },
  ],
};

const TAG_LABELS = {
  "2gb": "Unlimited 5G + 2GB/Day Data",
  "1.5gb": "1.5GB/Day",
  "5g": "5G Plans",
  ott: "OTT Benefits",
};

/* Backend ke alag-alag field names ko ek standard shape me badalta hai */
const normalizePlan = (p, i) => {
  const price = Number(p.price ?? p.amount ?? p.rs ?? 0);
  const rawPerks = p.perks || p.ott || p.benefitsList || [];
  return {
    id: String(p.id || p._id || p.planId || `plan-${price}-${i}`),
    price,
    validity: Number(p.validity ?? p.validityDays ?? 0),
    data: p.data || p.dataBenefit || "-",
    badge: p.badge || p.title || p.name || "",
    tab: p.tab || p.category || "Popular",
    tags: Array.isArray(p.tags) ? p.tags.map((t) => String(t).toLowerCase()) : [],
    benefits: p.benefits || p.description || "",
    perks: Array.isArray(rawPerks) ? rawPerks : [],
    extra: Number(p.extra || 0),
  };
};

/* perk name -> icon + color */
const perkStyle = (name) => {
  switch (name) {
    case "5G":
    case "4G+5G":
      return { icon: <span className="text-[10px] font-extrabold">{name}</span>, cls: "bg-indigo-600 text-white" };
    case "JioHotstar":
      return { icon: <Film size={16} />, cls: "bg-fuchsia-500/20 text-fuchsia-300" };
    case "Canva":
      return { icon: <Palette size={16} />, cls: "bg-cyan-500/20 text-cyan-300" };
    case "YouTube":
    case "OTT":
    case "Prime":
    case "SonyLIV":
    case "Xstream":
    case "Vi Movies":
      return { icon: <Tv size={16} />, cls: "bg-red-500/20 text-red-300" };
    case "Cloud":
      return { icon: <Cloud size={16} />, cls: "bg-sky-500/20 text-sky-300" };
    case "Games":
    case "FanCode":
      return { icon: <Gamepad2 size={16} />, cls: "bg-emerald-500/20 text-emerald-300" };
    default:
      return { icon: <Wifi size={16} />, cls: "bg-slate-500/20 text-slate-300" };
  }
};

export default function RechargePage() {
  const [mobile, setMobile] = useState("");
  const [operator, setOperator] = useState("Jio");
  const [amount, setAmount] = useState("");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [wallet, setWallet] = useState(0);
  const [notification, setNotification] = useState(null);

  /* Plan browser state */
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [activeTab, setActiveTab] = useState("Popular");
  const [search, setSearch] = useState("");
  const [activeChips, setActiveChips] = useState([]);
  const [validity, setValidity] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [plans, setPlans] = useState([]);
  const [plansLoading, setPlansLoading] = useState(false);
  const [plansNotice, setPlansNotice] = useState("");

  const userId = () => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "null");
      return user?._id || user?.id || null;
    } catch {
      return null;
    }
  };

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3500);
  };

  /* Load User */
  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "null");

      if (user) {
        setWallet(Number(user.wallet || 0));

        if (user._id || user.id) {
          fetchHistory(user._id || user.id);
        }
      }
    } catch (error) {
      console.error("User data error:", error);
    }
  }, []);

  /* Operator change hone par plans backend se load karo */
  useEffect(() => {
    let cancelled = false;

    setSelectedPlan(null);
    setExpandedId(null);
    setActiveTab("Popular");
    setActiveChips([]);
    setSearch("");
    setValidity("all");

    const loadPlans = async () => {
      setPlansLoading(true);
      setPlansNotice("");

      try {
        const response = await api.get("/recharge/plans", {
          params: { operator },
        });

        const list = response.data?.plans || response.data?.data || [];

        if (!Array.isArray(list) || list.length === 0) {
          throw new Error("No plans from server");
        }

        if (!cancelled) setPlans(list.map(normalizePlan));
      } catch (error) {
        console.error("Plans Error:", error);

        if (!cancelled) {
          setPlans((FALLBACK_PLANS[operator] || []).map(normalizePlan));
          setPlansNotice("Live plans unavailable. Showing sample plans.");
        }
      } finally {
        if (!cancelled) setPlansLoading(false);
      }
    };

    loadPlans();

    return () => {
      cancelled = true;
    };
  }, [operator]);

  /* Fetch History */
  const fetchHistory = async (id) => {
    if (!id) return;

    try {
      setHistoryLoading(true);

      const response = await api.get(`/recharge/history/${id}`);

      setHistory(response.data.history || []);
    } catch (error) {
      console.error("Recharge History Error:", error);
    } finally {
      setHistoryLoading(false);
    }
  };

  /* Tabs, chips aur validity options plans se hi bante hain */
  const tabs = useMemo(() => {
    const found = [...new Set(plans.map((p) => p.tab))];
    return found.sort((a, b) => (a === "Popular" ? -1 : b === "Popular" ? 1 : 0));
  }, [plans]);

  const currentTab = tabs.includes(activeTab) ? activeTab : tabs[0];

  const chipOptions = useMemo(() => {
    const found = [...new Set(plans.flatMap((p) => p.tags))];
    return found.map((key) => ({ key, label: TAG_LABELS[key] || key.toUpperCase() }));
  }, [plans]);

  const validityOptions = useMemo(() => {
    const days = [...new Set(plans.map((p) => p.validity))]
      .filter(Boolean)
      .sort((a, b) => a - b);
    return [
      { value: "all", label: "All validity" },
      ...days.map((d) => ({ value: String(d), label: `${d} Days` })),
    ];
  }, [plans]);

  /* Filtered plans */
  const filteredPlans = useMemo(() => {
    const q = search.trim().toLowerCase();

    return plans.filter((p) => {
      /* search active ho to saare tabs me dhundho */
      if (!q && p.tab !== currentTab) return false;

      if (q) {
        const haystack = `${p.price} ${p.data} ${p.badge} ${p.benefits} ${p.validity} days`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (activeChips.length && !activeChips.every((c) => p.tags.includes(c))) {
        return false;
      }

      if (validity !== "all" && String(p.validity) !== validity) return false;

      return true;
    });
  }, [plans, currentTab, search, activeChips, validity]);

  const toggleChip = (key) =>
    setActiveChips((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );

  const selectPlan = (plan) => {
    setSelectedPlan(plan);
    setAmount(String(plan.price));
  };

  const handleAmountChange = (value) => {
    setAmount(value);
    /* manual amount badla to plan selection hata do */
    if (selectedPlan && Number(value) !== selectedPlan.price) {
      setSelectedPlan(null);
    }
  };

  /* Recharge */
  const handleRecharge = async (e) => {
    e.preventDefault();

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      showNotification("error", "Please enter a valid 10 digit mobile number.");
      return;
    }

    const rechargeAmount = Number(amount);

    if (!Number.isFinite(rechargeAmount) || rechargeAmount < 1) {
      showNotification("error", "Please enter a valid recharge amount.");
      return;
    }

    if (rechargeAmount > wallet) {
      showNotification("error", "Insufficient wallet balance. Please add money.");
      return;
    }

    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (!user || !(user._id || user.id)) {
      showNotification("error", "Please login again.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/recharge/create", {
        userId: user._id || user.id,
        mobile,
        operator,
        amount: rechargeAmount,
        /* optional: backend chahe to plan details save kar sakta hai */
        planId: selectedPlan?.id || null,
        validity: selectedPlan?.validity || null,
        data: selectedPlan?.data || null,
      });

      if (!response.data.success) {
        throw new Error(response.data.message || "Recharge failed");
      }

      if (response.data.walletBalance !== undefined) {
        const updatedUser = {
          ...user,
          wallet: Number(response.data.walletBalance),
        };

        localStorage.setItem("user", JSON.stringify(updatedUser));
        setWallet(Number(response.data.walletBalance));
      }

      await fetchHistory(user._id || user.id);

      setMobile("");
      setAmount("");
      setSelectedPlan(null);
      setOperator("Jio");

      showNotification(
        "success",
        response.data.message || "Recharge request submitted successfully."
      );
    } catch (error) {
      console.error("Recharge Error:", error);

      showNotification(
        "error",
        error.response?.data?.message ||
          error.message ||
          "Recharge failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex bg-[#0b1220] text-white">

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/70 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="relative h-full">
          <button
            onClick={() => setSidebarOpen(false)}
            className="absolute top-4 right-3 z-[60] lg:hidden bg-slate-800 p-2 rounded-lg"
          >
            <X size={20} />
          </button>
          <Sidebar />
        </div>
      </div>

      {/* Main Content */}
      <section className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">

        {/* Notification */}
        {notification && (
          <div
            className={`fixed top-5 right-5 left-5 sm:left-auto z-[100] sm:max-w-sm p-4 rounded-2xl shadow-2xl border ${
              notification.type === "success"
                ? "bg-emerald-950 border-emerald-500/40 text-emerald-300"
                : "bg-red-950 border-red-500/40 text-red-300"
            }`}
          >
            <div className="flex items-center gap-3">
              {notification.type === "success" ? (
                <CheckCircle2 size={22} />
              ) : (
                <X size={22} />
              )}
              <p className="text-sm font-medium">{notification.message}</p>
            </div>
          </div>
        )}

        {/* Header */}
        <header className="bg-[#151f32] border border-slate-700/70 rounded-3xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-5 shadow-xl">

          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-3 bg-slate-800 hover:bg-slate-700 rounded-xl"
            >
              <Menu size={23} />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <div className="p-2.5 bg-blue-500/15 rounded-xl">
                  <Smartphone className="text-blue-400" size={24} />
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold">Mobile Recharge</h1>
              </div>
              <p className="text-slate-400 text-sm mt-2">
                Recharge your mobile quickly and securely.
              </p>
            </div>
          </div>

          {/* Wallet Balance */}
          <div className="bg-gradient-to-r from-emerald-600 to-green-500 px-5 py-4 rounded-2xl flex items-center gap-4 shadow-lg shadow-emerald-900/20 w-full sm:w-auto">
            <div className="bg-white/20 p-3 rounded-xl">
              <Wallet size={24} />
            </div>
            <div>
              <p className="text-white/80 text-xs font-medium">Available Balance</p>
              <h2 className="text-2xl font-bold">
                ₹
                {wallet.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </h2>
            </div>
          </div>
        </header>

        {/* Main Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-7">

          {/* Recharge Form */}
          <div className="xl:col-span-2">
            <div className="bg-[#151f32] border border-slate-700/70 rounded-3xl p-5 sm:p-8 shadow-xl">

              <div className="flex items-center gap-4 mb-8">
                <div className="w-14 h-14 shrink-0 rounded-2xl bg-blue-500/15 flex items-center justify-center">
                  <Smartphone className="text-blue-400" size={28} />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold">New Recharge</h2>
                  <p className="text-slate-400 text-sm mt-1">
                    Enter your mobile recharge details
                  </p>
                </div>
              </div>

              <form onSubmit={handleRecharge} className="space-y-6">

                {/* Mobile + Operator side by side on tablet/desktop */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Mobile Number */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-200 mb-3">
                      Mobile Number
                    </label>

                    <div className="relative">
                      <Smartphone
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                        size={20}
                      />
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={mobile}
                        onChange={(e) =>
                          setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))
                        }
                        placeholder="Enter 10 digit mobile number"
                        className="w-full bg-[#0b1220] border border-slate-600 rounded-2xl pl-12 pr-5 py-4 text-white placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
                      />
                    </div>
                  </div>

                  {/* Operator */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-200 mb-3">
                      Select Operator
                    </label>

                    <select
                      value={operator}
                      onChange={(e) => setOperator(e.target.value)}
                      className="w-full bg-[#0b1220] border border-slate-600 rounded-2xl px-5 py-4 text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition cursor-pointer"
                    >
                      <option value="Jio">Jio</option>
                      <option value="Airtel">Airtel</option>
                      <option value="Vi">Vi</option>
                      <option value="BSNL">BSNL</option>
                    </select>
                  </div>
                </div>

                {/* Amount */}
                <div>
                  <label className="block text-sm font-semibold text-slate-200 mb-3">
                    Recharge Amount
                  </label>

                  <div className="relative">
                    <IndianRupee
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                      size={19}
                    />
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={amount}
                      onChange={(e) => handleAmountChange(e.target.value)}
                      placeholder="Enter amount or pick a plan below"
                      className="w-full bg-[#0b1220] border border-slate-600 rounded-2xl pl-12 pr-5 py-4 text-white placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
                    />
                  </div>
                </div>

                {/* ===================== PLAN BROWSER ===================== */}
                <div>
                  <div className="flex items-center justify-between mb-4 gap-3">
                    <p className="text-sm font-semibold text-slate-200">
                      Select a recharge plan
                    </p>
                    <span className="text-xs text-slate-500">
                      {filteredPlans.length} plan{filteredPlans.length === 1 ? "" : "s"}
                    </span>
                  </div>

                  {/* Search */}
                  <div className="relative">
                    <Search
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                      size={19}
                    />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search a plan, eg 349, 5G, etc."
                      className="w-full bg-[#0b1220] border border-slate-600 rounded-2xl pl-12 pr-4 py-3.5 text-white placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
                    />
                  </div>

                  {/* Filter chips (horizontal scroll on mobile) */}
                  <div className="flex gap-2.5 mt-4 overflow-x-auto pb-2 -mx-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    <button
                      type="button"
                      onClick={() => setShowFilters((s) => !s)}
                      className={`shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm transition ${
                        showFilters || validity !== "all"
                          ? "border-blue-500 text-white bg-blue-500/10"
                          : "border-slate-600 text-slate-300 hover:border-slate-400"
                      }`}
                    >
                      <SlidersHorizontal size={16} />
                      Filters
                    </button>

                    {chipOptions.map((chip) => (
                      <button
                        key={chip.key}
                        type="button"
                        onClick={() => toggleChip(chip.key)}
                        className={`shrink-0 px-4 py-2.5 rounded-xl border text-sm whitespace-nowrap transition ${
                          activeChips.includes(chip.key)
                            ? "bg-blue-600 border-blue-400 text-white"
                            : "border-slate-600 text-slate-300 hover:border-slate-400"
                        }`}
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>

                  {/* Validity filter panel */}
                  {showFilters && (
                    <div className="mt-3 bg-[#0b1220] border border-slate-700 rounded-2xl p-4">
                      <p className="text-xs text-slate-400 mb-3">Validity</p>
                      <div className="flex flex-wrap gap-2">
                        {validityOptions.map((v) => (
                          <button
                            key={v.value}
                            type="button"
                            onClick={() => setValidity(v.value)}
                            className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition ${
                              validity === v.value
                                ? "bg-blue-600 border-blue-400 text-white"
                                : "border-slate-600 text-slate-300 hover:border-slate-400"
                            }`}
                          >
                            {v.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Category tabs (horizontal scroll on mobile) */}
                  <div className="flex gap-6 mt-5 border-b border-slate-700 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {tabs.map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setActiveTab(tab)}
                        className={`shrink-0 pb-3 text-sm sm:text-base font-semibold whitespace-nowrap border-b-2 -mb-px transition ${
                          currentTab === tab && !search
                            ? "text-blue-400 border-blue-400"
                            : "text-slate-400 border-transparent hover:text-slate-200"
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>

                  {selectedPlan && (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 bg-blue-500/10 border border-blue-500/40 rounded-2xl px-4 py-3">
                      <p className="text-sm">
                        <span className="text-slate-400">Selected: </span>
                        <span className="font-bold">₹{selectedPlan.price}</span>
                        <span className="text-slate-300">
                          {" "}• {selectedPlan.validity} Days • {selectedPlan.data}
                        </span>
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPlan(null);
                          setAmount("");
                        }}
                        className="text-xs font-semibold text-red-300 hover:text-red-200"
                      >
                        Clear
                      </button>
                    </div>
                  )}

                  {plansNotice && (
                    <p className="mt-3 text-xs text-yellow-400">{plansNotice}</p>
                  )}

                  {/* Plan cards */}
                  {plansLoading ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-5">
                      {[0, 1, 2, 3].map((n) => (
                        <div
                          key={n}
                          className="h-40 rounded-2xl bg-[#0b1220] border border-slate-800 animate-pulse"
                        />
                      ))}
                    </div>
                  ) : filteredPlans.length === 0 ? (
                    <div className="text-center py-12 mt-5 bg-[#0b1220] rounded-2xl border border-slate-800">
                      <p className="text-slate-300 font-medium">No plans found</p>
                      <p className="text-slate-500 text-sm mt-2">
                        Try another search, tab or clear the filters.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-5 max-h-[640px] overflow-y-auto pr-1">
                      {filteredPlans.map((plan) => {
                        const isSelected = selectedPlan?.id === plan.id;
                        const isOpen = expandedId === plan.id;

                        return (
                          <div
                            key={plan.id}
                            onClick={() => selectPlan(plan)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                selectPlan(plan);
                              }
                            }}
                            className={`relative cursor-pointer rounded-2xl border bg-[#0b1220] overflow-hidden transition outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                              isSelected
                                ? "border-blue-500 ring-2 ring-blue-500/30"
                                : "border-slate-700 hover:border-slate-500"
                            }`}
                          >
                            {/* Badge */}
                            <div className="inline-block max-w-[92%] bg-purple-800 text-white text-[11px] sm:text-xs font-semibold px-3 py-1.5 rounded-br-2xl truncate align-top">
                              {plan.badge}
                            </div>

                            {/* Price / Validity / Data */}
                            <div className="flex items-stretch gap-3 sm:gap-4 px-4 py-4">
                              <div className="flex items-center pr-3 sm:pr-4 border-r border-slate-700">
                                <span className="text-2xl sm:text-3xl font-extrabold">
                                  ₹{plan.price.toLocaleString("en-IN")}
                                </span>
                              </div>

                              <div className="grid grid-cols-2 gap-3 flex-1 min-w-0">
                                <div>
                                  <p className="text-xs text-slate-400">Validity</p>
                                  <p className="font-semibold text-sm mt-1">
                                    {plan.validity} Days
                                  </p>
                                </div>
                                <div className="min-w-0">
                                  <p className="text-xs text-slate-400">Data</p>
                                  <p className="font-semibold text-sm mt-1 break-words">
                                    {plan.data}
                                  </p>
                                </div>
                              </div>

                              {isSelected ? (
                                <CheckCircle2 className="text-blue-400 shrink-0 self-center" size={22} />
                              ) : (
                                <ChevronRight className="text-slate-500 shrink-0 self-center" size={20} />
                              )}
                            </div>

                            {/* Benefits */}
                            <div className="border-t border-slate-800 px-4 py-3">
                              <p
                                className={`text-xs sm:text-sm text-slate-400 ${
                                  isOpen ? "" : "line-clamp-2"
                                }`}
                              >
                                {plan.benefits}
                              </p>

                              <div className="flex items-center justify-between gap-3 mt-3">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  {plan.perks.map((perk) => {
                                    const s = perkStyle(perk);
                                    return (
                                      <span
                                        key={perk}
                                        title={perk}
                                        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center border border-slate-700 ${s.cls}`}
                                      >
                                        {s.icon}
                                      </span>
                                    );
                                  })}
                                  {plan.extra > 0 && (
                                    <span className="text-xs font-semibold text-slate-300 ml-1">
                                      +{plan.extra}
                                    </span>
                                  )}
                                </div>

                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setExpandedId(isOpen ? null : plan.id);
                                  }}
                                  className="flex items-center gap-1 text-sm font-semibold text-purple-400 hover:text-purple-300 shrink-0"
                                >
                                  Details
                                  <ChevronDown
                                    size={16}
                                    className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
                                  />
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  selectPlan(plan);
                                }}
                                className={`mt-3 w-full py-2.5 rounded-xl text-sm font-bold transition ${
                                  isSelected
                                    ? "bg-emerald-600 text-white"
                                    : "bg-blue-600 hover:bg-blue-500 text-white"
                                }`}
                              >
                                {isSelected ? "Selected ✓" : `Select ₹${plan.price.toLocaleString("en-IN")} plan`}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
                {/* =================== END PLAN BROWSER =================== */}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed py-4 rounded-2xl text-white font-bold text-lg shadow-lg shadow-blue-900/30 transition"
                >
                  {loading ? (
                    <>
                      <RefreshCw size={21} className="animate-spin" />
                      Processing Recharge...
                    </>
                  ) : (
                    <>
                      <Zap size={21} />
                      Recharge Now
                      <ArrowUpRight size={20} />
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                  <ShieldCheck size={15} className="text-emerald-400" />
                  Secure wallet transaction
                </div>
              </form>
            </div>
          </div>

          {/* Right Cards */}
          <div className="space-y-6">

            {/* Preview */}
            <div className="bg-[#151f32] border border-slate-700/70 rounded-3xl p-6 shadow-xl xl:sticky xl:top-6">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Zap size={19} className="text-yellow-400" />
                Recharge Preview
              </h2>

              <div className="mt-6 space-y-5">
                <div className="flex justify-between gap-3">
                  <span className="text-slate-400 text-sm">Mobile</span>
                  <span className="font-semibold text-sm">{mobile || "----------"}</span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-slate-400 text-sm">Operator</span>
                  <span className="font-semibold text-sm">{operator}</span>
                </div>

                {selectedPlan && (
                  <>
                    <div className="flex justify-between gap-3">
                      <span className="text-slate-400 text-sm">Validity</span>
                      <span className="font-semibold text-sm">
                        {selectedPlan.validity} Days
                      </span>
                    </div>

                    <div className="flex justify-between gap-3">
                      <span className="text-slate-400 text-sm">Data</span>
                      <span className="font-semibold text-sm text-right">
                        {selectedPlan.data}
                      </span>
                    </div>
                  </>
                )}

                <div className="flex justify-between gap-3">
                  <span className="text-slate-400 text-sm">Amount</span>
                  <span className="font-bold text-emerald-400 text-lg">
                    ₹{amount || "0"}
                  </span>
                </div>

                <div className="border-t border-slate-700 pt-4 flex justify-between">
                  <span className="text-slate-400 text-sm">Balance After Recharge*</span>
                  <span className="text-white font-bold">
                    ₹{Math.max(0, wallet - Number(amount || 0)).toFixed(2)}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-500 mt-4">
                *Estimated balance, assuming the recharge succeeds and no
                additional charges apply.
              </p>
            </div>

            {/* Service Info */}
            <div className="bg-[#151f32] border border-slate-700/70 rounded-3xl p-6 shadow-xl">
              <h2 className="text-lg font-bold">Recharge Information</h2>

              <div className="mt-6 space-y-5">
                <div className="flex items-start gap-3">
                  <div className="bg-emerald-500/15 p-2 rounded-xl">
                    <CheckCircle2 className="text-emerald-400" size={20} />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Wallet Payment</p>
                    <p className="text-slate-400 text-xs mt-1">
                      Recharge amount will be deducted from your wallet.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="bg-blue-500/15 p-2 rounded-xl">
                    <ShieldCheck className="text-blue-400" size={20} />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Secure Processing</p>
                    <p className="text-slate-400 text-xs mt-1">
                      Track your recharge status in transaction history.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="bg-yellow-500/15 p-2 rounded-xl">
                    <Clock3 className="text-yellow-400" size={20} />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Status Updates</p>
                    <p className="text-slate-400 text-xs mt-1">
                      Recharge status depends on provider confirmation.
                    </p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Recharge History */}
        <div className="bg-[#151f32] border border-slate-700/70 rounded-3xl p-5 sm:p-8 shadow-xl mt-7">

          <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold flex items-center gap-3">
                <History className="text-blue-400" />
                Recent Recharges
              </h2>
              <p className="text-slate-400 text-sm mt-2">
                Your latest mobile recharge transactions
              </p>
            </div>

            <button
              onClick={() => {
                const id = userId();
                if (id) fetchHistory(id);
              }}
              disabled={historyLoading}
              className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 px-4 py-2.5 rounded-xl text-sm transition disabled:opacity-50"
            >
              <RefreshCw size={16} className={historyLoading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>

          {historyLoading ? (
            <div className="text-center py-12 text-slate-400">
              Loading recharge history...
            </div>
          ) : history.length === 0 ? (
            <div className="text-center py-14 bg-[#0b1220] rounded-2xl border border-slate-800">
              <History size={36} className="mx-auto text-slate-600 mb-3" />
              <p className="text-slate-300 font-medium">No recharge history found</p>
              <p className="text-slate-500 text-sm mt-2">
                Your recharge transactions will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead>
                  <tr className="border-b border-slate-700 text-left">
                    <th className="py-4 px-3 text-slate-400 text-xs uppercase">Mobile</th>
                    <th className="py-4 px-3 text-slate-400 text-xs uppercase">Operator</th>
                    <th className="py-4 px-3 text-slate-400 text-xs uppercase">Amount</th>
                    <th className="py-4 px-3 text-slate-400 text-xs uppercase">Status</th>
                    <th className="py-4 px-3 text-slate-400 text-xs uppercase">Transaction ID</th>
                  </tr>
                </thead>

                <tbody>
                  {history.map((item, index) => (
                    <tr
                      key={item._id || index}
                      className="border-b border-slate-800 hover:bg-slate-800/40 transition"
                    >
                      <td className="py-5 px-3 font-semibold">{item.mobile}</td>
                      <td className="px-3 text-slate-300">{item.operator}</td>
                      <td className="px-3 font-bold text-emerald-400">₹{item.amount}</td>
                      <td className="px-3">
                        <span
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                            item.status === "Success"
                              ? "bg-emerald-500/15 text-emerald-400"
                              : item.status === "Pending"
                              ? "bg-yellow-500/15 text-yellow-400"
                              : "bg-red-500/15 text-red-400"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="px-3 text-cyan-400 text-sm">
                        {item.transactionId || item._id || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </section>
    </main>
  );
}