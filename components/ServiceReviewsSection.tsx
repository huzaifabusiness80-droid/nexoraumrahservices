"use client";

import { useState, useEffect, useCallback } from "react";
import { FaStar, FaTrash, FaReply, FaSpinner, FaUserCircle } from "react-icons/fa";
import { useTranslations } from "next-intl";

interface ServiceReviewItem {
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
  createdAt: string;
  canDelete?: boolean;
}

interface ServiceReviewsSectionProps {
  serviceType: string;
  itemSlug: string;
  itemName: string;
}

function getOrCreateAuthorToken(): string {
  if (typeof window === "undefined") return "";
  const key = "nexora_review_token";
  let token = window.localStorage.getItem(key);
  if (!token) {
    token = `rev_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(key, token);
  }
  return token;
}

export default function ServiceReviewsSection({
  serviceType,
  itemSlug,
  itemName,
}: ServiceReviewsSectionProps) {
  const tReviews = useTranslations("reviews");
  const [reviews, setReviews] = useState<ServiceReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Form states
  const [customerName, setCustomerName] = useState("");
  const [customerRole, setCustomerRole] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      const token = getOrCreateAuthorToken();
      const params = new URLSearchParams({
        serviceType,
        itemSlug,
        token,
      });
      const res = await fetch(`/api/reviews?${params.toString()}`);
      const data = await res.json();
      if (data?.success && Array.isArray(data.reviews)) {
        setReviews(data.reviews);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [serviceType, itemSlug]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !comment.trim()) {
      setError("Please enter your name and review comment.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccessMsg("");

    try {
      const authorToken = getOrCreateAuthorToken();
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceType,
          itemSlug,
          itemName,
          customerName: customerName.trim(),
          customerRole: customerRole.trim() || null,
          rating,
          comment: comment.trim(),
          authorToken,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Unable to submit review.");
      }

      setReviews((prev) => [data.review, ...prev]);
      setCustomerName("");
      setCustomerRole("");
      setRating(5);
      setComment("");
      setSuccessMsg(tReviews("thankYouPublished"));
    } catch (err: any) {
      setError(err?.message || tReviews("submitFailed"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm(tReviews("confirmDelete"))) return;
    setDeletingId(id);
    try {
      const token = getOrCreateAuthorToken();
      const res = await fetch(
        `/api/reviews/${id}?token=${encodeURIComponent(token)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setReviews((prev) => prev.filter((r) => r.id !== id));
      }
    } catch {
      // ignore
    } finally {
      setDeletingId(null);
    }
  };

  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : "5.0";

  return (
    <section className="mt-10 sm:mt-14 pt-8 sm:pt-10 border-t border-zinc-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <span className="text-[11px] font-bold text-[#c5a059] uppercase tracking-widest block">
            {tReviews("verifiedFeedback")}
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-zinc-900 uppercase tracking-tight">
            {tReviews("reviewsAndRatings", { count: reviews.length })}
          </h2>
        </div>

        <div className="inline-flex items-center gap-2 bg-[#faf6ed] border border-[#e8dcbf] px-4 py-2 rounded-lg self-start sm:self-auto">
          <FaStar className="text-[#f59e0b] text-base" />
          <span className="text-base font-extrabold text-zinc-900">{averageRating}</span>
          <span className="text-xs text-zinc-500">
            / 5 ({reviews.length} {reviews.length === 1 ? "review" : "reviews"})
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left: Add Review Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-zinc-200 rounded-xl p-5 sm:p-6 shadow-xs space-y-4"
        >
          <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-900 border-b border-zinc-100 pb-3">
            {tReviews("addYourReview")}
          </h3>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg">
              {error}
            </div>
          )}
          {successMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-lg">
              {successMsg}
            </div>
          )}

          <div>
            <label className="block text-[11px] font-bold text-zinc-600 uppercase tracking-wider mb-1.5">
              Your Rating *
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                  className="p-1 cursor-pointer transition-transform hover:scale-110"
                >
                  <FaStar
                    className={`text-xl ${
                      star <= rating ? "text-[#f59e0b]" : "text-zinc-200"
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-xs font-semibold text-zinc-600">
                {rating} / 5
              </span>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-zinc-600 uppercase tracking-wider mb-1">
              Your Name *
            </label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Ahmed Khan"
              className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-lg text-sm text-zinc-900 focus:outline-none focus:border-[#c5a059]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-zinc-600 uppercase tracking-wider mb-1">
              City / Country (Optional)
            </label>
            <input
              type="text"
              value={customerRole}
              onChange={(e) => setCustomerRole(e.target.value)}
              placeholder="e.g. Pilgrim from London, UK"
              className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-lg text-sm text-zinc-900 focus:outline-none focus:border-[#c5a059]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-zinc-600 uppercase tracking-wider mb-1">
              Your Review *
            </label>
            <textarea
              required
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={`Share your experience with ${itemName}...`}
              className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-lg text-sm text-zinc-900 focus:outline-none focus:border-[#c5a059]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-[#c5a059] hover:bg-[#b08c47] text-white text-xs font-bold uppercase tracking-widest rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {submitting ? (
              <>
                <FaSpinner className="animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              <span>Submit Review</span>
            )}
          </button>
        </form>

        {/* Right: Reviews List */}
        <div className="lg:col-span-7 space-y-4">
          {loading ? (
            <div className="bg-white border border-zinc-200 rounded-xl p-10 text-center text-zinc-400">
              <FaSpinner className="animate-spin text-2xl text-[#c5a059] mx-auto mb-2" />
              <p className="text-xs">Loading customer reviews...</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="bg-white border border-zinc-200 rounded-xl p-8 text-center">
              <p className="text-sm text-zinc-600 font-medium">
                No reviews yet for {itemName}.
              </p>
              <p className="text-xs text-zinc-400 mt-1">
                Be the first to share your experience using the form!
              </p>
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white border border-zinc-200 rounded-xl p-5 shadow-2xs space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <FaUserCircle className="text-3xl text-zinc-300 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-zinc-900 truncate">
                        {rev.customerName}
                      </p>
                      <p className="text-xs text-zinc-500 truncate">
                        {rev.customerRole || "Verified Customer"} •{" "}
                        {new Date(rev.createdAt).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex items-center gap-0.5 text-[#f59e0b] text-xs">
                      {[...Array(rev.rating)].map((_, i) => (
                        <FaStar key={i} />
                      ))}
                    </div>
                    {rev.canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(rev.id)}
                        disabled={deletingId === rev.id}
                        title="Remove your review"
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {deletingId === rev.id ? (
                          <FaSpinner className="animate-spin text-xs" />
                        ) : (
                          <FaTrash className="text-xs" />
                        )}
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-sm text-zinc-700 leading-relaxed">
                  {rev.comment}
                </p>

                {/* Admin Reply */}
                {rev.adminReply && (
                  <div className="bg-[#faf6ed] border-l-4 border-[#c5a059] rounded-r-lg p-3.5 space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#866526] flex items-center gap-1.5">
                      <FaReply className="text-[#c5a059]" />
                      <span>Response from Nexora Journeys</span>
                    </p>
                    <p className="text-xs sm:text-sm text-zinc-800 leading-relaxed">
                      {rev.adminReply}
                    </p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
