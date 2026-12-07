
"use client";

import { useEffect, useState } from "react";
import Sidebar from "../../Components/Sidebar";

const API = "https://maxpayb.onrender.com/api";
const SERVER_URL = "https://maxpayb.onrender.com";

export default function WalletPage() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");

  const [history, setHistory] = useState([]);
  const [orders, setOrders] = useState([]);
  const [paymentSetting, setPaymentSetting] = useState(null);

  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  const [addAmount, setAddAmount] = useState("");
  const [paymentReference, setPaymentReference] = useState("");
  const [screenshot, setScreenshot] = useState(null);

  const [error, setError] = useState("");

  const authHeaders = (currentToken) => ({
    Authorization: `Bearer ${currentToken}`,
  });

  // Load wallet balance
  const fetchBalance = async (currentToken) => {
    const res = await fetch(`${API}/wallet/balance`, {
      headers: authHeaders(currentToken),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.message || "Unable to fetch wallet balance");
    }

    setBalance(Number(data.wallet || 0));
  };

  // Load wallet transaction history
  const fetchWalletHistory = async (currentToken) => {
    const res = await fetch(`${API}/wallet/history`, {
      headers: authHeaders(currentToken),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.message || "Unable to fetch wallet history");
    }

    setHistory(data.history || []);
  };

  // Load manual payment requests
  const fetchOrders = async (currentToken) => {
    const res = await fetch(`${API}/payment/wallet/my-orders`, {
      headers: authHeaders(currentToken),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.message || "Unable to fetch payment requests");
    }

    setOrders(data.orders || []);
  };

  // Load public QR details
  const fetchPaymentSetting = async () => {
    try {
      const res = await fetch(`${API}/payment/wallet/qr-details`);
      const data = await res.json();

      if (data.success) {
        setPaymentSetting(data.setting || data.data || data);
      }
    } catch (error) {
      console.log("QR Details Error:", error);
    }
  };

  // Initial loading
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (!storedToken || !storedUser) {
      setError("Login session missing. Please login again.");
      setLoading(false);
      return;
    }

    try {
      const parsedUser = JSON.parse(storedUser);

      setToken(storedToken);
      setUser(parsedUser);

      const loadData = async () => {
        try {
          await Promise.all([
            fetchBalance(storedToken),
            fetchWalletHistory(storedToken),
            fetchOrders(storedToken),
            fetchPaymentSetting(),
          ]);
        } catch (err) {
          console.error("Wallet Loading Error:", err);

          if (
            err.message.toLowerCase().includes("token") ||
            err.message.toLowerCase().includes("authentication") ||
            err.message.toLowerCase().includes("expired")
          ) {
            setError("Your login session has expired. Please login again.");
          } else {
            setError(err.message || "Unable to load wallet");
          }
        } finally {
          setLoading(false);
        }
      };

      loadData();
    } catch (err) {
      console.error(err);
      setError("Invalid login session. Please login again.");
      setLoading(false);
    }
  }, []);

  // Submit manual QR payment
  const addMoney = async () => {
    if (!token) {
      alert("Please login again");
      return;
    }

    const amount = Number(addAmount);

    if (!Number.isFinite(amount) || amount < 1 || amount > 100000) {
      alert("Amount ₹1 se ₹1,00,000 ke beech hona chahiye");
      return;
    }

    if (Math.round(amount * 100) !== amount * 100) {
      alert("Maximum 2 decimal places allowed");
      return;
    }

    if (!screenshot) {
      alert("Payment screenshot upload karo");
      return;
    }

    if (screenshot.size > 5 * 1024 * 1024) {
      alert("Screenshot maximum 5MB ka hona chahiye");
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(screenshot.type)) {
      alert("Only JPG, PNG aur WEBP images allowed hain");
      return;
    }

    try {
      setAdding(true);

      const formData = new FormData();

      formData.append("amount", String(amount));
      formData.append("paymentReference", paymentReference.trim());
      formData.append("screenshot", screenshot);

      const res = await fetch(`${API}/payment/wallet/manual-order`, {
        method: "POST",
        headers: authHeaders(token),
        body: formData,
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Payment request failed");
      }

      alert("Payment request submitted! Admin approval ka wait karein.");

      setAddAmount("");
      setPaymentReference("");
      setScreenshot(null);

      const fileInput = document.getElementById("payment-screenshot");

      if (fileInput) {
        fileInput.value = "";
      }

      await fetchOrders(token);
      await fetchWalletHistory(token);
      await fetchBalance(token);
    } catch (err) {
      console.error("Add Money Error:", err);
      alert(err.message || "Something went wrong");
    } finally {
      setAdding(false);
    }
  };

  const totalCredit = history
    .filter((item) => ["Credit", "Refund"].includes(item.type))
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const totalDebit = history
    .filter((item) => item.type === "Debit")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const qrImage = paymentSetting?.qrImage;

  const qrImageUrl = qrImage
    ? qrImage.startsWith("http") || qrImage.startsWith("data:")
      ? qrImage
      : `${SERVER_URL}${qrImage.startsWith("/") ? "" : "/"}${qrImage}`
    : null;

  const pendingOrders = orders.filter((item) => item.status === "Pending");

  const statusColor = (status) => {
    if (status === "Success") return "text-green-400";
    if (status === "Rejected") return "text-red-400";
    return "text-yellow-400";
  };

  return (
    <main className="min-h-screen flex bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800">
      <Sidebar />

      <section className="flex-1 min-w-0 p-5 md:p-8">

        {/* Heading */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-white">
            My Wallet
          </h1>

          <p className="text-gray-300 mt-2">
            Manage your wallet balance and payment requests
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
            {error}
          </div>
        )}

        {/* Balance */}
        <div className="rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-6 md:p-8 shadow-2xl max-w-xl border border-white/10">
          <p className="text-lg text-blue-100">
            Available Balance
          </p>

          <h1 className="text-5xl md:text-6xl font-bold mt-4">
            ₹{balance.toFixed(2)}
          </h1>

          <p className="mt-5 text-sm text-blue-100">
            {user?.name ? `Welcome, ${user.name}` : "Your wallet account"}
          </p>
        </div>

        {/* Credit / Debit */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8 max-w-4xl">
          <div className="rounded-3xl bg-white/10 p-6 border border-white/10">
            <p className="text-gray-300 text-lg">Total Credit</p>

            <h2 className="text-4xl font-bold text-green-400 mt-4">
              ₹{totalCredit.toFixed(2)}
            </h2>
          </div>

          <div className="rounded-3xl bg-white/10 p-6 border border-white/10">
            <p className="text-gray-300 text-lg">Total Debit</p>

            <h2 className="text-4xl font-bold text-red-400 mt-4">
              ₹{totalDebit.toFixed(2)}
            </h2>
          </div>
        </div>

        {/* Add Money */}
        <div className="mt-10 max-w-4xl rounded-3xl bg-white/10 border border-white/10 p-6 md:p-8">
          <h2 className="text-2xl font-bold text-white">
            Add Money to Wallet
          </h2>

          <p className="text-gray-400 text-sm mt-2">
            Pay using the QR code and submit your payment details.
          </p>

          {/* QR Code */}
          <div className="mt-6 rounded-2xl bg-white p-5 max-w-sm text-center mx-auto">
            {qrImageUrl ? (
              <img
                src={qrImageUrl}
                alt="Admin Payment QR Code"
                className="w-full max-w-[280px] mx-auto object-contain"
              />
            ) : (
              <div className="py-12 text-gray-600">
                <p className="font-semibold">
                  QR Code Not Available
                </p>
                <p className="text-sm mt-2">
                  Admin has not uploaded a QR code yet.
                </p>
              </div>
            )}

            {paymentSetting?.payeeName && (
              <p className="text-gray-800 font-bold mt-3">
                {paymentSetting.payeeName}
              </p>
            )}

            {paymentSetting?.upiId && (
              <p className="text-gray-600 text-sm mt-1 break-all">
                UPI ID: {paymentSetting.upiId}
              </p>
            )}
          </div>

          {/* Payment Form */}
          <div className="mt-8 max-w-xl space-y-5">

            <div>
              <label className="block text-white font-medium mb-2">
                Amount (₹)
              </label>

              <input
                type="number"
                min="1"
                max="100000"
                step="0.01"
                value={addAmount}
                onChange={(e) => setAddAmount(e.target.value)}
                placeholder="Enter amount"
                className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-white outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-white font-medium mb-2">
                UTR / Transaction Reference (Optional)
              </label>

              <input
                type="text"
                value={paymentReference}
                onChange={(e) => setPaymentReference(e.target.value)}
                placeholder="Enter UTR number"
                className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-white outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-white font-medium mb-2">
                Payment Screenshot
              </label>

              <input
                id="payment-screenshot"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setScreenshot(e.target.files?.[0] || null)}
                className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-gray-300 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:font-semibold file:text-white"
              />

              <p className="text-gray-500 text-xs mt-2">
                JPG, PNG or WEBP. Maximum 5MB.
              </p>
            </div>

            {screenshot && (
              <p className="text-green-400 text-sm">
                Selected: {screenshot.name}
              </p>
            )}

            <button
              onClick={addMoney}
              disabled={adding || !qrImageUrl}
              className="w-full rounded-xl bg-blue-600 hover:bg-blue-500 px-6 py-4 font-bold text-white transition disabled:opacity-50"
            >
              {adding ? "Submitting Request..." : "Submit Payment Request"}
            </button>

            <p className="text-yellow-300 text-xs">
              Note: Wallet balance will be credited only after admin verifies and approves your payment.
            </p>
          </div>
        </div>

        {/* Payment Requests */}
        <div className="mt-12 max-w-4xl">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <h2 className="text-2xl md:text-3xl font-bold text-white">
              My Payment Requests
            </h2>

            <span className="text-yellow-300 text-sm">
              Pending: {pendingOrders.length}
            </span>
          </div>

          <div className="space-y-4">
            {loading && (
              <p className="text-gray-300">
                Loading payment requests...
              </p>
            )}

            {!loading && orders.length === 0 && (
              <div className="rounded-2xl bg-white/10 p-5 text-gray-300">
                No payment requests found.
              </div>
            )}

            {orders.map((order) => (
              <div
                key={order._id}
                className="rounded-2xl bg-white/10 border border-white/10 p-5"
              >
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <p className="text-gray-400 text-sm">
                      Payment Amount
                    </p>

                    <h3 className="text-2xl font-bold text-white mt-1">
                      ₹{Number(order.amount || 0).toFixed(2)}
                    </h3>
                  </div>

                  <div className="text-right">
                    <p className="text-gray-400 text-sm">
                      Status
                    </p>

                    <p className={`font-bold mt-1 ${statusColor(order.status)}`}>
                      {order.status}
                    </p>
                  </div>
                </div>

                <p className="text-gray-400 text-xs mt-4 break-all">
                  Order ID: {order.merchantOrderId}
                </p>

                {order.paymentReference && (
                  <p className="text-gray-400 text-xs mt-2">
                    Reference: {order.paymentReference}
                  </p>
                )}

                {order.reviewRemark && (
                  <p className="text-gray-300 text-sm mt-3">
                    Admin Remark: {order.reviewRemark}
                  </p>
                )}

                <p className="text-gray-500 text-xs mt-3">
                  {new Date(order.createdAt).toLocaleString("en-IN")}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Wallet History */}
        <div className="mt-12">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">
            Wallet Transaction History
          </h2>

          <div className="space-y-4 max-w-4xl">
            {loading && (
              <p className="text-gray-300">
                Loading wallet history...
              </p>
            )}

            {!loading && history.length === 0 && (
              <div className="rounded-2xl bg-white/10 p-5 border border-white/10 text-gray-300">
                No wallet transactions found.
              </div>
            )}

            {history.map((item) => (
              <div
                key={item._id}
                className="rounded-2xl bg-white/10 p-5 flex items-center justify-between gap-4 border border-white/10"
              >
                <div className="min-w-0">
                  <h3 className="font-semibold text-white text-lg">
                    {item.service} - {item.type}
                  </h3>

                  <p className="text-gray-400 text-sm mt-1">
                    {item.remark}
                  </p>

                  <p className="text-gray-500 text-xs mt-1">
                    {new Date(item.createdAt).toLocaleString("en-IN")}
                  </p>
                </div>

                <h2
                  className={`font-bold text-xl md:text-2xl whitespace-nowrap ${
                    ["Credit", "Refund"].includes(item.type)
                      ? "text-green-400"
                      : "text-red-400"
                  }`}
                >
                  {["Credit", "Refund"].includes(item.type) ? "+" : "-"} ₹
                  {Number(item.amount || 0).toFixed(2)}
                </h2>
              </div>
            ))}
          </div>
        </div>

      </section>
    </main>
  );
}
