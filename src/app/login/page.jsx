
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleEmailLogin = async (e) => {
    e.preventDefault();

    const email = formData.email.trim().toLowerCase();

    if (!email || !formData.password) {
      alert("Please enter email and password");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email,
        password: formData.password,
      });

      if (!response.data.success || !response.data.token) {
        alert(response.data.message || "Login failed");
        return;
      }

      localStorage.setItem("token", response.data.token);
      localStorage.setItem(
        "user",
        JSON.stringify(response.data.user)
      );

      alert("Login Successful!");
      router.push("/dashboard");
    } catch (error) {
      alert(
        error.response?.data?.message || "Login Failed"
      );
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
            M
          </div>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold text-center text-white">
          Welcome Back
        </h1>

        <p className="text-center text-slate-400 mt-3 text-sm">
          Login to your MaxPay account
        </p>

        <form
          onSubmit={handleEmailLogin}
          className="mt-8 space-y-5"
        >

          <div>
            <label className="block text-slate-200 mb-2 font-medium">
              Email Address
            </label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your registered email"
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
            className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-lg shadow-lg shadow-blue-900/30 transition disabled:opacity-50"
          >
            {loading ? "Please wait..." : "Login"}
          </button>

        </form>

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
