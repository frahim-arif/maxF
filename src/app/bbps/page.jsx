
"use client";

import { useState } from "react";
import Link from "next/link";

import {
  Zap,
  Tv,
  Wifi,
  Smartphone,
  ArrowRight,
  Menu,
  Receipt,
  ShieldCheck,
  Clock,
  X,
} from "lucide-react";

import Sidebar from "../../Components/Sidebar";

export default function BbpsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const services = [
    {
      title: "Electricity Bill",
      desc: "Pay electricity bills instantly.",
      icon: <Zap size={30} />,
      href: "/bbps/pay",
      color: "from-yellow-500 to-orange-500",
    },
    {
      title: "DTH Recharge",
      desc: "Recharge Tata Play and Airtel DTH.",
      icon: <Tv size={30} />,
      href: "/bbps/pay",
      color: "from-pink-500 to-rose-500",
    },
    {
      title: "Broadband",
      desc: "Pay broadband and internet bills.",
      icon: <Wifi size={30} />,
      href: "/bbps/pay",
      color: "from-blue-500 to-cyan-500",
    },
    {
      title: "Mobile Recharge",
      desc: "Browse recharge plans instantly.",
      icon: <Smartphone size={30} />,
      href: "/bbps/plans",
      color: "from-green-500 to-emerald-500",
    },
  ];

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
      <section className="flex-1 min-w-0 overflow-x-hidden p-3 sm:p-5 lg:p-8">

        {/* Topbar */}
        <div className="glass border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex items-center gap-3 sm:gap-4 shadow-xl">

          <button
            className="lg:hidden shrink-0 text-white bg-white/10 hover:bg-white/20 p-2 rounded-xl transition"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Open sidebar"
          >
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl lg:text-4xl font-bold text-white">
              BBPS Services
            </h1>

            <p className="text-gray-400 mt-1 text-xs sm:text-sm lg:text-base">
              Bharat Bill Payment System
            </p>
          </div>
        </div>

        {/* Hero */}
        <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-700 rounded-2xl sm:rounded-3xl lg:rounded-[35px] p-5 sm:p-7 lg:p-10 mt-5 sm:mt-8 shadow-2xl">

          <div className="absolute -top-20 -right-20 w-60 sm:w-80 h-60 sm:h-80 bg-white/10 rounded-full blur-3xl" />

          <div className="relative z-10 grid lg:grid-cols-2 gap-7 lg:gap-8 items-center">

            <div>
              <h2 className="text-2xl sm:text-3xl lg:text-5xl font-extrabold text-white leading-tight">
                Pay Bills Instantly
              </h2>

              <p className="text-blue-100 mt-3 sm:mt-5 text-sm sm:text-base lg:text-lg leading-relaxed">
                Electricity, DTH, Broadband aur Mobile Recharge ek hi
                platform se manage karein.
              </p>
            </div>

            {/* Features */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4">

              <div className="bg-white/10 border border-white/10 rounded-xl sm:rounded-2xl p-3 sm:p-5 text-center text-white">
                <Clock className="mx-auto mb-2 sm:mb-3" size={22} />

                <h3 className="text-lg sm:text-2xl font-black">
                  24×7
                </h3>

                <p className="text-blue-100 text-[10px] sm:text-sm">
                  Service
                </p>
              </div>

              <div className="bg-white/10 border border-white/10 rounded-xl sm:rounded-2xl p-3 sm:p-5 text-center text-white">
                <ShieldCheck className="mx-auto mb-2 sm:mb-3" size={22} />

                <h3 className="text-lg sm:text-2xl font-black">
                  Secure
                </h3>

                <p className="text-blue-100 text-[10px] sm:text-sm">
                  Payment
                </p>
              </div>

              <div className="bg-white/10 border border-white/10 rounded-xl sm:rounded-2xl p-3 sm:p-5 text-center text-white">
                <Receipt className="mx-auto mb-2 sm:mb-3" size={22} />

                <h3 className="text-lg sm:text-2xl font-black">
                  Live
                </h3>

                <p className="text-blue-100 text-[10px] sm:text-sm">
                  Receipt
                </p>
              </div>

            </div>
          </div>
        </div>

        {/* Services Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mt-7 sm:mt-8 mb-4 sm:mb-5">

          <div>
            <h2 className="text-white text-xl sm:text-2xl font-bold">
              Available Services
            </h2>

            <p className="text-gray-400 text-xs sm:text-sm mt-1">
              Select a service to continue
            </p>
          </div>

          <span className="text-blue-400 text-xs sm:text-sm font-medium">
            {services.length} Services Available
          </span>
        </div>

        {/* Service Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">

          {services.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className="glass border border-white/10 rounded-2xl sm:rounded-3xl p-5 sm:p-6 lg:p-7 hover:bg-white/10 hover:border-blue-400/40 transition-all duration-300 group active:scale-[0.98]"
            >

              <div
                className={`
                  w-14 h-14 sm:w-16 sm:h-16 lg:w-20 lg:h-20
                  rounded-xl sm:rounded-2xl lg:rounded-3xl
                  bg-gradient-to-r ${item.color}
                  flex items-center justify-center text-white shadow-lg
                  group-hover:scale-105 transition-transform
                `}
              >
                {item.icon}
              </div>

              <h3 className="text-white text-xl sm:text-2xl font-bold mt-5 sm:mt-7">
                {item.title}
              </h3>

              <p className="text-gray-400 mt-2 sm:mt-3 text-sm sm:text-base leading-relaxed min-h-10">
                {item.desc}
              </p>

              <div className="flex items-center gap-2 text-blue-400 mt-5 sm:mt-7 font-semibold text-sm sm:text-base group-hover:gap-4 transition-all">
                Continue
                <ArrowRight size={18} />
              </div>

            </Link>
          ))}

        </div>

        {/* Footer */}
        <div className="text-center text-gray-600 text-xs mt-7 sm:mt-10">
          Maxpay · Bharat Bill Payment System
        </div>

      </section>
    </main>
  );
}
