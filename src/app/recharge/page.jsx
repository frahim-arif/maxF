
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
  Wifi,
  Signal,
  CalendarDays,
  Radio,
} from "lucide-react";

/*
  MAXPAY DEMO RECHARGE CATALOGUE

  Ye sample/demo plans hain.
  Real-time official tariff ya actual SIM recharge nahi hain.
  Future mein provider API connect karke catalogue replace kar sakte hain.
*/

const DEMO_PLANS = {
  Jio: [
    {
      id: "jio-199",
      price: 199,
      validity: 18,
      data: "1.5GB/day",
      calls: "Unlimited",
      sms: "100 SMS/day",
      tab: "Popular",
      badge: "Popular Plan",
      benefits: "Daily data, unlimited voice calls and SMS benefits.",
      tags: ["1.5gb"],
      perks: ["Calls", "Data"],
    },
    {
      id: "jio-299",
      price: 299,
      validity: 28,
      data: "1.5GB/day",
      calls: "Unlimited",
      sms: "100 SMS/day",
      tab: "Unlimited",
      badge: "Monthly Plan",
      benefits: "Unlimited calls with daily high-speed data.",
      tags: ["1.5gb"],
      perks: ["Calls", "Data"],
    },
    {
      id: "jio-349",
      price: 349,
      validity: 28,
      data: "2GB/day",
      calls: "Unlimited",
      sms: "100 SMS/day",
      tab: "5G",
      badge: "5G Demo Plan",
      benefits: "Eligible 5G device and coverage required for 5G experience.",
      tags: ["2gb", "5g"],
      perks: ["5G", "Calls"],
    },
    {
      id: "jio-399",
      price: 399,
      validity: 28,
      data: "2.5GB/day",
      calls: "Unlimited",
      sms: "100 SMS/day",
      tab: "OTT",
      badge: "Entertainment",
      benefits: "Demo entertainment plan with OTT benefit placeholder.",
      tags: ["2gb", "ott"],
      perks: ["OTT", "JioHotstar"],
    },
    {
      id: "jio-629",
      price: 629,
      validity: 84,
      data: "1.5GB/day",
      calls: "Unlimited",
      sms: "100 SMS/day",
      tab: "Long Validity",
      badge: "84 Days",
      benefits: "Long validity demo pack with daily data.",
      tags: ["1.5gb"],
      perks: ["Calls", "Data"],
    },
    {
      id: "jio-899",
      price: 899,
      validity: 90,
      data: "2GB/day",
      calls: "Unlimited",
      sms: "100 SMS/day",
      tab: "Long Validity",
      badge: "90 Days",
      benefits: "Long validity demo pack with daily data.",
      tags: ["2gb", "5g"],
      perks: ["5G", "Calls"],
    },
    {
      id: "jio-3999",
      price: 3999,
      validity: 365,
      data: "2.5GB/day",
      calls: "Unlimited",
      sms: "100 SMS/day",
      tab: "Annual",
      badge: "Yearly Plan",
      benefits: "Annual demo pack with daily data and unlimited calls.",
      tags: ["2gb", "5g"],
      perks: ["5G", "Calls", "Data"],
    },
    {
      id: "jio-data-19",
      price: 19,
      validity: 1,
      data: "1GB Extra Data",
      calls: "Base plan required",
      sms: "-",
      tab: "Data Add-on",
      badge: "Data Booster",
      benefits: "Additional data demo pack. Active base plan may be required.",
      tags: ["data"],
      perks: ["Data"],
    },
    {
      id: "jio-data-49",
      price: 49,
      validity: 2,
      data: "2GB Extra Data",
      calls: "Base plan required",
      sms: "-",
      tab: "Data Add-on",
      badge: "Extra Data",
      benefits: "Additional data demo pack. Active base plan may be required.",
      tags: ["data"],
      perks: ["Data"],
    },
    {
      id: "jio-data-99",
      price: 99,
      validity: 30,
      data: "5GB Extra Data",
      calls: "Base plan required",
      sms: "-",
      tab: "Data Add-on",
      badge: "Data Booster",
      benefits: "Additional data demo pack.",
      tags: ["data"],
      perks: ["Data"],
    },
  ],

  Airtel: [
    {
      id: "airtel-199",
      price: 199,
      validity: 28,
      data: "2GB Total",
      calls: "Unlimited",
      sms: "300 SMS",
      tab: "Popular",
      badge: "Value Plan",
      benefits: "Unlimited calls with total data benefit.",
      tags: ["data"],
      perks: ["Calls", "Data"],
    },
    {
      id: "airtel-299",
      price: 299,
      validity: 28,
      data: "1GB/day",
      calls: "Unlimited",
      sms: "100 SMS/day",
      tab: "Unlimited",
      badge: "Monthly Plan",
      benefits: "Daily data and unlimited voice calling demo pack.",
      tags: ["1gb"],
      perks: ["Calls", "Data"],
    },
    {
      id: "airtel-349",
      price: 349,
      validity: 28,
      data: "1.5GB/day",
      calls: "Unlimited",
      sms: "100 SMS/day",
      tab: "Popular",
      badge: "Popular Recharge",
      benefits: "Daily data with unlimited calls.",
      tags: ["1.5gb"],
      perks: ["Calls", "Data"],
    },
    {
      id: "airtel-379",
      price: 379,
      validity: 28,
      data: "2GB/day",
      calls: "Unlimited",
      sms: "100 SMS/day",
      tab: "5G",
      badge: "5G Demo Plan",
      benefits: "Eligible 5G device and coverage required.",
      tags: ["2gb", "5g"],
      perks: ["5G", "Calls"],
    },
    {
      id: "airtel-579",
      price: 579,
      validity: 56,
      data: "1.5GB/day",
      calls: "Unlimited",
      sms: "100 SMS/day",
      tab: "Long Validity",
      badge: "56 Days",
      benefits: "Longer validity demo plan.",
      tags: ["1.5gb"],
      perks: ["Calls", "Data"],
    },
    {
      id: "airtel-859",
      price: 859,
      validity: 84,
      data: "1.5GB/day",
      calls: "Unlimited",
      sms: "100 SMS/day",
      tab: "Long Validity",
      badge: "84 Days",
      benefits: "Long validity with daily data.",
      tags: ["1.5gb"],
      perks: ["Calls", "Data"],
    },
    {
      id: "airtel-3999",
      price: 3999,
      validity: 365,
      data: "2.5GB/day",
      calls: "Unlimited",
      sms: "100 SMS/day",
      tab: "Annual",
      badge: "Annual Demo Plan",
      benefits: "Annual validity demo pack.",
      tags: ["2gb", "5g"],
      perks: ["5G", "Calls"],
    },
    {
      id: "airtel-data-22",
      price: 22,
      validity: 1,
      data: "1GB Extra Data",
      calls: "Base plan required",
      sms: "-",
      tab: "Data Add-on",
      badge: "Data Booster",
      benefits: "Extra data demo pack.",
      tags: ["data"],
      perks: ["Data"],
    },
    {
      id: "airtel-data-49",
      price: 49,
      validity: 1,
      data: "6GB Extra Data",
      calls: "Base plan required",
      sms: "-",
      tab: "Data Add-on",
      badge: "Extra Data",
      benefits: "Extra data demo pack.",
      tags: ["data"],
      perks: ["Data"],
    },
    {
      id: "airtel-data-99",
      price: 99,
      validity: 30,
      data: "20GB Extra Data",
      calls: "Base plan required",
      sms: "-",
      tab: "Data Add-on",
      badge: "Data Booster",
      benefits: "Extra data demo pack.",
      tags: ["data"],
      perks: ["Data"],
    },
  ],

  Vi: [
    {
      id: "vi-199",
      price: 199,
      validity: 18,
      data: "1GB/day",
      calls: "Unlimited",
      sms: "100 SMS/day",
      tab: "Popular",
      badge: "Value Plan",
      benefits: "Unlimited calls with daily data.",
      tags: ["1gb"],
      perks: ["Calls", "Data"],
    },
    {
      id: "vi-299",
      price: 299,
      validity: 28,
      data: "1.5GB/day",
      calls: "Unlimited",
      sms: "100 SMS/day",
      tab: "Unlimited",
      badge: "Hero Unlimited Demo",
      benefits: "Demo plan with daily data and unlimited calls.",
      tags: ["1.5gb"],
      perks: ["Calls", "Data"],
    },
    {
      id: "vi-349",
      price: 349,
      validity: 28,
      data: "2GB/day",
      calls: "Unlimited",
      sms: "100 SMS/day",
      tab: "5G",
      badge: "5G Demo Plan",
      benefits: "5G availability depends on device and network coverage.",
      tags: ["2gb", "5g"],
      perks: ["5G", "Calls"],
    },
    {
      id: "vi-399",
      price: 399,
      validity: 28,
      data: "2.5GB/day",
      calls: "Unlimited",
      sms: "100 SMS/day",
      tab: "OTT",
      badge: "Entertainment",
      benefits: "Demo entertainment pack with OTT benefit placeholder.",
      tags: ["2gb", "ott"],
      perks: ["OTT", "Vi Movies"],
    },
    {
      id: "vi-579",
      price: 579,
      validity: 56,
      data: "1.5GB/day",
      calls: "Unlimited",
      sms: "100 SMS/day",
      tab: "Long Validity",
      badge: "56 Days",
      benefits: "Long validity demo plan.",
      tags: ["1.5gb"],
      perks: ["Calls", "Data"],
    },
    {
      id: "vi-859",
      price: 859,
      validity: 84,
      data: "1.5GB/day",
      calls: "Unlimited",
      sms: "100 SMS/day",
      tab: "Long Validity",
      badge: "84 Days",
      benefits: "Long validity demo plan with daily data.",
      tags: ["1.5gb"],
      perks: ["Calls", "Data"],
    },
    {
      id: "vi-3599",
      price: 3599,
      validity: 365,
      data: "2GB/day",
      calls: "Unlimited",
      sms: "100 SMS/day",
      tab: "Annual",
      badge: "Annual Demo Plan",
      benefits: "Annual validity demo plan.",
      tags: ["2gb", "5g"],
      perks: ["5G", "Calls"],
    },
    {
      id: "vi-data-22",
      price: 22,
      validity: 1,
      data: "1GB Extra Data",
      calls: "Base plan required",
      sms: "-",
      tab: "Data Add-on",
      badge: "Data Booster",
      benefits: "Extra data demo pack.",
      tags: ["data"],
      perks: ["Data"],
    },
    {
      id: "vi-data-48",
      price: 48,
      validity: 1,
      data: "6GB Extra Data",
      calls: "Base plan required",
      sms: "-",
      tab: "Data Add-on",
      badge: "Extra Data",
      benefits: "Extra data demo pack.",
      tags: ["data"],
      perks: ["Data"],
    },
    {
      id: "vi-data-98",
      price: 98,
      validity: 30,
      data: "10GB Extra Data",
      calls: "Base plan required",
      sms: "-",
      tab: "Data Add-on",
      badge: "Data Booster",
      benefits: "Extra data demo pack.",
      tags: ["data"],
      perks: ["Data"],
    },
  ],
};

