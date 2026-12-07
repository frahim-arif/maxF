
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");

  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async (e) => {
    e.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();

    if (name.trim().length < 2) {
      alert("Please enter your full name");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      alert("Enter a valid email address");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/send-otp", {
        email: normalizedEmail,
        purpose: "register",
      });

      if (response.data.success) {
        setEmail(normalizedEmail);
        setOtpSent(true);
        alert("OTP sent successfully. Please check your email.");
      }
    } catch (error) {
      alert(
        error.response?.data?.message || "Unable to send OTP"
      );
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
        name: name.trim(),
      });

      if (response.data.success) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem(
          "user",
          JSON.stringify(response.data.user)
        );

        alert("Registration successful!");
        router.push("/dashboard");
      }
    } catch (error) {
      alert(
        error.response?.data?.message || "OTP verification failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-10 bg-slate-50">
      <div className="w-full max-w-md rounded-2xl shadow-lg p-8 bg-white">

        <h1 className="text-3xl font-bold text-center text-blue-600">
          Create Account
        </h1>

        <p className="text-center text-gray-500 mt-2">
          Register with your email address
        </p>

        <form
          onSubmit={otpSent ? handleVerifyOTP : handleSendOTP}
          className="mt-8 space-y-5"
        >
          <div>
            <label className="block mb-2 font-medium">
              Full Name
            </label>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              disabled={otpSent || loading}
              required
              minLength={2}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Email Address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              autoComplete="email"
              disabled={otpSent || loading}
              required
              className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            />
          </div>

          {otpSent && (
            <div>
              <label className="block mb-2 font-medium">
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
                className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />

              <p className="text-sm text-gray-500 mt-2">
                OTP is valid for 5 minutes. Check your inbox and spam folder.
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-xl text-lg font-semibold hover:bg-blue-700 transition disabled:opacity-60"
          >
            {loading
              ? "Please wait..."
              : otpSent
              ? "Verify OTP & Register"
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
              className="w-full border border-gray-300 py-3 rounded-xl font-medium disabled:opacity-60"
            >
              Change Email Address
            </button>
          )}
        </form>

        <p className="text-center text-gray-500 mt-6">
          Already have an account?
          <Link
            href="/login"
            className="text-blue-600 font-medium ml-1"
          >
            Login
          </Link>
        </p>

      </div>
    </main>
  );
}
