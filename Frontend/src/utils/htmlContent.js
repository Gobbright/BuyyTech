export const stripHtml = (value = "") => {
  if (!value) return "";
  if (typeof DOMParser !== "undefined") {
    const doc = new DOMParser().parseFromString(String(value), "text/html");
    return doc.body.textContent || "";
  }
  return String(value).replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
};