const CATEGORIES = [
  "All Plans",
  "Popular",
  "Unlimited",
  "Data Add-on",
  "5G",
  "OTT",
  "Long Validity",
  "Annual",
];

const formatMoney = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const normalizePlan = (p, index) => {
  const price = Number(p.price ?? p.amount ?? p.rs ?? 0);

  return {
    id: String(p.id || p._id || p.planId || `plan-${price}-${index}`),
    price,
    validity: Number(p.validity ?? p.validityDays ?? 0),
    data: p.data || p.dataBenefit || "-",
    calls: p.calls || p.voice || "As per plan",
    sms: p.sms || "As per plan",
    badge: p.badge || p.title || p.name || "Recharge Plan",
    tab: p.tab || p.category || "Popular",
    tags: Array.isArray(p.tags)
      ? p.tags.map((tag) => String(tag).toLowerCase())
      : [],
    benefits: p.benefits || p.description || "",
    perks: Array.isArray(p.perks)
      ? p.perks
      : Array.isArray(p.ott)
      ? p.ott
      : [],
  };
};

const perkIcon = (perk) => {
  if (perk === "5G") return <Signal size={15} />;
  if (perk === "OTT" || perk === "JioHotstar" || perk === "Vi Movies") {
    return <Film size={15} />;
  }
  if (perk === "Calls") return <Radio size={15} />;
  if (perk === "Games") return <Gamepad2 size={15} />;
  if (perk === "Cloud") return <Cloud size={15} />;
  if (perk === "Data") return <Wifi size={15} />;
  return <Tv size={15} />;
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

  const [selectedPlan, setSelectedPlan] = useState(null);
  const [activeTab, setActiveTab] = useState("All Plans");
  const [search, setSearch] = useState("");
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

const fetchWalletBalance = async () => {
  try {
    const token = localStorage.getItem("token");

    if (!token) {
      throw new Error("Login session missing. Please login again.");
    }

    const response = await api.get("/wallet/balance", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.data?.success) {
      throw new Error(
        response.data?.message || "Unable to fetch wallet balance"
      );
    }

    const actualBalance = Number(response.data.wallet || 0);

    setWallet(actualBalance);

    // Keep local user data in sync
    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (user) {
      localStorage.setItem(
        "user",
        JSON.stringify({ ...user, wallet: actualBalance })
      );
    }

    return actualBalance;
  } catch (error) {
    console.error("Wallet Balance Error:", error);
    return null;
  }
};


  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3500);
  };

