"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  FaArrowLeft,
  FaStar,
  FaTrash,
  FaReply,
  FaSpinner,
  FaSearch,
  FaCheck,
  FaHome,
} from "react-icons/fa";

interface AdminReview {
  id: string;
  serviceType: string;
  itemSlug: string;
  itemName: string;
  customerName: string;
  customerRole: string | null;
  rating: number;
  comment: string;
  adminReply: string | null;
  repliedAt: string | null;
  isApproved: boolean;
  showOnHome: boolean;
  createdAt: string;
}

const SERVICE_LABELS: Record<string, string> = {
  ALL: "All Services",
  UMRAH_HOTEL: "Umrah Hotels",
  UMRAH_TRANSPORT: "Umrah Transport",
  UMRAH_ZIYARAT: "Umrah Ziyarat",
  UAE_CITY_TOUR: "UAE City Tours",
  DESERT_SAFARI: "Desert Safari",
  CAR_RENTAL: "UAE Car Rental",
};

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [serviceFilter, setServiceFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchReviews = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (serviceFilter !== "ALL") params.set("serviceType", serviceFilter);
    if (search.trim()) params.set("search", search.trim());

    fetch(`/api/admin/reviews?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && Array.isArray(data.reviews)) {
          setReviews(data.reviews);
          const drafts: Record<string, string> = {};
          data.reviews.forEach((r: AdminReview) => {
            drafts[r.id] = r.adminReply || "";
          });
          setReplyDrafts(drafts);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [serviceFilter, search]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleSaveReply = async (id: string) => {
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminReply: replyDrafts[id] || "" }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setReviews((prev) =>
          prev.map((r) => (r.id === id ? data.review : r))
        );
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleToggleHome = async (rev: AdminReview) => {
    setSavingId(rev.id);
    try {
      const res = await fetch(`/api/admin/reviews/${rev.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ showOnHome: !rev.showOnHome }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setReviews((prev) =>
          prev.map((r) => (r.id === rev.id ? data.review : r))
        );
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id: string, customerName: string) => {
    if (!window.confirm(`Delete review by "${customerName}"?`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
      if (res.ok) {
        setReviews((prev) => prev.filter((r) => r.id !== id));
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-zinc-200">
        <div>
          <Link
            href="/admin"
            className="text-xs text-zinc-400 hover:text-zinc-600 flex items-center gap-1 mb-1 transition-colors"
          >
            <FaArrowLeft className="text-[10px]" />
            <span>Dashboard</span>
          </Link>
          <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-900 uppercase tracking-wider">
            Customer Reviews &amp; Replies
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Reply to customer reviews, feature them on the Home page, or remove reviews
          </p>
        </div>
        <span className="px-3.5 py-2 bg-[#faf6ed] border border-[#e8dcbf] text-[#866526] text-xs font-bold rounded-lg self-start sm:self-auto">
          {reviews.length} Total Reviews
        </span>
      </div>

      {/* Filters */}
      <div className="bg-white border border-zinc-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-[10px] font-bold text-zinc-600 uppercase tracking-wider mb-1">
            Filter by Service
          </label>
          <select
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:outline-none focus:border-[#c5a059] cursor-pointer"
          >
            {Object.entries(SERVICE_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-[10px] font-bold text-zinc-600 uppercase tracking-wider mb-1">
            Search Customer / Hotel / Comment
          </label>
          <div className="relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by customer name, item name, or text..."
              className="w-full pl-8 pr-3 py-2 bg-white border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:outline-none focus:border-[#c5a059]"
            />
            <FaSearch className="absolute left-2.5 top-2.5 text-zinc-400 text-xs" />
          </div>
        </div>
      </div>

      {/* Reviews List */}
      {loading ? (
        <div className="py-20 text-center text-zinc-400">
          <FaSpinner className="animate-spin text-2xl text-[#c5a059] mx-auto mb-2" />
          <p className="text-xs">Loading reviews...</p>
        </div>
      ) : reviews.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-xl p-12 text-center text-zinc-500 text-sm">
          No reviews found.
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-white border border-zinc-200 rounded-xl p-5 shadow-2xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 bg-zinc-100 text-zinc-700 text-[10px] font-bold uppercase tracking-wider rounded">
                      {SERVICE_LABELS[rev.serviceType] || rev.serviceType}
                    </span>
                    <span className="text-xs font-bold text-[#9b762c]">
                      {rev.itemName}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-zinc-900">
                      {rev.customerName}
                    </span>
                    {rev.customerRole && (
                      <span className="text-xs text-zinc-500">
                        ({rev.customerRole})
                      </span>
                    )}
                    <span className="flex items-center gap-0.5 text-[#f59e0b] text-xs ml-1">
                      {[...Array(rev.rating)].map((_, i) => (
                        <FaStar key={i} />
                      ))}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    {new Date(rev.createdAt).toLocaleString("en-GB")}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleHome(rev)}
                    disabled={savingId === rev.id}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      rev.showOnHome
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-zinc-100 text-zinc-600 border border-zinc-200"
                    }`}
                  >
                    <FaHome className="text-[11px]" />
                    <span>{rev.showOnHome ? "Shown on Home" : "Hidden on Home"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(rev.id, rev.customerName)}
                    disabled={deletingId === rev.id}
                    className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {deletingId === rev.id ? (
                      <FaSpinner className="animate-spin text-[11px]" />
                    ) : (
                      <FaTrash className="text-[11px]" />
                    )}
                    <span>Remove</span>
                  </button>
                </div>
              </div>

              <p className="text-sm text-zinc-700 bg-zinc-50 border border-zinc-100 rounded-lg p-3.5 leading-relaxed">
                {rev.comment}
              </p>

              {/* Admin Reply Box */}
              <div className="space-y-2 pt-1">
                <label className="block text-[11px] font-bold text-zinc-600 uppercase tracking-wider flex items-center gap-1.5">
                  <FaReply className="text-[#c5a059]" />
                  <span>Admin Reply (Visible on Detail Page &amp; Home Page)</span>
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={replyDrafts[rev.id] ?? ""}
                    onChange={(e) =>
                      setReplyDrafts((prev) => ({
                        ...prev,
                        [rev.id]: e.target.value,
                      }))
                    }
                    placeholder="Write an official reply to this customer..."
                    className="flex-1 px-3.5 py-2 bg-white border border-zinc-200 rounded-lg text-xs sm:text-sm text-zinc-900 focus:outline-none focus:border-[#c5a059]"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveReply(rev.id)}
                    disabled={savingId === rev.id}
                    className="px-4 py-2 bg-[#c5a059] hover:bg-[#b08c47] text-white text-xs font-bold uppercase tracking-wider rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {savingId === rev.id ? (
                      <FaSpinner className="animate-spin text-xs" />
                    ) : (
                      <FaCheck className="text-xs" />
                    )}
                    <span>Save Reply</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
