export const normalizeRating = (value, fallback = 0) => {
  const rating = Number(value);
  if (!Number.isFinite(rating)) return fallback;
  return Math.min(5, Math.max(0, rating));
};

export const ratingLabel = (value) => {
  const rating = normalizeRating(value, 0);
  return rating ? rating.toFixed(1).replace(/\.0$/, "") : "0";
};