/* Load actual wallet balance and recharge history */
useEffect(() => {
  const loadUserData = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "null");

      if (!user || !(user._id || user.id)) {
        showNotification("error", "Please login again.");
        return;
      }

      await fetchWalletBalance();
      await fetchHistory(user._id || user.id);
    } catch (error) {
      console.error("User data error:", error);
    }
  };

  loadUserData();
}, []);

  /*
    Backend catalogue available ho to use karo.
    API unavailable ho to local demo catalogue use hoga.
  */
  useEffect(() => {
    let cancelled = false;

    setSelectedPlan(null);
    setExpandedId(null);
    setActiveTab("All Plans");
    setSearch("");
    setValidity("all");

    const loadPlans = async () => {
      setPlansLoading(true);
      setPlansNotice("");

      try {
        const response = await api.get("/recharge/plans", {
          params: { operator },
        });

        const list =
          response.data?.plans ||
          response.data?.data ||
          [];

        if (!Array.isArray(list) || list.length === 0) {
          throw new Error("No plans available from API");
        }

        if (!cancelled) {
          setPlans(list.map(normalizePlan));
          setPlansNotice("Plans loaded from server.");
        }
      } catch (error) {
        console.info("Using local demo plans:", error.message);

        if (!cancelled) {
          setPlans((DEMO_PLANS[operator] || []).map(normalizePlan));
          setPlansNotice(
            "Demo catalogue: sample plans only. Official operator prices and benefits may differ."
          );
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

  const fetchHistory = async (id) => {
    if (!id) return;

    try {
      setHistoryLoading(true);
      const response = await api.get(`/recharge/history/${id}`);
      setHistory(response.data?.history || []);
    } catch (error) {
      console.error("Recharge History Error:", error);
    } finally {
      setHistoryLoading(false);
    }
  };

  const filteredPlans = useMemo(() => {
    const query = search.trim().toLowerCase();

    return plans.filter((plan) => {
      if (activeTab !== "All Plans" && plan.tab !== activeTab) {
        return false;
      }

      if (validity !== "all" && String(plan.validity) !== validity) {
        return false;
      }

      if (query) {
        const searchable = [
          plan.price,
          plan.data,
          plan.badge,
          plan.benefits,
          plan.validity,
          plan.calls,
          plan.sms,
          plan.tab,
          ...plan.perks,
        ]
          .join(" ")
          .toLowerCase();

        if (!searchable.includes(query)) return false;
      }

      return true;
    });
  }, [plans, activeTab, validity, search]);

  const validityOptions = useMemo(() => {
    const days = [...new Set(plans.map((plan) => plan.validity))]
      .filter(Boolean)
      .sort((a, b) => a - b);

    return [
      { value: "all", label: "All Validity" },
      ...days.map((day) => ({
        value: String(day),
        label: `${day} Days`,
      })),
    ];
  }, [plans]);

  const selectPlan = (plan) => {
    setSelectedPlan(plan);
    setAmount(String(plan.price));
  };

  const handleAmountChange = (value) => {
    setAmount(value);

    if (selectedPlan && Number(value) !== selectedPlan.price) {
      setSelectedPlan(null);
    }
  };

  const handleRecharge = async (event) => {
    event.preventDefault();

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

    let user;

    try {
      user = JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      user = null;
    }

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
        planId: selectedPlan?.id || null,
        validity: selectedPlan?.validity || null,
        data: selectedPlan?.data || null,
      });

      if (!response.data?.success) {
        throw new Error(response.data?.message || "Recharge failed");
      }

      if (response.data.walletBalance !== undefined) {
        const updatedUser = {
          ...user,
          wallet: Number(response.data.walletBalance),
        };

        localStorage.setItem("user", JSON.stringify(updatedUser));
        setWallet(Number(response.data.walletBalance));
      } else {
        /*
          Current backend walletBalance return na kare to
          local preview update mat karo. History refresh karo.
        */
      }

      await fetchHistory(user._id || user.id);

      setMobile("");
      setAmount("");
      setSelectedPlan(null);

      showNotification(
        "success",
        response.data.message || "Demo recharge request submitted."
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
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/70 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen transition-transform duration-300 ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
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

      <section className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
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
                <h1 className="text-2xl sm:text-3xl font-bold">
                  Mobile Recharge
                </h1>
              </div>
              <p className="text-slate-400 text-sm mt-2">
                Jio, Airtel and Vi demo recharge plans.
              </p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-emerald-600 to-green-500 px-5 py-4 rounded-2xl flex items-center gap-4 shadow-lg w-full sm:w-auto">
            <div className="bg-white/20 p-3 rounded-xl">
              <Wallet size={24} />
            </div>
            <div>
              <p className="text-white/80 text-xs font-medium">
                Available Balance
              </p>
              <h2 className="text-2xl font-bold">
                ₹{formatMoney(wallet)}
              </h2>
            </div>
          </div>
        </header>

        {/* Demo Notice */}
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
          <ShieldCheck className="text-amber-400 shrink-0 mt-0.5" size={20} />
          <div>
            <p className="text-sm font-bold text-amber-300">
              Demo Recharge Catalogue
            </p>
            <p className="text-xs text-amber-100/70 mt-1 leading-5">
              Plans are sample data for testing the MaxPay interface.
              Actual operator tariffs, benefits and SIM recharge are not
              connected in this demo.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-7">
          {/* Recharge Form */}
          <div className="xl:col-span-2">
            <div className="bg-[#151f32] border border-slate-700/70 rounded-3xl p-5 sm:p-8 shadow-xl">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-14 h-14 shrink-0 rounded-2xl bg-blue-500/15 flex items-center justify-center">
                  <Smartphone className="text-blue-400" size={28} />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold">
                    New Recharge
                  </h2>
                  <p className="text-slate-400 text-sm mt-1">
                    Select operator and choose your demo plan.
                  </p>
                </div>
              </div>

              <form onSubmit={handleRecharge} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                        onChange={(event) =>
                          setMobile(
                            event.target.value.replace(/\D/g, "").slice(0, 10)
                          )
                        }
                        placeholder="Enter 10 digit mobile number"
                        className="w-full bg-[#0b1220] border border-slate-600 rounded-2xl pl-12 pr-5 py-4 text-white placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-200 mb-3">
                      Select Operator
                    </label>
                    <select
                      value={operator}
                      onChange={(event) => setOperator(event.target.value)}
                      className="w-full bg-[#0b1220] border border-slate-600 rounded-2xl px-5 py-4 text-white outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option value="Jio">Jio</option>
                      <option value="Airtel">Airtel</option>
                      <option value="Vi">Vi</option>
                    </select>
                  </div>
                </div>

                {/* Operator selector cards */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { name: "Jio", color: "border-blue-500", text: "text-blue-400" },
                    { name: "Airtel", color: "border-red-500", text: "text-red-400" },
                    { name: "Vi", color: "border-fuchsia-500", text: "text-fuchsia-400" },
                  ].map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => setOperator(item.name)}
                      className={`rounded-xl border p-3 text-sm font-bold transition ${
                        operator === item.name
                          ? `${item.color} bg-white/5 ${item.text}`
                          : "border-slate-700 text-slate-400 hover:border-slate-500"
                      }`}
                    >
                      {item.name}
                      {operator === item.name && (
                        <CheckCircle2 size={15} className="inline ml-2" />
                      )}
                    </button>
                  ))}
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
                      onChange={(event) =>
                        handleAmountChange(event.target.value)
                      }
                      placeholder="Enter amount or select a plan below"
                      className="w-full bg-[#0b1220] border border-slate-600 rounded-2xl pl-12 pr-5 py-4 text-white placeholder:text-slate-500 outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* Plan Catalogue */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div>
                      <h3 className="text-base font-bold">
                        {operator} Recharge Plans
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">
                        Choose a category and select a plan.
                      </p>
                    </div>
                    <span className="text-xs text-blue-300 bg-blue-500/10 px-3 py-2 rounded-lg">
                      {filteredPlans.length} Plans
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
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search price, data, validity, OTT..."
                      className="w-full bg-[#0b1220] border border-slate-600 rounded-2xl pl-12 pr-4 py-3.5 text-white placeholder:text-slate-500 outline-none focus:border-blue-500"
                    />
                  </div>

                  {/* Category tabs */}
                  <div className="flex gap-2 mt-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {CATEGORIES.map((category) => {
                      const count =
                        category === "All Plans"
                          ? plans.length
                          : plans.filter((plan) => plan.tab === category).length;

                      if (category !== "All Plans" && count === 0) return null;

                      return (
                        <button
                          key={category}
                          type="button"
                          onClick={() => setActiveTab(category)}
                          className={`shrink-0 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition ${
                            activeTab === category
                              ? "bg-blue-600 border-blue-500 text-white"
                              : "border-slate-700 text-slate-400 hover:border-slate-500"
                          }`}
                        >
                          {category}
                          <span className="ml-2 opacity-70">{count}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Filters */}
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => setShowFilters((value) => !value)}
                      className="flex items-center gap-2 text-sm text-slate-300 hover:text-white"
                    >
                      <SlidersHorizontal size={16} />
                      Validity Filters
                      <ChevronDown
                        size={16}
                        className={showFilters ? "rotate-180" : ""}
                      />
                    </button>

                    {showFilters && (
                      <div className="mt-3 p-4 bg-[#0b1220] border border-slate-700 rounded-2xl">
                        <p className="text-xs text-slate-400 mb-3">
                          Select Validity
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {validityOptions.map((option) => (
                            <button
                              key={option.value}
                              type="button"
                              onClick={() => setValidity(option.value)}
                              className={`px-3 py-2 rounded-lg border text-xs ${
                                validity === option.value
                                  ? "bg-blue-600 border-blue-500 text-white"
                                  : "border-slate-700 text-slate-300"
                              }`}
                            >
                              {option.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {selectedPlan && (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl px-4 py-3">
                      <div>
                        <p className="text-xs text-emerald-300">
                          Selected Plan
                        </p>
                        <p className="font-bold mt-1">
                          ₹{selectedPlan.price} • {selectedPlan.validity} Days
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                          {selectedPlan.data}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPlan(null);
                          setAmount("");
                        }}
                        className="text-xs font-semibold text-red-300"
                      >
                        Clear Selection
                      </button>
                    </div>
                  )}

                  {plansNotice && (
                    <p className="mt-3 text-xs text-amber-400 leading-5">
                      {plansNotice}
                    </p>
                  )}

                  {/* Plan cards */}
                  {plansLoading ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-5">
                      {[1, 2, 3, 4].map((item) => (
                        <div
                          key={item}
                          className="h-48 rounded-2xl bg-[#0b1220] border border-slate-800 animate-pulse"
                        />
                      ))}
                    </div>
                  ) : filteredPlans.length === 0 ? (
                    <div className="text-center py-12 mt-5 bg-[#0b1220] rounded-2xl border border-slate-800">
                      <Search size={30} className="mx-auto text-slate-600 mb-3" />
                      <p className="text-slate-300 font-medium">
                        No plans found
                      </p>
                      <p className="text-slate-500 text-sm mt-2">
                        Try another category or clear your filters.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearch("");
                          setValidity("all");
                          setActiveTab("All Plans");
                        }}
                        className="mt-4 text-blue-400 text-sm font-semibold"
                      >
                        Clear Filters
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-5 max-h-[720px] overflow-y-auto pr-1">
                      {filteredPlans.map((plan) => {
                        const isSelected = selectedPlan?.id === plan.id;
                        const isExpanded = expandedId === plan.id;

                        return (
                          <div
                            key={plan.id}
                            className={`rounded-2xl border bg-[#0b1220] overflow-hidden transition ${
                              isSelected
                                ? "border-emerald-500 ring-2 ring-emerald-500/20"
                                : "border-slate-700 hover:border-slate-500"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-block max-w-[80%] bg-purple-800 text-white text-[11px] font-bold px-3 py-1.5 rounded-br-xl truncate">
                                {plan.badge}
                              </span>
                              {isSelected && (
                                <span className="text-emerald-400 text-xs font-bold pr-3">
                                  SELECTED
                                </span>
                              )}
                            </div>

                            <div className="p-4">
                              <div className="flex items-center justify-between gap-3">
                                <div>
                                  <p className="text-3xl font-extrabold">
                                    ₹{plan.price.toLocaleString("en-IN")}
                                  </p>
                                  <p className="text-xs text-slate-500 mt-1">
                                    Plan price
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p className="text-xs text-slate-400">
                                    Validity
                                  </p>
                                  <p className="font-bold mt-1">
                                    {plan.validity} Days
                                  </p>
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-3 mt-5">
                                <div className="bg-slate-800/60 rounded-xl p-3">
                                  <div className="flex items-center gap-2 text-slate-400 text-xs">
                                    <Wifi size={15} />
                                    Data
                                  </div>
                                  <p className="font-semibold text-sm mt-2">
                                    {plan.data}
                                  </p>
                                </div>
                                <div className="bg-slate-800/60 rounded-xl p-3">
                                  <div className="flex items-center gap-2 text-slate-400 text-xs">
                                    <Radio size={15} />
                                    Calls
                                  </div>
                                  <p className="font-semibold text-sm mt-2">
                                    {plan.calls}
                                  </p>
                                </div>
                                <div className="bg-slate-800/60 rounded-xl p-3 col-span-2">
                                  <div className="flex items-center gap-2 text-slate-400 text-xs">
                                    <CalendarDays size={15} />
                                    SMS Benefits
                                  </div>
                                  <p className="font-semibold text-sm mt-2">
                                    {plan.sms}
                                  </p>
                                </div>
                              </div>

                              <div className="flex flex-wrap gap-2 mt-4">
                                {plan.perks.map((perk, index) => (
                                  <span
                                    key={`${plan.id}-${perk}-${index}`}
                                    className="flex items-center gap-1.5 bg-slate-800 px-2.5 py-1.5 rounded-lg text-xs text-slate-300"
                                  >
                                    {perkIcon(perk)}
                                    {perk}
                                  </span>
                                ))}
                              </div>

                              {isExpanded && (
                                <div className="mt-4 border-t border-slate-700 pt-3">
                                  <p className="text-xs text-slate-400 leading-5">
                                    {plan.benefits || "No extra details available."}
                                  </p>
                                  <p className="text-xs text-slate-500 mt-2">
                                    Category: {plan.tab}
                                  </p>
                                </div>
                              )}

                              <div className="flex gap-2 mt-4">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedId(
                                      isExpanded ? null : plan.id
                                    )
                                  }
                                  className="flex-1 flex items-center justify-center gap-1.5 border border-slate-700 hover:border-slate-500 rounded-xl py-3 text-xs font-semibold text-slate-300"
                                >
                                  Details
                                  <ChevronDown
                                    size={15}
                                    className={
                                      isExpanded ? "rotate-180" : ""
                                    }
                                  />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => selectPlan(plan)}
                                  className={`flex-[1.5] rounded-xl py-3 text-xs font-bold transition ${
                                    isSelected
                                      ? "bg-emerald-600 text-white"
                                      : "bg-blue-600 hover:bg-blue-500 text-white"
                                  }`}
                                >
                                  {isSelected ? (
                                    "Selected ✓"
                                  ) : (
                                    `Select ₹${plan.price}`
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed py-4 rounded-2xl text-white font-bold text-lg shadow-lg transition"
                >
                  {loading ? (
                    <>
                      <RefreshCw size={21} className="animate-spin" />
                      Processing Demo Recharge...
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
                  Demo wallet transaction
                </div>
              </form>
            </div>
          </div>

          {/* Right Side */}
          <div className="space-y-6">
            <div className="bg-[#151f32] border border-slate-700/70 rounded-3xl p-6 shadow-xl xl:sticky xl:top-6">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Zap size={19} className="text-yellow-400" />
                Recharge Preview
              </h2>

              <div className="mt-6 space-y-5">
                <div className="flex justify-between gap-3">
                  <span className="text-slate-400 text-sm">Mobile</span>
                  <span className="font-semibold text-sm">
                    {mobile || "----------"}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-slate-400 text-sm">Operator</span>
                  <span className="font-semibold text-sm">{operator}</span>
                </div>

                {selectedPlan && (
                  <>
                    <div className="flex justify-between gap-3">
                      <span className="text-slate-400 text-sm">Plan</span>
                      <span className="font-semibold text-sm text-right">
                        {selectedPlan.badge}
                      </span>
                    </div>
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

                <div className="border-t border-slate-700 pt-4 flex justify-between gap-3">
                  <span className="text-slate-400 text-sm">
                    Estimated Balance
                  </span>
                  <span className="text-white font-bold">
                    ₹{formatMoney(Math.max(0, wallet - Number(amount || 0)))}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-500 mt-4 leading-5">
                Estimated balance only. Final wallet balance depends on the
                backend transaction response.
              </p>
            </div>

            <div className="bg-[#151f32] border border-slate-700/70 rounded-3xl p-6 shadow-xl">
              <h2 className="text-lg font-bold">Recharge Information</h2>

              <div className="mt-6 space-y-5">
                <div className="flex items-start gap-3">
                  <div className="bg-emerald-500/15 p-2 rounded-xl">
                    <Wallet className="text-emerald-400" size={20} />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Wallet Payment</p>
                    <p className="text-slate-400 text-xs mt-1">
                      Demo recharge amount is processed through your existing
                      backend.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="bg-blue-500/15 p-2 rounded-xl">
                    <ShieldCheck className="text-blue-400" size={20} />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Demo Processing</p>
                    <p className="text-slate-400 text-xs mt-1">
                      This does not send a real recharge request to the mobile
                      operator.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="bg-yellow-500/15 p-2 rounded-xl">
                    <Clock3 className="text-yellow-400" size={20} />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Recharge History</p>
                    <p className="text-slate-400 text-xs mt-1">
                      View submitted demo transactions in your history below.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* History */}
        <div className="bg-[#151f32] border border-slate-700/70 rounded-3xl p-5 sm:p-8 shadow-xl mt-7">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold flex items-center gap-3">
                <History className="text-blue-400" />
                Recent Recharges
              </h2>
              <p className="text-slate-400 text-sm mt-2">
                Your latest recharge transactions
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                const id = userId();
                if (id) fetchHistory(id);
              }}
              disabled={historyLoading}
              className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 px-4 py-2.5 rounded-xl text-sm transition disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={historyLoading ? "animate-spin" : ""}
              />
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
              <p className="text-slate-300 font-medium">
                No recharge history found
              </p>
              <p className="text-slate-500 text-sm mt-2">
                Your recharge transactions will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead>
                  <tr className="border-b border-slate-700 text-left">
                    <th className="py-4 px-3 text-slate-400 text-xs uppercase">
                      Mobile
                    </th>
                    <th className="py-4 px-3 text-slate-400 text-xs uppercase">
                      Operator
                    </th>
                    <th className="py-4 px-3 text-slate-400 text-xs uppercase">
                      Amount
                    </th>
                    <th className="py-4 px-3 text-slate-400 text-xs uppercase">
                      Status
                    </th>
                    <th className="py-4 px-3 text-slate-400 text-xs uppercase">
                      Transaction ID
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {history.map((item, index) => (
                    <tr
                      key={item._id || index}
                      className="border-b border-slate-800 hover:bg-slate-800/40 transition"
                    >
                      <td className="py-5 px-3 font-semibold">
                        {item.mobile}
                      </td>
                      <td className="px-3 text-slate-300">
                        {item.operator}
                      </td>
                      <td className="px-3 font-bold text-emerald-400">
                        ₹{item.amount}
                      </td>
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
