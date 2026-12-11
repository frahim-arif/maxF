"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  Settings,
  User,
  Bell,
  ShieldCheck,
  Globe,
  Smartphone,
  Mail,
  Lock,
  Save,
  RefreshCw,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Server,
  LogOut,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://maxpayb.onrender.com/api";

export default function AdminSettingsPage() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState("general");
  const [admin, setAdmin] = useState({
    name: "Administrator",
    email: "",
    role: "admin",
  });

  const [saved, setSaved] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [notifications, setNotifications] = useState({
    recharge: true,
    transactions: true,
    newUsers: true,
    system: true,
    email: true,
  });

  const [password, setPassword] = useState({
    current: "",
    newPassword: "",
    confirm: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    const adminData = localStorage.getItem("admin");

    if (!token || !adminData) {
      router.replace("/admin/login");
      return;
    }

    try {
      const parsed = JSON.parse(adminData);

      if (parsed.role !== "admin") {
        router.replace("/admin/login");
        return;
      }

      setAdmin({
        name: parsed.name || "Administrator",
        email: parsed.email || "",
        role: parsed.role || "admin",
      });
    } catch {
      router.replace("/admin/login");
      return;
    }

    // Load saved notification preferences
    try {
      const savedNotifications = localStorage.getItem(
        "maxpayAdminNotifications"
      );

      if (savedNotifications) {
        setNotifications((previous) => ({
          ...previous,
          ...JSON.parse(savedNotifications),
        }));
      }
    } catch (error) {
      console.error("Settings load error:", error);
    }
  }, []);

  const saveNotifications = () => {
    try {
      localStorage.setItem(
        "maxpayAdminNotifications",
        JSON.stringify(notifications)
      );

      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      alert("Settings save nahi ho sake.");
    }
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();

    if (!password.current || !password.newPassword || !password.confirm) {
      alert("Please fill all password fields.");
      return;
    }

    if (password.newPassword.length < 8) {
      alert("New password kam se kam 8 characters ka hona chahiye.");
      return;
    }

    if (password.newPassword !== password.confirm) {
      alert("New password aur confirm password match nahi karte.");
      return;
    }

    alert(
      "Password change API abhi connected nahi hai. Backend password endpoint connect karne ke baad ye feature activate hoga."
    );
  };

  const logout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("admin");
    router.replace("/admin/login");
  };

  const tabs = [
    { id: "general", label: "General", icon: Settings },
    { id: "profile", label: "Admin Profile", icon: User },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "security", label: "Security", icon: ShieldCheck },
    { id: "system", label: "System Info", icon: Server },
  ];

  const Toggle = ({ checked, onChange }) => (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative w-12 h-6 rounded-full transition-colors ${
        checked ? "bg-blue-600" : "bg-gray-300"
      }`}
      aria-pressed={checked}
    >
      <span
        className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${
          checked ? "left-7" : "left-1"
        }`}
      />
    </button>
  );

  const updateNotification = (key, value) => {
    setNotifications((previous) => ({
      ...previous,
      [key]: value,
    }));
    setSaved(false);
  };

  return (
    <main className="min-h-screen bg-[#f5f7fb] p-5 lg:p-9">
      <div className="max-w-[1500px] mx-auto">

        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-blue-600 text-xs font-bold tracking-[2px] uppercase">
              <Settings size={15} />
              Maxpay Management
            </div>

            <h1 className="text-2xl lg:text-3xl font-extrabold text-gray-900 mt-2">
              Settings
            </h1>

            <p className="text-sm text-gray-500 mt-2">
              Manage your admin account and platform preferences.
            </p>
          </div>

          <button
            onClick={logout}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 font-semibold text-sm transition"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>

        {/* SETTINGS LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6">

          {/* LEFT NAVIGATION */}
          <aside className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 h-fit">
            <p className="text-xs font-bold text-gray-400 tracking-wider px-3 py-3">
              SETTINGS MENU
            </p>

            <div className="space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold transition ${
                      active
                        ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                        : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <Icon size={19} />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* RIGHT CONTENT */}
          <section className="min-w-0">

            {/* GENERAL SETTINGS */}
            {activeTab === "general" && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <h2 className="text-lg font-bold text-gray-900">
                    General Settings
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Basic information about your platform.
                  </p>
                </div>

                <div className="p-6 space-y-6">
                  <div>
                    <label className="text-sm font-semibold text-gray-700">
                      Application Name
                    </label>
                    <input
                      value="Maxpay"
                      readOnly
                      className="mt-2 w-full border border-gray-200 rounded-xl px-4 py-3 bg-gray-50 text-gray-700 outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-700">
                      Application Description
                    </label>
                    <textarea
                      value="Maxpay Recharge and Financial Services Platform"
                      readOnly
                      rows={3}
                      className="mt-2 w-full border border-gray-200 rounded-xl px-4 py-3 bg-gray-50 text-gray-700 outline-none resize-none"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-700">
                      Platform Type
                    </label>
                    <input
                      value="Recharge, DMT & BBPS"
                      readOnly
                      className="mt-2 w-full border border-gray-200 rounded-xl px-4 py-3 bg-gray-50 text-gray-700 outline-none"
                    />
                  </div>

                  <div className="p-4 rounded-xl bg-blue-50 border border-blue-100 flex gap-3">
                    <Info className="text-blue-600 shrink-0" size={20} />
                    <p className="text-sm text-blue-800">
                      Basic platform details are currently displayed as
                      read-only. Editable settings can be connected to the
                      backend later.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ADMIN PROFILE */}
            {activeTab === "profile" && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <h2 className="text-lg font-bold text-gray-900">
                    Admin Profile
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Your current administrator account information.
                  </p>
                </div>

                <div className="p-6">
                  <div className="flex items-center gap-4 mb-8">
                    <div className="w-16 h-16 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-2xl font-bold">
                      {admin.name.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-gray-900">
                        {admin.name}
                      </h3>
                      <p className="text-sm text-gray-500">
                        Maxpay Administrator
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <label className="text-sm font-semibold text-gray-700">
                        Full Name
                      </label>
                      <div className="mt-2 flex items-center gap-3 border border-gray-200 rounded-xl px-4 py-3 bg-gray-50">
                        <User size={18} className="text-gray-400" />
                        <span className="text-gray-700 text-sm">
                          {admin.name}
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-gray-700">
                        Email Address
                      </label>
                      <div className="mt-2 flex items-center gap-3 border border-gray-200 rounded-xl px-4 py-3 bg-gray-50">
                        <Mail size={18} className="text-gray-400" />
                        <span className="text-gray-700 text-sm break-all">
                          {admin.email || "Email not available"}
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-gray-700">
                        Account Role
                      </label>
                      <div className="mt-2 flex items-center gap-3 border border-gray-200 rounded-xl px-4 py-3 bg-gray-50">
                        <ShieldCheck size={18} className="text-emerald-600" />
                        <span className="text-gray-700 text-sm capitalize">
                          {admin.role}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 p-4 rounded-xl bg-amber-50 border border-amber-100 text-sm text-amber-800">
                    Profile editing is not connected yet. These details are
                    read from your current admin login data.
                  </div>
                </div>
              </div>
            )}

            {/* NOTIFICATIONS */}
            {activeTab === "notifications" && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <h2 className="text-lg font-bold text-gray-900">
                    Notification Preferences
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Manage your preferred notification options.
                  </p>
                </div>

                <div className="p-6 space-y-1">
                  {[
                    {
                      key: "recharge",
                      title: "Recharge Notifications",
                      desc: "Recharge success, pending and failed alerts.",
                      icon: Smartphone,
                    },
                    {
                      key: "transactions",
                      title: "Transaction Notifications",
                      desc: "Important transaction activity alerts.",
                      icon: Bell,
                    },
                    {
                      key: "newUsers",
                      title: "New User Notifications",
                      desc: "Alerts when a new customer registers.",
                      icon: User,
                    },
                    {
                      key: "system",
                      title: "System Notifications",
                      desc: "Important platform and system alerts.",
                      icon: Settings,
                    },
                    {
                      key: "email",
                      title: "Email Notifications",
                      desc: "Email notification preference.",
                      icon: Mail,
                    },
                  ].map((item) => {
                    const Icon = item.icon;

                    return (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-4 py-5 border-b border-gray-100 last:border-0"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                            <Icon size={20} />
                          </div>

                          <div>
                            <h3 className="text-sm font-bold text-gray-800">
                              {item.title}
                            </h3>
                            <p className="text-xs text-gray-500 mt-1">
                              {item.desc}
                            </p>
                          </div>
                        </div>

                        <Toggle
                          checked={notifications[item.key]}
                          onChange={(value) =>
                            updateNotification(item.key, value)
                          }
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="p-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <p className="text-xs text-gray-400">
                    Preferences are saved in this browser.
                  </p>

                  <button
                    onClick={saveNotifications}
                    className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl text-sm font-semibold transition"
                  >
                    {saved ? <CheckCircle2 size={17} /> : <Save size={17} />}
                    {saved ? "Saved Successfully" : "Save Preferences"}
                  </button>
                </div>
              </div>
            )}

            {/* SECURITY */}
            {activeTab === "security" && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <h2 className="text-lg font-bold text-gray-900">
                    Security Settings
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Password and account security.
                  </p>
                </div>

                <form onSubmit={handlePasswordSubmit} className="p-6">
                  <div className="p-4 rounded-xl bg-blue-50 border border-blue-100 flex gap-3 mb-7">
                    <ShieldCheck size={21} className="text-blue-600 shrink-0" />
                    <p className="text-sm text-blue-800">
                      Never share your admin password or authentication token
                      with anyone.
                    </p>
                  </div>

                  <div className="space-y-5">
                    {[
                      {
                        key: "current",
                        label: "Current Password",
                      },
                      {
                        key: "newPassword",
                        label: "New Password",
                      },
                      {
                        key: "confirm",
                        label: "Confirm New Password",
                      },
                    ].map((field) => (
                      <div key={field.key}>
                        <label className="text-sm font-semibold text-gray-700">
                          {field.label}
                        </label>

                        <div className="relative mt-2">
                          <Lock
                            size={18}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                          />

                          <input
                            type={showPassword ? "text" : "password"}
                            value={password[field.key]}
                            onChange={(e) =>
                              setPassword((previous) => ({
                                ...previous,
                                [field.key]: e.target.value,
                              }))
                            }
                            className="w-full border border-gray-200 rounded-xl pl-11 pr-12 py-3 outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 text-gray-800"
                            placeholder={`Enter ${field.label.toLowerCase()}`}
                            required
                          />

                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                          >
                            {showPassword ? (
                              <EyeOff size={18} />
                            ) : (
                              <Eye size={18} />
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="submit"
                    className="mt-7 flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl text-sm font-semibold transition"
                  >
                    <Lock size={17} />
                    Change Password
                  </button>

                  <p className="text-xs text-gray-400 mt-4">
                    Password update is pending backend API integration.
                  </p>
                </form>
              </div>
            )}

            {/* SYSTEM INFORMATION */}
            {activeTab === "system" && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <h2 className="text-lg font-bold text-gray-900">
                    System Information
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Current application configuration.
                  </p>
                </div>

                <div className="p-6 space-y-5">
                  {[
                    {
                      label: "Application",
                      value: "Maxpay",
                      icon: Globe,
                    },
                    {
                      label: "Platform",
                      value: "Recharge, DMT & BBPS",
                      icon: Smartphone,
                    },
                    {
                      label: "Backend API",
                      value: API_URL,
                      icon: Server,
                    },
                    {
                      label: "Admin Role",
                      value: admin.role,
                      icon: ShieldCheck,
                    },
                  ].map((item) => {
                    const Icon = item.icon;

                    return (
                      <div
                        key={item.label}
                        className="flex items-start gap-4 p-4 rounded-xl bg-gray-50 border border-gray-100"
                      >
                        <div className="w-10 h-10 rounded-xl bg-white text-blue-600 flex items-center justify-center shrink-0">
                          <Icon size={20} />
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs text-gray-500 font-medium">
                            {item.label}
                          </p>
                          <p className="text-sm text-gray-800 font-semibold mt-1 break-all">
                            {item.value}
                          </p>
                        </div>
                      </div>
                    );
                  })}

                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center gap-3">
                    <CheckCircle2 className="text-emerald-600" size={21} />
                    <div>
                      <p className="text-sm font-bold text-emerald-800">
                        Admin Interface Loaded
                      </p>
                      <p className="text-xs text-emerald-700 mt-1">
                        Your settings interface is ready.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </section>
        </div>

        {/* FOOTER */}
        <div className="py-7 text-center text-xs text-gray-400">
          © 2026 Maxpay. All rights reserved.
        </div>

      </div>
    </main>
  );
}