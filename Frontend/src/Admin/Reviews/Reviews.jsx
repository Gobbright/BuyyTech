import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, ImageIcon, MessageSquareText, RefreshCw, Star, Trash2, X } from "lucide-react";
import { apiRequest, assetUrl } from "../../utils/api";
import { useAdminToast } from "../components/useAdminToast";
import { formatProductName } from "../../utils/text";
import { normalizeRating, ratingLabel } from "../../utils/ratings";

const reviewPhotos = (review = {}) => [...new Set([...(review.images || []), review.image].filter(Boolean))].slice(0, 5);
const reviewProductKey = (review = {}) => String(review.productId || review.productCode || review.productName || "");
const newReviewWindowMs = 3 * 24 * 60 * 60 * 1000;

const RatingStars = ({ rating }) => {
  const roundedRating = Math.round(normalizeRating(rating, 5));

  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${ratingLabel(rating)} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          size={14}
          className={index < roundedRating ? "fill-orange-400 text-orange-400" : "text-slate-200"}
        />
      ))}
    </span>
  );
};

export default function Reviews({ view = "all" }) {
  const [reviews, setReviews] = useState([]);
  const setMessage = useAdminToast();
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState("");
  const [activeProduct, setActiveProduct] = useState("All");
  const [activeRating, setActiveRating] = useState("All");
  const [activePhoto, setActivePhoto] = useState(null);
  const [newReviewCutoff, setNewReviewCutoff] = useState(0);

  const loadReviews = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await apiRequest("/products/admin/reviews");
      setNewReviewCutoff(Date.now() - newReviewWindowMs);
      setReviews(result.data || []);
      setMessage(result.data?.length ? "" : "No product reviews yet.");
    } catch (error) {
      setMessage(error.message || "Product reviews load failed.");
      setReviews([]);
    } finally {
      setIsLoading(false);
    }
  }, [setMessage]);

  useEffect(() => {
    void Promise.resolve().then(loadReviews);
  }, [loadReviews]);

  const isNewReviewsView = view === "new";
  const scopedReviews = useMemo(() => {
    if (!isNewReviewsView) return reviews;
    if (!newReviewCutoff) return [];
    return reviews.filter((review) => {
      const createdAt = new Date(review.createdAt).getTime();
      return Number.isFinite(createdAt) && createdAt >= newReviewCutoff;
    });
  }, [isNewReviewsView, newReviewCutoff, reviews]);

  const productOptions = useMemo(() => {
    const products = new Map();
    scopedReviews.forEach((review) => {
      const value = reviewProductKey(review);
      if (!value || products.has(value)) return;
      const name = formatProductName(review.productName) || "Unnamed product";
      products.set(value, {
        value,
        label: review.productCode ? `${name} — ${review.productCode}` : name,
      });
    });
    return [...products.values()].sort((first, second) => first.label.localeCompare(second.label));
  }, [scopedReviews]);

  const filteredReviews = useMemo(() => {
    return scopedReviews.filter((review) => {
      const productMatches = activeProduct === "All" || reviewProductKey(review) === activeProduct;
      const ratingMatches =
        activeRating === "All" || Math.round(normalizeRating(review.rating, 5)) === Number(activeRating);
      return productMatches && ratingMatches;
    });
  }, [activeProduct, activeRating, scopedReviews]);

  const stats = useMemo(() => {
    const total = scopedReviews.length;
    const withPhotos = scopedReviews.filter((review) => reviewPhotos(review).length > 0).length;
    const products = new Set(scopedReviews.map(reviewProductKey).filter(Boolean)).size;
    const average = total
      ? scopedReviews.reduce((sum, review) => sum + normalizeRating(review.rating, 5), 0) / total
      : 0;
    return { total, products, withPhotos, average: average ? average.toFixed(1).replace(/\.0$/, "") : "0" };
  }, [scopedReviews]);

  const deleteReview = async (review) => {
    if (!window.confirm("Delete this customer review and all uploaded photos?")) return;
    try {
      setDeletingId(review._id);
      await apiRequest(`/products/admin/reviews/${review.productId}/${review._id}`, { method: "DELETE" });
      setReviews((current) => current.filter((item) => item._id !== review._id));
      setMessage("Review and uploaded photos deleted.");
    } catch (error) {
      setMessage(error.message || "Review delete failed.");
    } finally {
      setDeletingId("");
    }
  };

  return (
    <div className="flex min-h-full flex-col">
      <div className="mb-5 flex shrink-0 flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-950">
            {isNewReviewsView ? "New Product Reviews" : "All Product Reviews"}
          </h2>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            {isNewReviewsView
              ? "Reviews received during the last 3 days."
              : "View and delete customer ratings, comments, and photos from every product."}
          </p>
        </div>
        <button
          type="button"
          onClick={loadReviews}
          disabled={isLoading}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-[#13b981] px-5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#2f5bea] disabled:cursor-not-allowed disabled:opacity-60 lg:self-start"
        >
          <RefreshCw size={17} /> {isLoading ? "Loading..." : "Refresh"}
        </button>
      </div>

      <section className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-slate-400">Total Reviews</p>
          <p className="mt-2 text-2xl font-extrabold text-slate-950">{stats.total}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-slate-400">Average Rating</p>
          <p className="mt-2 text-2xl font-extrabold text-amber-500">{stats.average}/5</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-slate-400">Products Reviewed</p>
          <p className="mt-2 text-2xl font-extrabold text-slate-950">{stats.products}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-slate-400">Reviews With Photos</p>
          <p className="mt-2 text-2xl font-extrabold text-[#2f5bea]">{stats.withPhotos}</p>
        </div>
      </section>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="shrink-0 border-b border-slate-100 px-5 py-4">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <label className="grid gap-1.5 text-xs font-extrabold uppercase tracking-[0.1em] text-slate-500">
              Filter by product
              <select
                value={activeProduct}
                onChange={(event) => setActiveProduct(event.target.value)}
                aria-label="Filter reviews by product"
                className="h-11 min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold normal-case tracking-normal text-slate-700 outline-none transition focus:border-[#13b981] focus:ring-2 focus:ring-[#13b981]/20 sm:min-w-80"
              >
                <option value="All">All Products ({stats.products})</option>
                {productOptions.map((product) => (
                  <option key={product.value} value={product.value}>{product.label}</option>
                ))}
              </select>
            </label>
            <div className="flex flex-wrap gap-2">
              {["All", "5", "4", "3", "2", "1"].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => setActiveRating(rating)}
                  className={`rounded-full px-4 py-2 text-xs font-extrabold transition ${
                    activeRating === rating
                      ? "bg-[#13b981] text-white"
                      : "bg-slate-50 text-slate-600 hover:bg-amber-50 hover:text-amber-700"
                  }`}
                >
                  {rating === "All" ? "All Ratings" : `${rating} Star`}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-3 text-xs font-bold text-slate-400">Showing {filteredReviews.length} of {scopedReviews.length} reviews</p>
        </div>

        <div className="min-h-0 flex-1 overflow-auto">
          <div className="grid gap-4 p-4 xl:grid-cols-2">
            {filteredReviews.map((review) => {
              const photos = reviewPhotos(review);
              return (
                <article key={review._id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-start gap-4">
                    <img src={assetUrl(review.productImage)} alt="" className="h-20 w-16 shrink-0 rounded-2xl bg-amber-50 object-cover" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-[11px] font-black text-amber-700">{review.productCode || "Product"}</span>
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-black text-slate-600">{review.category || "Category"}</span>
                      </div>
                      <h3 className="mt-2 line-clamp-2 break-words text-base font-extrabold text-slate-950">{formatProductName(review.productName)}</h3>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <RatingStars rating={review.rating} />
                        <span className="text-xs font-black text-amber-500">{ratingLabel(review.rating)}</span>
                        <span className="text-xs font-semibold text-slate-400">{new Date(review.createdAt).toLocaleString("en-IN")}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 rounded-2xl bg-slate-50 p-4">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-500">
                      <MessageSquareText size={14} />
                      <span>{review.name || "Customer"}</span>
                      <span>{review.email || "No email"}</span>
                    </div>
                    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">{review.comment}</p>
                  </div>

                  {photos.length > 0 ? (
                    <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5">
                      {photos.map((photo, index) => (
                        <button
                          key={photo}
                          type="button"
                          onClick={() => setActivePhoto({ src: assetUrl(photo), label: `${review.name || "Customer"} review photo ${index + 1}` })}
                          className="group aspect-square overflow-hidden rounded-xl bg-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-400"
                          aria-label={`Open review photo ${index + 1}`}
                        >
                          <img src={assetUrl(photo)} alt="Review upload" className="h-full w-full object-cover transition group-hover:scale-105" />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-4 flex items-center gap-2 rounded-2xl bg-slate-50 px-4 py-3 text-xs font-bold text-slate-500">
                      <ImageIcon size={15} /> No photos added for this review.
                    </p>
                  )}

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <Link
                      to={`/product/${review.productCode || review.productId}`}
                      className="flex h-11 items-center justify-center gap-2 rounded-2xl bg-[#eef4ff] text-sm font-black text-[#2f5bea] !no-underline transition hover:bg-[#13b981] hover:text-white"
                    >
                      <ExternalLink size={16} /> Open Product
                    </Link>
                    <button
                      type="button"
                      onClick={() => deleteReview(review)}
                      disabled={deletingId === review._id}
                      className="flex h-11 items-center justify-center gap-2 rounded-2xl bg-red-50 text-sm font-black text-red-700 transition hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Trash2 size={16} /> {deletingId === review._id ? "Deleting..." : "Delete Review"}
                    </button>
                  </div>
                </article>
              );
            })}

            {!filteredReviews.length && (
              <div className="rounded-2xl bg-slate-50 px-5 py-12 text-center text-sm font-bold text-slate-500 xl:col-span-2">
                {isLoading ? "Loading reviews..." : "No reviews found for this filter."}
              </div>
            )}
          </div>
        </div>
      </div>

      {activePhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 px-4 py-6" onClick={() => setActivePhoto(null)}>
          <div className="relative max-h-[92vh] w-full max-w-4xl" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              onClick={() => setActivePhoto(null)}
              className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-white text-slate-900 shadow-lg transition hover:bg-red-600 hover:text-white"
              aria-label="Close review photo"
            >
              <X size={18} />
            </button>
            <img src={activePhoto.src} alt={activePhoto.label} className="max-h-[92vh] w-full rounded-2xl bg-white object-contain shadow-2xl" />
          </div>
        </div>
      )}
    </div>
  );
}

