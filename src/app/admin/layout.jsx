
"use client";

import AdminSidebar from "../../Components/AdminSidebar";

export default function AdminLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-950">
      <AdminSidebar />

      <main className="min-h-screen lg:pl-[270px]">
        {children}
      </main>
    </div>
  );
}
