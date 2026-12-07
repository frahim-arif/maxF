"use client";

import { useEffect, useState } from "react";
import axios from "axios";

import {
  Receipt,
  CircleCheckBig,
  CircleX,
  Clock3,
} from "lucide-react";

export default function AdminBbpsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBbpsTransactions();
  }, []);

  const fetchBbpsTransactions = async () => {
    try {
      setLoading(true);

      const response = await axios.get(
  "http://localhost:5000/api/admin/bbps"
);

      setTransactions(response.data.transactions || []);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const totalAmount = transactions.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  );

  const successCount = transactions.filter(
    (item) => item.status === "Success"
  ).length;

  const failedCount = transactions.filter(
    (item) => item.status === "Failed"
  ).length;

  const pendingCount = transactions.filter(
    (item) => item.status === "Pending"
  ).length;

  return (
    <main className="min-h-screen bg-[#f4f7fe] p-5 lg:p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-800">
          BBPS Transactions
        </h1>

        <p className="text-gray-500 mt-2">
          All bill payment transactions
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-10">
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-3xl p-7 text-white shadow-xl">
          <div className="flex items-center justify-between">
            <p className="text-lg">Total BBPS</p>
            <Receipt size={30} />
          </div>

          <h1 className="text-5xl font-bold mt-8">
            {transactions.length}
          </h1>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-3xl p-7 text-white shadow-xl">
          <div className="flex items-center justify-between">
            <p className="text-lg">Successful</p>
            <CircleCheckBig size={30} />
          </div>

          <h1 className="text-5xl font-bold mt-8">
            {successCount}
          </h1>
        </div>

        <div className="bg-gradient-to-r from-yellow-500 to-orange-500 rounded-3xl p-7 text-white shadow-xl">
          <div className="flex items-center justify-between">
            <p className="text-lg">Pending</p>
            <Clock3 size={30} />
          </div>

          <h1 className="text-5xl font-bold mt-8">
            {pendingCount}
          </h1>
        </div>

        <div className="bg-gradient-to-r from-red-500 to-rose-600 rounded-3xl p-7 text-white shadow-xl">
          <div className="flex items-center justify-between">
            <p className="text-lg">Failed</p>
            <CircleX size={30} />
          </div>

          <h1 className="text-5xl font-bold mt-8">
            {failedCount}
          </h1>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-7 shadow-sm mb-10">
        <h2 className="text-2xl font-bold text-gray-800">
          Total BBPS Amount
        </h2>

        <h1 className="text-5xl font-extrabold text-green-600 mt-5">
          ₹ {totalAmount}
        </h1>
      </div>

      <div className="bg-white rounded-3xl p-8 shadow-sm">
        {loading && (
          <div className="text-center py-20 text-gray-500 text-xl">
            Loading BBPS Transactions...
          </div>
        )}

        {!loading && transactions.length === 0 && (
          <div className="text-center py-20 text-gray-500 text-xl">
            No BBPS Transaction Found
          </div>
        )}

        {!loading && transactions.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1200px]">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-5 text-gray-500">
                    Biller Type
                  </th>
                  <th className="text-left py-5 text-gray-500">
                    Biller Name
                  </th>
                  <th className="text-left py-5 text-gray-500">
                    Consumer No.
                  </th>
                  <th className="text-left py-5 text-gray-500">
                    Customer
                  </th>
                  <th className="text-left py-5 text-gray-500">
                    Amount
                  </th>
                  <th className="text-left py-5 text-gray-500">
                    Transaction ID
                  </th>
                  <th className="text-left py-5 text-gray-500">
                    Status
                  </th>
                  <th className="text-left py-5 text-gray-500">
                    Date
                  </th>
                </tr>
              </thead>

              <tbody>
                {transactions.map((item) => (
                  <tr
                    key={item._id}
                    className="border-b hover:bg-gray-50 transition"
                  >
                    <td className="py-5 font-semibold text-gray-800">
                      {item.billerType}
                    </td>

                    <td className="text-gray-600">
                      {item.billerName}
                    </td>

                    <td className="text-gray-600">
                      {item.consumerNumber}
                    </td>

                    <td className="text-gray-600">
                      {item.customerName}
                    </td>

                    <td className="font-bold text-green-600">
                      ₹{item.amount}
                    </td>

                    <td className="text-gray-600 font-medium">
                      {item.transactionId}
                    </td>

                    <td>
                      <span
                        className={`px-4 py-2 rounded-full text-sm font-medium
                        ${
                          item.status === "Success"
                            ? "bg-green-100 text-green-600"
                            : item.status === "Pending"
                            ? "bg-yellow-100 text-yellow-600"
                            : "bg-red-100 text-red-600"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="text-gray-500">
                      {new Date(item.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}