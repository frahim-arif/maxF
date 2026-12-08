
"use client";

import { useEffect, useState } from "react";
import { Menu, Wallet, RefreshCw } from "lucide-react";
import Sidebar from "../../Components/Sidebar";

const API = "https://maxpayb.onrender.com/api";
const SERVER_URL = "https://maxpayb.onrender.com";

export default function WalletPage() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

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

  // FETCH WALLET BALANCE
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

  // FETCH WALLET HISTORY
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

  // FETCH PAYMENT REQUESTS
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

  // FETCH ADMIN QR DETAILS
  const fetchPaymentSetting = async () => {
    try {
      const res = await fetch(`${API}/payment/wallet/qr-details`);
      const data = await res.json();

      if (data.success) {
        setPaymentSetting(data.setting || data.data || data);
      }
    } catch (err) {
      console.error("QR Details Error:", err);
    }
  };

  // INITIAL LOAD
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

          const message = (err.message || "").toLowerCase();

          if (
            message.includes("token") ||
            message.includes("authentication") ||
            message.includes("expired")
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

  // SUBMIT MANUAL QR PAYMENT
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

      await Promise.all([
        fetchOrders(token),
        fetchWalletHistory(token),
        fetchBalance(token),
      ]);
    } catch (err) {
      console.error("Add Money Error:", err);
      alert(err.message || "Something went wrong");
    } finally {
      setAdding(false);
    }
  };

  // TOTAL CREDIT / DEBIT
  const totalCredit = history
    .filter((item) => ["Credit", "Refund"].includes(item.type))
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const totalDebit = history
    .filter((item) => item.type === "Debit")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  // QR IMAGE URL
  const qrImage = paymentSetting?.qrImage;

  const qrImageUrl = qrImage
    ? qrImage.startsWith("http") || qrImage.startsWith("data:")
      ? qrImage
      : `${SERVER_URL}${qrImage.startsWith("/") ? "" : "/"}${qrImage}`
    : null;

  const pendingOrders = orders.filter(
    (item) => item.status === "Pending"
  );

  const statusColor = (status) => {
    if (status === "Success") return "text-green-400";
    if (status === "Rejected") return "text-red-400";
    return "text-yellow-400";
  };

  return (
    <main className="flex min-h-screen w-full max-w-full overflow-x-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-gray-900 text-white">

      {/* MOBILE SIDEBAR OVERLAY */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* RESPONSIVE SIDEBAR */}
      <div
        className={`
          fixed inset-y-0 left-0 z-50 h-screen w-[270px]
          transition-transform duration-300
          lg:sticky lg:top-0 lg:translate-x-0 lg:shrink-0
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
      </div>

      {/* MAIN CONTENT */}
      <section className="min-w-0 w-full flex-1 overflow-x-hidden p-3 sm:p-5 md:p-7 lg:p-8">

        {/* TOP HEADER */}
        <header className="mb-6 flex min-w-0 items-center gap-3 rounded-2xl border border-slate-800 bg-[#111c30] p-4 shadow-xl sm:p-5">

          <button
            type="button"
            aria-label="Open navigation"
            onClick={() => setSidebarOpen(true)}
            className="shrink-0 rounded-xl bg-slate-800 p-2.5 text-white hover:bg-slate-700 lg:hidden"
          >
            <Menu size={23} />
          </button>

          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-bold sm:text-3xl">
              My Wallet
            </h1>

            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              Manage your wallet balance and payments
            </p>
          </div>

          <div className="hidden items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 sm:flex">
            <Wallet size={19} className="text-emerald-400" />
            <span className="text-sm font-semibold">
              ₹{balance.toFixed(2)}
            </span>
          </div>
        </header>

        {/* ERROR */}
        {error && (
          <div className="mb-6 break-words rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* BALANCE CARD */}
        <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r from-blue-600 to-indigo-700 p-5 shadow-2xl sm:rounded-3xl sm:p-8">

          <div className="flex items-center gap-2 text-blue-100">
            <Wallet size={21} />
            <p className="text-sm font-semibold sm:text-lg">
              Available Balance
            </p>
          </div>

          <h2 className="mt-4 break-all text-4xl font-extrabold sm:text-5xl md:text-6xl">
            ₹{balance.toFixed(2)}
          </h2>

          <p className="mt-4 break-words text-sm text-blue-100">
            {user?.name ? `Welcome, ${user.name}` : "Your wallet account"}
          </p>
        </div>

        {/* CREDIT / DEBIT CARDS */}
        <div className="mt-6 grid w-full max-w-5xl grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">

          <div className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.06] p-5 sm:p-6">
            <p className="text-sm text-slate-400 sm:text-base">
              Total Credit
            </p>

            <h2 className="mt-3 break-all text-3xl font-bold text-emerald-400 sm:text-4xl">
              ₹{totalCredit.toFixed(2)}
            </h2>
          </div>

          <div className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.06] p-5 sm:p-6">
            <p className="text-sm text-slate-400 sm:text-base">
              Total Debit
            </p>

            <h2 className="mt-3 break-all text-3xl font-bold text-red-400 sm:text-4xl">
              ₹{totalDebit.toFixed(2)}
            </h2>
          </div>
        </div>

        {/* ADD MONEY SECTION */}
        <section className="mt-7 w-full max-w-5xl rounded-2xl border border-white/10 bg-white/[0.06] p-4 sm:mt-9 sm:rounded-3xl sm:p-6 md:p-8">

          <h2 className="text-xl font-bold sm:text-2xl">
            Add Money to Wallet
          </h2>

          <p className="mt-2 text-xs leading-relaxed text-slate-400 sm:text-sm">
            Scan the QR code, make your payment and submit the payment details.
          </p>

          {/* QR CODE */}
          <div className="mx-auto mt-6 w-full max-w-sm rounded-2xl bg-white p-4 text-center sm:p-5">

            {qrImageUrl ? (
              <img
                src={qrImageUrl}
                alt="Admin Payment QR Code"
                className="mx-auto max-h-[320px] w-full max-w-[280px] object-contain"
              />
            ) : (
              <div className="py-10 text-gray-600">
                <p className="font-bold">
                  QR Code Not Available
                </p>

                <p className="mt-2 text-xs">
                  Admin has not uploaded a QR code yet.
                </p>
              </div>
            )}

            {paymentSetting?.payeeName && (
              <p className="mt-3 break-words font-bold text-gray-800">
                {paymentSetting.payeeName}
              </p>
            )}

            {paymentSetting?.upiId && (
              <p className="mt-1 break-all text-sm text-gray-600">
                UPI ID: {paymentSetting.upiId}
              </p>
            )}
          </div>

          {/* PAYMENT FORM */}
          <div className="mt-7 w-full max-w-xl space-y-5">

            <div>
              <label className="mb-2 block text-sm font-medium text-white">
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
                className="w-full min-w-0 rounded-xl border border-white/10 bg-slate-800 px-4 py-3.5 text-base text-white outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-white">
                UTR / Transaction Reference (Optional)
              </label>

              <input
                type="text"
                value={paymentReference}
                onChange={(e) => setPaymentReference(e.target.value)}
                placeholder="Enter UTR number"
                className="w-full min-w-0 rounded-xl border border-white/10 bg-slate-800 px-4 py-3.5 text-base text-white outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-white">
                Payment Screenshot
              </label>

              <input
                id="payment-screenshot"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setScreenshot(e.target.files?.[0] || null)}
                className="w-full min-w-0 rounded-xl border border-white/10 bg-slate-800 px-2 py-3 text-xs text-gray-300 file:mr-2 file:rounded-lg file:border-0 file:bg-blue-600 file:px-3 file:py-2 file:font-semibold file:text-white sm:px-3 sm:text-sm"
              />

              <p className="mt-2 text-xs text-slate-500">
                JPG, PNG or WEBP. Maximum 5MB.
              </p>
            </div>

            {screenshot && (
              <p className="break-all text-xs text-emerald-400 sm:text-sm">
                Selected: {screenshot.name}
              </p>
            )}

            <button
              type="button"
              onClick={addMoney}
              disabled={adding || !qrImageUrl}
              className="w-full rounded-xl bg-blue-600 px-4 py-4 text-sm font-bold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50 sm:text-base"
            >
              {adding ? "Submitting Request..." : "Submit Payment Request"}
            </button>

            <p className="text-xs leading-relaxed text-yellow-300">
              Note: Wallet balance will be credited only after admin verifies and approves your payment.
            </p>
          </div>
        </section>

        {/* PAYMENT REQUESTS */}
        <section className="mt-9 w-full max-w-5xl">

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold sm:text-2xl">
              My Payment Requests
            </h2>

            <span className="rounded-full bg-yellow-500/10 px-3 py-1.5 text-xs font-semibold text-yellow-300">
              Pending: {pendingOrders.length}
            </span>
          </div>

          <div className="space-y-4">

            {loading && (
              <p className="text-sm text-slate-400">
                Loading payment requests...
              </p>
            )}

            {!loading && orders.length === 0 && (
              <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-5 text-sm text-slate-400">
                No payment requests found.
              </div>
            )}

            {orders.map((order) => (
              <div
                key={order._id}
                className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.06] p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">

                  <div>
                    <p className="text-xs text-slate-400">
                      Payment Amount
                    </p>

                    <h3 className="mt-1 text-2xl font-bold">
                      ₹{Number(order.amount || 0).toFixed(2)}
                    </h3>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">
                      Status
                    </p>

                    <p className={`mt-1 font-bold ${statusColor(order.status)}`}>
                      {order.status}
                    </p>
                  </div>
                </div>

                <p className="mt-4 break-all text-xs text-slate-400">
                  Order ID: {order.merchantOrderId}
                </p>

                {order.paymentReference && (
                  <p className="mt-2 break-all text-xs text-slate-400">
                    Reference: {order.paymentReference}
                  </p>
                )}

                {order.reviewRemark && (
                  <p className="mt-3 break-words text-sm text-slate-300">
                    Admin Remark: {order.reviewRemark}
                  </p>
                )}

                <p className="mt-3 text-xs text-slate-500">
                  {new Date(order.createdAt).toLocaleString("en-IN")}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* WALLET HISTORY */}
        <section className="mt-9 w-full max-w-5xl">

          <h2 className="mb-5 text-xl font-bold sm:text-2xl">
            Wallet Transaction History
          </h2>

          <div className="space-y-4">

            {loading && (
              <p className="text-sm text-slate-400">
                Loading wallet history...
              </p>
            )}

            {!loading && history.length === 0 && (
              <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-5 text-sm text-slate-400">
                No wallet transactions found.
              </div>
            )}

            {history.map((item) => (
              <div
                key={item._id}
                className="flex min-w-0 flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="min-w-0">
                  <h3 className="break-words text-base font-semibold text-white sm:text-lg">
                    {item.service} - {item.type}
                  </h3>

                  <p className="mt-1 break-words text-sm text-slate-400">
                    {item.remark || "-"}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {new Date(item.createdAt).toLocaleString("en-IN")}
                  </p>
                </div>

                <h3
                  className={`shrink-0 text-xl font-bold sm:text-2xl ${
                    ["Credit", "Refund"].includes(item.type)
                      ? "text-green-400"
                      : "text-red-400"
                  }`}
                >
                  {["Credit", "Refund"].includes(item.type) ? "+" : "-"} ₹
                  {Number(item.amount || 0).toFixed(2)}
                </h3>
              </div>
            ))}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="mt-10 pb-5 text-center text-xs text-slate-600">
          Maxpay • User Wallet
        </footer>

      </section>
    </main>
  );
}
