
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
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Server,
  LogOut,
  Loader2,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://maxpayb.onrender.com/api";

const defaultNotifications = {
  recharge: true,
  transactions: true,
  newUsers: true,
  system: true,
  email: true,
};

export default function AdminSettingsPage() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState("general");

  const [admin, setAdmin] = useState({
    name: "Administrator",
    email: "",
    role: "admin",
  });

  const [profile, setProfile] = useState({
    name: "",
    email: "",
  });

  const [password, setPassword] = useState({
    current: "",
    newPassword: "",
    confirm: "",
  });

  const [notifications, setNotifications] = useState(
    defaultNotifications
  );

  const [showPassword, setShowPassword] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState({
    type: "",
    text: "",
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

      const adminInfo = {
        name: parsed.name || "Administrator",
        email: parsed.email || "",
        role: parsed.role || "admin",
      };

      setAdmin(adminInfo);

      setProfile({
        name: adminInfo.name,
        email: adminInfo.email,
      });
    } catch {
      router.replace("/admin/login");
      return;
    }

    try {
      const stored = localStorage.getItem(
        "maxpayAdminNotifications"
      );

      if (stored) {
        setNotifications({
          ...defaultNotifications,
          ...JSON.parse(stored),
        });
      }
    } catch (error) {
      console.error("Notification load error:", error);
    }
  }, [router]);

  const getToken = () => {
    const token = localStorage.getItem("adminToken");

    if (!token) {
      router.replace("/admin/login");
      throw new Error("Admin session expired. Please login again.");
    }

    return token;
  };

  const apiRequest = async (url, options = {}) => {
    const token = getToken();

    const response = await fetch(`${API_URL}${url}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Request failed.");
    }

    return data;
  };

  // UPDATE ADMIN PROFILE
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    const name = profile.name.trim();
    const email = profile.email.trim().toLowerCase();

    if (!name || !email) {
      setMessage({
        type: "error",
        text: "Name aur email dono required hain.",
      });
      return;
    }

    try {
      setProfileLoading(true);

      const data = await apiRequest("/admin/profile", {
        method: "PUT",
        body: JSON.stringify({ name, email }),
      });

      const updatedAdmin = {
        ...admin,
        name: data.admin.name,
        email: data.admin.email,
        role: data.admin.role,
      };

      setAdmin(updatedAdmin);

      setProfile({
        name: updatedAdmin.name,
        email: updatedAdmin.email,
      });

      localStorage.setItem(
        "admin",
        JSON.stringify({
          ...JSON.parse(localStorage.getItem("admin") || "{}"),
          ...updatedAdmin,
        })
      );

      setMessage({
        type: "success",
        text: data.message || "Admin profile updated successfully.",
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message,
      });
    } finally {
      setProfileLoading(false);
    }
  };

  // CHANGE ADMIN PASSWORD
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    if (
      !password.current ||
      !password.newPassword ||
      !password.confirm
    ) {
      setMessage({
        type: "error",
        text: "Please fill all password fields.",
      });
      return;
    }

    if (password.newPassword.length < 8) {
      setMessage({
        type: "error",
        text: "New password minimum 8 characters ka hona chahiye.",
      });
      return;
    }

    if (password.newPassword !== password.confirm) {
      setMessage({
        type: "error",
        text: "New password aur confirm password match nahi karte.",
      });
      return;
    }

    try {
      setPasswordLoading(true);

      const data = await apiRequest("/admin/reset-password", {
        method: "POST",
        body: JSON.stringify({
          currentPassword: password.current,
          newPassword: password.newPassword,
        }),
      });

      setPassword({
        current: "",
        newPassword: "",
        confirm: "",
      });

      setMessage({
        type: "success",
        text: data.message || "Password changed successfully.",
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message,
      });
    } finally {
      setPasswordLoading(false);
    }
  };

  // SAVE NOTIFICATION SETTINGS
  const saveNotifications = () => {
    try {
      localStorage.setItem(
        "maxpayAdminNotifications",
        JSON.stringify(notifications)
      );

      setSaved(true);
      setMessage({
        type: "success",
        text: "Notification preferences saved.",
      });

      setTimeout(() => setSaved(false), 2500);
    } catch {
      setMessage({
        type: "error",
        text: "Settings save nahi ho sake.",
      });
    }
  };

  const updateNotification = (key, value) => {
    setNotifications((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSaved(false);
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

  const notificationItems = [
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

  const PasswordField = ({ field, label }) => (
    <div>
      <label className="text-sm font-semibold text-gray-700">
        {label}
      </label>

      <div className="relative mt-2">
        <Lock
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          type={showPassword ? "text" : "password"}
          value={password[field]}
          onChange={(e) =>
            setPassword((previous) => ({
              ...previous,
              [field]: e.target.value,
            }))
          }
          className="w-full border border-gray-200 rounded-xl pl-11 pr-12 py-3 outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 text-gray-800"
          placeholder={`Enter ${label.toLowerCase()}`}
          autoComplete="new-password"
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
  );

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

        {/* MESSAGE */}
        {message.text && (
          <div
            className={`mb-6 p-4 rounded-xl text-sm font-medium ${
              message.type === "success"
                ? "bg-green-50 border border-green-200 text-green-700"
                : "bg-red-50 border border-red-200 text-red-700"
            }`}
          >
            {message.text}
          </div>
        )}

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
                    onClick={() => {
                      setActiveTab(tab.id);
                      setMessage({ type: "", text: "" });
                    }}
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

            {/* GENERAL */}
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
                      Platform details are currently read-only.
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
                    Update your admin name and login email.
                  </p>
                </div>

                <form
                  onSubmit={handleProfileSubmit}
                  className="p-6"
                >
                  <div className="flex items-center gap-4 mb-8">
                    <div className="w-16 h-16 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-2xl font-bold">
                      {(profile.name || "A").charAt(0).toUpperCase()}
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

                      <div className="mt-2 relative">
                        <User
                          size={18}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                          type="text"
                          value={profile.name}
                          onChange={(e) =>
                            setProfile((previous) => ({
                              ...previous,
                              name: e.target.value,
                            }))
                          }
                          required
                          className="w-full border border-gray-200 rounded-xl pl-11 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 text-gray-800"
                          placeholder="Enter admin name"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-gray-700">
                        Email / Login Username
                      </label>

                      <div className="mt-2 relative">
                        <Mail
                          size={18}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                          type="email"
                          value={profile.email}
                          onChange={(e) =>
                            setProfile((previous) => ({
                              ...previous,
                              email: e.target.value,
                            }))
                          }
                          required
                          className="w-full border border-gray-200 rounded-xl pl-11 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 text-gray-800"
                          placeholder="Enter admin email"
                        />
                      </div>

                      <p className="text-xs text-gray-400 mt-2">
                        Email change hone ke baad next login mein new email use karein.
                      </p>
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

                  <button
                    type="submit"
                    disabled={profileLoading}
                    className="mt-7 flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-6 py-3 rounded-xl text-sm font-semibold transition"
                  >
                    {profileLoading ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : (
                      <Save size={17} />
                    )}
                    {profileLoading ? "Saving..." : "Save Profile"}
                  </button>
                </form>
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
                  {notificationItems.map((item) => {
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
                    {saved ? (
                      <CheckCircle2 size={17} />
                    ) : (
                      <Save size={17} />
                    )}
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
                    Change your administrator password.
                  </p>
                </div>

                <form
                  onSubmit={handlePasswordSubmit}
                  className="p-6"
                >
                  <div className="p-4 rounded-xl bg-blue-50 border border-blue-100 flex gap-3 mb-7">
                    <ShieldCheck size={21} className="text-blue-600 shrink-0" />
                    <p className="text-sm text-blue-800">
                      Your current password is verified before changing it.
                      Never share your password or authentication token.
                    </p>
                  </div>

                  <div className="space-y-5">
                    <PasswordField
                      field="current"
                      label="Current Password"
                    />

                    <PasswordField
                      field="newPassword"
                      label="New Password"
                    />

                    <PasswordField
                      field="confirm"
                      label="Confirm New Password"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={passwordLoading}
                    className="mt-7 flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-6 py-3 rounded-xl text-sm font-semibold transition"
                  >
                    {passwordLoading ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : (
                      <Lock size={17} />
                    )}
                    {passwordLoading ? "Updating..." : "Change Password"}
                  </button>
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

        <div className="py-7 text-center text-xs text-gray-400">
          © 2026 Maxpay. All rights reserved.
        </div>
      </div>
    </main>
  );
}
