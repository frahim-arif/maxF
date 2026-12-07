
"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import {
  QrCode,
  Save,
  RefreshCw,
  ArrowLeft,
  Upload,
  Image as ImageIcon,
  X,
} from "lucide-react";

const API =
  process.env.NEXT_PUBLIC_API_URL || "https://maxpayb.onrender.com/api";

const SERVER_URL = API.replace(/\/api\/?$/, "");

export default function PaymentSettingsPage() {
  const [upiId, setUpiId] = useState("");
  const [payeeName, setPayeeName] = useState("");
  const [qrImage, setQrImage] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const getConfig = () => {
   const token =
  localStorage.getItem("adminToken") ||
  localStorage.getItem("token");

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  const getImageUrl = (image) => {
    if (!image) return "";

    if (
      image.startsWith("http://") ||
      image.startsWith("https://") ||
      image.startsWith("blob:")
    ) {
      return image;
    }

    return `${SERVER_URL}${image.startsWith("/") ? "" : "/"}${image}`;
  };

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await axios.get(
        `${API}/admin/payment-settings`,
        getConfig()
      );

      const setting = res.data.setting || {};

      setUpiId(setting.upiId || "");
      setPayeeName(setting.payeeName || "");
      setQrImage(setting.qrImage || "");
      setIsActive(setting.isActive ?? true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Payment settings load nahi hui."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    setMessage("");
    setError("");

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Sirf image file select karein.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image ka size 5MB se kam hona chahiye.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);

    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setPreview(URL.createObjectURL(file));
  };

  const uploadQR = async () => {
    if (!selectedFile) {
      setError("Pehle QR image select karein.");
      return;
    }

    try {
      setUploading(true);
      setError("");
      setMessage("");

      const formData = new FormData();
      formData.append("qrImage", selectedFile);

      const res = await axios.post(
        `${API}/admin/payment-settings/qr`,
        formData,
        {
          ...getConfig(),
          headers: {
            ...getConfig().headers,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      const uploadedImage =
        res.data.setting?.qrImage ||
        res.data.qrImage ||
        res.data.imageUrl ||
        res.data.url;

      if (!uploadedImage) {
        throw new Error(
          "Upload response mein QR image path nahi mila."
        );
      }

      setQrImage(uploadedImage);
      setSelectedFile(null);

      if (preview) {
        URL.revokeObjectURL(preview);
      }

      setPreview("");

      setMessage(
        res.data.message || "QR image successfully uploaded."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "QR image upload nahi hui."
      );
    } finally {
      setUploading(false);
    }
  };

  const saveSettings = async (event) => {
    event.preventDefault();

    setMessage("");
    setError("");

    if (!upiId.trim()) {
      setError("UPI ID enter karein.");
      return;
    }

    if (selectedFile) {
      setError("Settings save karne se pehle QR image upload karein.");
      return;
    }

    try {
      setSaving(true);

      const res = await axios.put(
        `${API}/admin/payment-settings`,
        {
          upiId: upiId.trim(),
          payeeName: payeeName.trim(),
          qrImage,
          isActive,
        },
        getConfig()
      );

      setMessage(
        res.data.message || "Settings successfully updated."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Settings update nahi hui."
      );
    } finally {
      setSaving(false);
    }
  };

  const removeSelectedFile = () => {
    setSelectedFile(null);

    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setPreview("");
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 p-8 text-white">
        Loading payment settings...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 p-5 text-white md:p-8">
      <div className="mx-auto max-w-3xl">

        <Link
          href="/admin/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="mb-8 flex items-center gap-4">
          <div className="rounded-2xl bg-blue-500/15 p-4 text-blue-400">
            <QrCode size={30} />
          </div>

          <div>
            <h1 className="text-2xl font-black md:text-3xl">
              Manual QR Settings
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Manage user wallet payment details
            </p>
          </div>
        </div>

        {message && (
          <div className="mb-5 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-green-300">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
            {error}
          </div>
        )}

        <form
          onSubmit={saveSettings}
          className="space-y-6 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl md:p-8"
        >
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-300">
              UPI ID
            </label>

            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="example@upi"
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-300">
              Payee Name
            </label>

            <input
              type="text"
              value={payeeName}
              onChange={(e) => setPayeeName(e.target.value)}
              placeholder="Enter account holder name"
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-3 block text-sm font-semibold text-slate-300">
              Upload Payment QR Image
            </label>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-600 bg-slate-900 p-8 text-center transition hover:border-blue-500">
              <Upload size={30} className="mb-3 text-blue-400" />

              <span className="font-semibold">
                Choose QR Image
              </span>

              <span className="mt-2 text-xs text-slate-400">
                JPG, PNG, WEBP • Maximum 5MB
              </span>

              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            {selectedFile && (
              <div className="mt-4 rounded-xl border border-blue-500/30 bg-blue-500/10 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <ImageIcon size={20} className="text-blue-400" />
                    <span className="break-all text-sm">
                      {selectedFile.name}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={removeSelectedFile}
                    className="text-red-400 hover:text-red-300"
                  >
                    <X size={20} />
                  </button>
                </div>

                {preview && (
                  <img
                    src={preview}
                    alt="Selected QR Preview"
                    className="mx-auto mt-4 max-h-64 rounded-xl bg-white p-2 object-contain"
                  />
                )}

                <button
                  type="button"
                  onClick={uploadQR}
                  disabled={uploading}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-bold hover:bg-blue-500 disabled:opacity-50"
                >
                  {uploading ? (
                    <RefreshCw size={18} className="animate-spin" />
                  ) : (
                    <Upload size={18} />
                  )}

                  {uploading ? "Uploading..." : "Upload QR Image"}
                </button>
              </div>
            )}

            {!selectedFile && qrImage && (
              <div className="mt-4 rounded-2xl border border-slate-700 bg-white p-5">
                <p className="mb-3 text-center font-semibold text-slate-800">
                  Current QR Image
                </p>

                <img
                  src={getImageUrl(qrImage)}
                  alt="Payment QR"
                  className="mx-auto max-h-64 max-w-full object-contain"
                />
              </div>
            )}
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-700 bg-slate-900 p-4">
            <span>
              <span className="block font-semibold">
                Accept Wallet Payments
              </span>

              <span className="mt-1 block text-xs text-slate-400">
                Enable or disable Manual QR payments
              </span>
            </span>

            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-5 w-5 accent-blue-500"
            />
          </label>

          <button
            type="submit"
            disabled={saving || uploading || !!selectedFile}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 font-bold hover:bg-blue-500 disabled:opacity-50"
          >
            {saving ? (
              <RefreshCw className="animate-spin" size={19} />
            ) : (
              <Save size={19} />
            )}

            {saving ? "Saving..." : "Save Payment Settings"}
          </button>
        </form>
      </div>
    </main>
  );
}
