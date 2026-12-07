
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();

  const [mode, setMode] = useState("otp");
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      alert("Enter a valid email address");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/send-otp", {
        email: normalizedEmail,
        purpose: "login",
      });

      if (response.data.success) {
        setEmail(normalizedEmail);
        setOtpSent(true);
        alert("OTP sent successfully. Please check your email.");
      }
    } catch (error) {
      alert(error.response?.data?.message || "Unable to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();

    if (!/^\d{6}$/.test(otp)) {
      alert("Enter valid 6-digit OTP");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/verify-otp", {
        email: email.trim().toLowerCase(),
        otp,
      });

      if (response.data.success) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));

        alert("Login Successful!");
        router.push("/dashboard");
      }
    } catch (error) {
      alert(error.response?.data?.message || "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      alert("Login Successful!");
      router.push("/dashboard");
    } catch (error) {
      alert(error.response?.data?.message || "Login Failed");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-4 text-white placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition";

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12 bg-slate-950 relative overflow-hidden">

      <div className="absolute top-0 left-0 w-80 h-80 bg-blue-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-7 sm:p-9 shadow-2xl">

        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-700 flex items-center justify-center text-4xl font-bold text-white shadow-xl shadow-blue-900/40">
            R
          </div>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold text-center text-white">
          Welcome Back
        </h1>

        <p className="text-center text-slate-400 mt-3 text-sm">
          Login to your MaxPay account
        </p>

        <div className="grid grid-cols-2 gap-2 mt-8 bg-slate-800 p-1.5 rounded-xl">

          <button
            type="button"
            onClick={() => {
              setMode("otp");
              setOtpSent(false);
              setOtp("");
            }}
            className={`py-3 rounded-lg font-semibold transition ${
              mode === "otp"
                ? "bg-blue-600 text-white shadow-lg"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Email OTP
          </button>

          <button
            type="button"
            onClick={() => setMode("email")}
            className={`py-3 rounded-lg font-semibold transition ${
              mode === "email"
                ? "bg-blue-600 text-white shadow-lg"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Email Login
          </button>

        </div>

        {mode === "otp" && (
          <form
            onSubmit={otpSent ? handleVerifyOTP : handleSendOTP}
            className="mt-8 space-y-5"
          >

            <div>
              <label className="block text-slate-200 mb-2 font-medium">
                Email Address
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={otpSent || loading}
                placeholder="Enter your registered email"
                autoComplete="email"
                required
                className={`${inputClass} disabled:opacity-60`}
              />
            </div>

            {otpSent && (
              <div>
                <label className="block text-slate-200 mb-2 font-medium">
                  Enter 6-Digit OTP
                </label>

                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="Enter OTP received by email"
                  autoComplete="one-time-code"
                  required
                  className={inputClass}
                />

                <p className="text-xs text-slate-500 mt-2">
                  OTP is valid for 5 minutes. Check your inbox and spam folder.
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-lg shadow-lg shadow-blue-900/30 transition disabled:opacity-50"
            >
              {loading
                ? "Please wait..."
                : otpSent
                ? "Verify OTP & Login"
                : "Send Email OTP"}
            </button>

            {otpSent && (
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setOtpSent(false);
                  setOtp("");
                }}
                className="w-full py-3 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800 transition"
              >
                Change Email Address
              </button>
            )}

          </form>
        )}

        {mode === "email" && (
          <form onSubmit={handleEmailLogin} className="mt-8 space-y-5">

            <div>
              <label className="block text-slate-200 mb-2 font-medium">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                autoComplete="username"
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-slate-200 mb-2 font-medium">
                Password
              </label>

              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-lg shadow-lg transition disabled:opacity-50"
            >
              {loading ? "Please wait..." : "Login"}
            </button>

          </form>
        )}

        <div className="flex items-center gap-4 my-8">
          <div className="flex-1 h-px bg-slate-700" />
          <span className="text-slate-500 text-sm">OR</span>
          <div className="flex-1 h-px bg-slate-700" />
        </div>

        <p className="text-center text-slate-400 text-sm">
          Don&apos;t have an account?

          <Link
            href="/register"
            className="text-blue-400 ml-2 font-bold hover:text-blue-300 transition"
          >
            Register
          </Link>
        </p>

      </div>
    </main>
  );
}
