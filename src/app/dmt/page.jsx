
"use client";

import { useState } from "react";

import {
  User,
  Landmark,
  IndianRupee,
  Send,
  ShieldCheck,
  Clock,
  Receipt,
  CheckCircle2,
  Menu,
  X,
} from "lucide-react";

import Sidebar from "../../Components/Sidebar";

export default function DmtPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <main className="min-h-screen flex bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800">

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
          fixed lg:sticky top-0 left-0 z-50 h-screen
          transition-transform duration-300
          ${
            sidebarOpen
              ? "translate-x-0"
              : "-translate-x-full lg:translate-x-0"
          }
        `}
      >
        <Sidebar />
      </div>

      {/* Main Content */}
      <section className="flex-1 min-w-0 p-3 sm:p-5 lg:p-8 overflow-x-hidden">

        {/* Topbar */}
        <div className="glass border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex items-center gap-3 shadow-xl">

          <button
            className="lg:hidden shrink-0 text-white bg-white/10 hover:bg-white/20 p-2 rounded-xl"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Open sidebar"
          >
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl lg:text-4xl font-bold text-white">
              Domestic Money Transfer
            </h1>

            <p className="text-gray-400 mt-1 text-xs sm:text-sm lg:text-base">
              Send money to any bank account
            </p>
          </div>
        </div>

        {/* Hero */}
        <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-700 rounded-2xl sm:rounded-3xl lg:rounded-[35px] p-5 sm:p-7 lg:p-10 mt-5 sm:mt-8 shadow-2xl">

          <div className="absolute -top-20 -right-20 w-60 sm:w-80 h-60 sm:h-80 bg-white/10 rounded-full blur-3xl" />

          <div className="relative z-10 grid lg:grid-cols-2 gap-7 lg:gap-8 items-center">

            <div>
              <h2 className="text-2xl sm:text-3xl lg:text-5xl font-extrabold text-white leading-tight">
                Fast & Secure DMT Service
              </h2>

              <p className="text-blue-100 mt-3 sm:mt-4 text-sm sm:text-base lg:text-lg leading-relaxed">
                Customer ke bank account me paisa transfer karne ke liye
                sender aur beneficiary details enter karein.
              </p>
            </div>

            {/* Feature Cards */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4">

              <div className="bg-white/10 border border-white/10 rounded-xl sm:rounded-2xl p-3 sm:p-5 text-center text-white">
                <Clock className="mx-auto mb-2 sm:mb-3" size={22} />
                <h3 className="text-lg sm:text-2xl font-black">24×7</h3>
                <p className="text-blue-100 text-[10px] sm:text-sm">
                  Service
                </p>
              </div>

              <div className="bg-white/10 border border-white/10 rounded-xl sm:rounded-2xl p-3 sm:p-5 text-center text-white">
                <ShieldCheck className="mx-auto mb-2 sm:mb-3" size={22} />
                <h3 className="text-lg sm:text-2xl font-black">Safe</h3>
                <p className="text-blue-100 text-[10px] sm:text-sm">
                  Transfer
                </p>
              </div>

              <div className="bg-white/10 border border-white/10 rounded-xl sm:rounded-2xl p-3 sm:p-5 text-center text-white">
                <Receipt className="mx-auto mb-2 sm:mb-3" size={22} />
                <h3 className="text-lg sm:text-2xl font-black">Live</h3>
                <p className="text-blue-100 text-[10px] sm:text-sm">
                  Receipt
                </p>
              </div>

            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-7 lg:gap-8 mt-5 sm:mt-8">

          {/* Transfer Form */}
          <div className="lg:col-span-2 glass border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 shadow-2xl min-w-0">

            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Transfer Money
            </h2>

            <p className="text-gray-400 mt-2 text-sm sm:text-base">
              Sender aur beneficiary details enter karein.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 mt-6 sm:mt-8">

              {/* Sender Mobile */}
              <div className="sm:col-span-2">
                <label className="text-gray-300 text-sm sm:text-base font-medium">
                  Sender Mobile Number
                </label>

                <div className="mt-2 flex items-center bg-white/5 border border-white/10 rounded-xl sm:rounded-2xl px-3 sm:px-4 focus-within:border-blue-500 transition">
                  <User className="text-gray-400 shrink-0" size={20} />

                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="Enter 10 digit mobile number"
                    className="bg-transparent min-w-0 w-full p-3 sm:p-4 text-white text-sm sm:text-base outline-none placeholder:text-gray-500"
                  />
                </div>
              </div>

              {/* Beneficiary Name */}
              <div className="sm:col-span-2">
                <label className="text-gray-300 text-sm sm:text-base font-medium">
                  Beneficiary Name
                </label>

                <div className="mt-2 flex items-center bg-white/5 border border-white/10 rounded-xl sm:rounded-2xl px-3 sm:px-4 focus-within:border-blue-500 transition">
                  <User className="text-gray-400 shrink-0" size={20} />

                  <input
                    type="text"
                    placeholder="Enter beneficiary name"
                    className="bg-transparent min-w-0 w-full p-3 sm:p-4 text-white text-sm sm:text-base outline-none placeholder:text-gray-500"
                  />
                </div>
              </div>

              {/* Account Number */}
              <div className="sm:col-span-2">
                <label className="text-gray-300 text-sm sm:text-base font-medium">
                  Beneficiary Account Number
                </label>

                <div className="mt-2 flex items-center bg-white/5 border border-white/10 rounded-xl sm:rounded-2xl px-3 sm:px-4 focus-within:border-blue-500 transition">
                  <Landmark className="text-gray-400 shrink-0" size={20} />

                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="Enter bank account number"
                    className="bg-transparent min-w-0 w-full p-3 sm:p-4 text-white text-sm sm:text-base outline-none placeholder:text-gray-500"
                  />
                </div>
              </div>

              {/* IFSC */}
              <div className="sm:col-span-1">
                <label className="text-gray-300 text-sm sm:text-base font-medium">
                  IFSC Code
                </label>

                <div className="mt-2 flex items-center bg-white/5 border border-white/10 rounded-xl sm:rounded-2xl px-3 sm:px-4 focus-within:border-blue-500 transition">
                  <Landmark className="text-gray-400 shrink-0" size={20} />

                  <input
                    type="text"
                    placeholder="SBIN0001234"
                    maxLength={11}
                    className="bg-transparent min-w-0 w-full p-3 sm:p-4 text-white text-sm sm:text-base outline-none uppercase placeholder:text-gray-500"
                  />
                </div>
              </div>

              {/* Amount */}
              <div className="sm:col-span-1">
                <label className="text-gray-300 text-sm sm:text-base font-medium">
                  Amount
                </label>

                <div className="mt-2 flex items-center bg-white/5 border border-white/10 rounded-xl sm:rounded-2xl px-3 sm:px-4 focus-within:border-blue-500 transition">
                  <IndianRupee className="text-gray-400 shrink-0" size={20} />

                  <input
                    type="number"
                    min="1"
                    placeholder="Enter amount"
                    className="bg-transparent min-w-0 w-full p-3 sm:p-4 text-white text-sm sm:text-base outline-none placeholder:text-gray-500"
                  />
                </div>
              </div>

              {/* Submit */}
              <div className="sm:col-span-2 pt-1">
                <button
                  type="button"
                  className="w-full bg-blue-600 hover:bg-blue-700 active:scale-[0.99] transition py-3.5 sm:py-4 rounded-xl sm:rounded-2xl text-white font-bold flex items-center justify-center gap-2 shadow-lg text-sm sm:text-base"
                >
                  <Send size={19} />
                  Transfer Money
                </button>

                <p className="text-gray-500 text-xs text-center mt-3">
                  Transfer functionality will work after DMT API integration.
                </p>
              </div>

            </div>
          </div>

          {/* Right Information Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 sm:gap-5 lg:gap-6">

            {/* DMT Process */}
            <div className="bg-blue-600 rounded-2xl sm:rounded-3xl p-5 sm:p-6 text-white shadow-xl">

              <h3 className="text-xl sm:text-2xl font-bold">
                DMT Process
              </h3>

              <div className="mt-5 space-y-4">

                <div className="flex gap-3 items-start">
                  <CheckCircle2 className="text-green-300 shrink-0" size={21} />
                  <p className="text-sm sm:text-base">
                    Sender mobile verify karein
                  </p>
                </div>

                <div className="flex gap-3 items-start">
                  <CheckCircle2 className="text-green-300 shrink-0" size={21} />
                  <p className="text-sm sm:text-base">
                    Beneficiary details add karein
                  </p>
                </div>

                <div className="flex gap-3 items-start">
                  <CheckCircle2 className="text-green-300 shrink-0" size={21} />
                  <p className="text-sm sm:text-base">
                    Amount enter karke transfer karein
                  </p>
                </div>

              </div>
            </div>

            {/* Secure Transfer */}
            <div className="glass border border-white/10 rounded-2xl sm:rounded-3xl p-5 sm:p-6 text-white">

              <ShieldCheck className="text-green-400 mb-3" size={27} />

              <h3 className="text-xl sm:text-2xl font-bold">
                Secure Transfer
              </h3>

              <p className="mt-3 text-gray-400 text-sm sm:text-base leading-relaxed">
                Wallet balance se transaction hoga aur successful payment
                ke liye receipt generate hogi.
              </p>
            </div>

            {/* API Ready */}
            <div className="glass border border-white/10 rounded-2xl sm:rounded-3xl p-5 sm:p-6 text-white sm:col-span-2 lg:col-span-1">

              <Receipt className="text-blue-400 mb-3" size={27} />

              <h3 className="text-xl sm:text-2xl font-bold">
                API Ready
              </h3>

              <p className="mt-3 text-gray-400 text-sm sm:text-base leading-relaxed">
                Ye form baad me DMT provider API ke sender, beneficiary aur
                money transfer flow se connect hoga.
              </p>
            </div>

          </div>
        </div>

        <p className="text-center text-gray-600 text-xs mt-6">
          Maxpay · Domestic Money Transfer
        </p>

      </section>
    </main>
  );
}
