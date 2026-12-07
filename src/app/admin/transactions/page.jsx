"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Search, BadgeDollarSign } from "lucide-react";

const API = "https://maxpayb.onrender.com/api";

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);

  const fetchTransactions = async () => {
    try {
      setLoading(true);

      const res = await axios.get(`${API}/admin/wallet`);
      setTransactions(res.data.history || []);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const filteredTransactions = transactions.filter((item) => {
    const q = search.toLowerCase();

    const matchesSearch =
      item.userId?.name?.toLowerCase().includes(q) ||
      item.userId?.email?.toLowerCase().includes(q) ||
      item.service?.toLowerCase().includes(q) ||
      item.type?.toLowerCase().includes(q) ||
      item.remark?.toLowerCase().includes(q);

    const matchesFilter = filter === "All" || item.service === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <main className="min-h-screen bg-[#f4f7] p-5 lg:p-8">
      <div>
        <h1 className="text-3xl font-black text-slate-900">
          All Transactions
        </h1>
        <p className="mt-1 text-slate-500">
          Wallet, Recharge, BBPS and DMT transaction ledger
        </p>
      </div>

      <div className="mt-8 rounded-3xl bg-pink-700 p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-blue-100 p-3 text-blue-600">
              <BadgeDollarSign />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                Transaction History
              </h2>
              <p className="text-sm text-slate-500">
                Total: {filteredTransactions.length}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 md:flex-row">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-2xl border border-slate-200 px-4 py-3 outline-none"
            >
              <option value="All">All</option>
              <option value="Wallet">Wallet</option>
              <option value="Recharge">Recharge</option>
              <option value="BBPS">BBPS</option>
              <option value="DMT">DMT</option>
            </select>

            <div className="flex items-center rounded-2xl bg-slate-100 px-4 py-3">
              <Search size={18} className="text-slate-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="ml-3 bg-transparent outline-none"
              />
            </div>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr className="border-b text-left text-sm text-slate-500">
                <th className="py-4">User</th>
                <th>Type</th>
                <th>Service</th>
                <th>Amount</th>
                <th>Before</th>
                <th>After</th>
                <th>Remark</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {filteredTransactions.map((item) => (
                <tr key={item._id} className="border-b hover:bg-slate-50">
                  <td className="py-4">
                    <p className="font-bold text-slate-900">
                      {item.userId?.name || "User"}
                    </p>
                    <p className="text-xs text-slate-500">
                      {item.userId?.email}
                    </p>
                  </td>

                  <td>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        item.type === "Credit" || item.type === "Refund"
                          ? "bg-green-100 text-green-600"
                          : "bg-red-100 text-red-600"
                      }`}
                    >
                      {item.type}
                    </span>
                  </td>

                  <td className="font-semibold text-slate-700">
                    {item.service}
                  </td>

                  <td className="font-bold text-slate-900">
                    ₹{item.amount}
                  </td>

                  <td>₹{item.balanceBefore}</td>
                  <td>₹{item.balanceAfter}</td>

                  <td className="max-w-[240px] truncate text-slate-500">
                    {item.remark}
                  </td>

                  <td className="text-sm text-slate-500">
                    {new Date(item.createdAt).toLocaleString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {loading && (
            <div className="py-10 text-center text-slate-500">
              Loading transactions...
            </div>
          )}

          {!loading && filteredTransactions.length === 0 && (
            <div className="py-10 text-center text-slate-500">
              No transactions found
            </div>
          )}
        </div>
      </div>
    </main>
  );
}