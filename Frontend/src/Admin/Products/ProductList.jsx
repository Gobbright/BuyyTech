import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, Check, FileText, ImagePlus, Pencil, Plus, Star, Trash2, UploadCloud, Video, X } from "lucide-react";
import { apiRequest, assetUrl, handleProductImageError, productImageAlt, productImageNameAt } from "../../utils/api";
import { stripHtml } from "../../utils/htmlContent";
import ProductDescriptionEditor from "./ProductDescriptionEditor";
import { useAdminToast } from "../components/useAdminToast";
import { defaultProductSizes, mergeSizeOptions, productSizeOptions } from "./productSizeOptions";

const MAX_IMAGES = 5;
const MIN_IMAGES = 2;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_VIDEO_SIZE = 50 * 1024 * 1024;
const MAX_PDF_SIZE = 10 * 1024 * 1024;
const imageTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const videoTypes = new Set(["video/mp4", "video/webm", "video/quicktime"]);
const statusStyles = {
  Active: "bg-green-50 text-green-700",
  "Low Stock": "bg-amber-50 text-amber-700",
  "Out of Stock": "bg-red-50 text-red-700",
};

const taxOptions = ["0", "5", "12", "18", "28"];

const calculateDiscountedPrice = (price, discount) => {
  const priceValue = Number(price || 0);
  const discountValue = Number(discount || 0);

  if (!priceValue || !discountValue) {
    return priceValue;
  }

  return Math.max(0, Math.round(priceValue - (priceValue * discountValue) / 100));
};

const normalizeCategories = (items) =>
  items.map((category) => ({
    ...category,
    subcategories: (category.subcategories || [])
      .filter((subcategory) => typeof subcategory === "string" || Number(subcategory.status ?? 1) === 1)
      .map((subcategory) => (typeof subcategory === "string" ? subcategory : subcategory.name))
      .filter(Boolean),
  }));

const parseSizes = (size) =>
  String(size || "M")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const quantityValueFor = (entries = [], size) => {
  const match = entries.find((item) => item.size === size);
  return match?.quantity ?? "";
};

const syncSizeQuantities = (sizes = [], entries = [], fallbackStock = 0) => {
  const normalizedEntries = Array.isArray(entries) ? entries : [];
  const hasSavedQuantity = normalizedEntries.some((item) => Number(item.quantity || 0) > 0);

  return sizes.map((size, index) => ({
    size,
    quantity: hasSavedQuantity ? quantityValueFor(normalizedEntries, size) : index === 0 ? fallbackStock || "" : "",
  }));
};

const totalSizeStock = (entries = []) =>
  entries.reduce((total, item) => {
    const quantity = Number(item.quantity || 0);
    return total + (Number.isFinite(quantity) && quantity > 0 ? Math.floor(quantity) : 0);
  }, 0);

const sizeQuantityLabel = (product) =>
  (Array.isArray(product.sizeQuantities) && product.sizeQuantities.length
    ? product.sizeQuantities.map((item) => `${item.size}: ${Number(item.quantity || 0)}`).join(", ")
    : product.size || "-");

const productImageValues = (product = {}) =>
  [...new Set([product.image, ...(product.images || [])].filter(Boolean))].slice(0, MAX_IMAGES);

const revokeLocalPreviews = (items = []) => {
  items.forEach((item) => {
    if (!item.existing && item.preview) URL.revokeObjectURL(item.preview);
  });
};

export default function ProductList() {
  const editImageInputRef = useRef(null);
  const editVideoInputRef = useRef(null);
  const editPdfInputRef = useRef(null);
  const [categories, setCategories] = useState([]);
  const [activeView, setActiveView] = useState("products");
  const [activeFilter, setActiveFilter] = useState("All");
  const [products, setProducts] = useState([]);
  const [deletedProducts, setDeletedProducts] = useState([]);
  const setMessage = useAdminToast();
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [editImages, setEditImages] = useState([]);
  const [editMainImageIndex, setEditMainImageIndex] = useState(0);
  const [editVideoFile, setEditVideoFile] = useState(null);
  const [editPdfFile, setEditPdfFile] = useState(null);
  const [removeExistingVideo, setRemoveExistingVideo] = useState(false);
  const [removeExistingPdf, setRemoveExistingPdf] = useState(false);
  const [imageDeleteTarget, setImageDeleteTarget] = useState(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [permanentDeleteTarget, setPermanentDeleteTarget] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const editImagesRef = useRef(editImages);

  useEffect(() => {
    editImagesRef.current = editImages;
  }, [editImages]);

  useEffect(() => () => revokeLocalPreviews(editImagesRef.current), []);

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const [activeResult, deletedResult, categoryResult] = await Promise.all([
        apiRequest("/products"),
        apiRequest("/products/admin/list?status=0"),
        apiRequest("/categories"),
      ]);
      setProducts(activeResult.data);
      setDeletedProducts(deletedResult.data);
      if (categoryResult.data.length) {
        setCategories(normalizeCategories(categoryResult.data));
      }
    } catch (error) {
      setMessage(error.message || "Products load failed.");
    } finally {
      setIsLoading(false);
    }
  }, [setMessage]);

  useEffect(() => {
    void Promise.resolve().then(loadProducts);
  }, [loadProducts]);

  const filteredProducts =
    activeFilter === "All"
      ? products
      : products.filter((product) => product.category === activeFilter);
  const visibleProducts = activeView === "products" ? filteredProducts : deletedProducts;
  const emptyMessage =
    activeView === "products"
      ? "No products found for this filter."
      : "Deleted products empty.";

  const startEdit = (product) => {
    revokeLocalPreviews(editImagesRef.current);
    const nextImages = productImageValues(product).map((value) => ({
      id: `existing-${value}`,
      value,
      preview: assetUrl(value),
      existing: true,
    }));

    setEditingId(product._id);
    const sizes = parseSizes(product.size);
    setEditForm({
      ...product,
      price: product.originalPrice ?? product.price,
      sizes,
      sizeQuantities: syncSizeQuantities(sizes, product.sizeQuantities, product.stock),
    });
    setEditImages(nextImages);
    editImagesRef.current = nextImages;
    setEditMainImageIndex(0);
    setEditVideoFile(null);
    setEditPdfFile(null);
    setRemoveExistingVideo(false);
    setRemoveExistingPdf(false);
    setImageDeleteTarget(null);
    setIsSavingEdit(false);
    setMessage("");
  };

  const updateEditField = (field, value) => {
    setEditForm((current) => {
      const next = { ...current, [field]: value };
      if (field === "name" || field === "subcategory") {
        const context = {
          category: current.category,
          subcategory: field === "subcategory" ? value : current.subcategory,
          name: field === "name" ? value : current.name,
        };
        const options = productSizeOptions(context);
        const validSizes = (current.sizes || parseSizes(current.size)).filter((size) => options.includes(size));
        next.sizes = validSizes.length ? validSizes : defaultProductSizes(context);
        next.sizeQuantities = syncSizeQuantities(next.sizes, current.sizeQuantities, current.stock);
      }
      return next;
    });
  };

  const toggleEditSize = (size) => {
    setEditForm((current) => {
      const currentSizes = current.sizes || parseSizes(current.size);
      const nextSizes = currentSizes.includes(size)
        ? currentSizes.filter((item) => item !== size)
        : [...currentSizes, size];

      return {
        ...current,
        sizes: nextSizes.length ? nextSizes : [editSizeOptions[0] || "M"],
        sizeQuantities: syncSizeQuantities(nextSizes.length ? nextSizes : [editSizeOptions[0] || "M"], current.sizeQuantities, current.stock),
      };
    });
  };

  const handleEditImageChange = (event) => {
    const selectedFiles = [...(event.target.files || [])];
    event.target.value = "";

    if (!selectedFiles.length) return;

    const remaining = MAX_IMAGES - editImages.length;
    if (remaining <= 0 || selectedFiles.length > remaining) {
      setMessage(`Only ${Math.max(remaining, 0)} more image${remaining === 1 ? "" : "s"} can be added. Maximum is ${MAX_IMAGES}.`);
      return;
    }

    const invalidType = selectedFiles.find((file) => !imageTypes.has(file.type));
    const oversized = selectedFiles.find((file) => file.size > MAX_IMAGE_SIZE);
    if (invalidType) {
      setMessage("Images must be JPG, PNG, WEBP or GIF.");
      return;
    }
    if (oversized) {
      setMessage(`${oversized.name} is larger than 5 MB.`);
      return;
    }

    const nextItems = selectedFiles.map((file) => ({
      id: `new-${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2)}`,
      file,
      preview: URL.createObjectURL(file),
      existing: false,
    }));

    setEditImages((current) => [...current, ...nextItems]);
    setMessage("");
  };

  const requestEditImageDelete = (index) => {
    const item = editImages[index];
    if (!item) return;

    setImageDeleteTarget({
      id: item.id,
      name: item.existing ? productImageNameAt(editForm, index) : item.file?.name,
    });
  };

  const confirmEditImageDelete = () => {
    if (!imageDeleteTarget) return;

    const removedIndex = editImages.findIndex((item) => item.id === imageDeleteTarget.id);
    if (removedIndex < 0) {
      setImageDeleteTarget(null);
      return;
    }

    const removed = editImages[removedIndex];
    const currentMainId = editImages[editMainImageIndex]?.id;
    const nextImages = editImages.filter((item) => item.id !== imageDeleteTarget.id);
    const nextMainIndex = nextImages.findIndex((item) => item.id === currentMainId);

    if (!removed.existing && removed.preview) URL.revokeObjectURL(removed.preview);
    setEditImages(nextImages);
    setEditMainImageIndex(nextMainIndex >= 0 ? nextMainIndex : 0);
    setImageDeleteTarget(null);
  };

  const handleEditVideo = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!videoTypes.has(file.type)) {
      setMessage("Video must be MP4, WEBM or MOV.");
      return;
    }
    if (file.size > MAX_VIDEO_SIZE) {
      setMessage(`${file.name} is larger than 50 MB.`);
      return;
    }
    setEditVideoFile(file);
    setRemoveExistingVideo(false);
    setMessage("");
  };

  const handleEditPdf = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.type !== "application/pdf") {
      setMessage("Document must be a PDF file.");
      return;
    }
    if (file.size > MAX_PDF_SIZE) {
      setMessage(`${file.name} is larger than 10 MB.`);
      return;
    }
    setEditPdfFile(file);
    setRemoveExistingPdf(false);
    setMessage("");
  };

  const saveEdit = async () => {
    if (isSavingEdit) return;

    const nextSizeQuantities = syncSizeQuantities(editForm?.sizes || parseSizes(editForm?.size), editForm?.sizeQuantities, editForm?.stock);
    const nextStockTotal = totalSizeStock(nextSizeQuantities);
    if (!editForm?.name?.trim() || editForm.price === "") {
      setMessage("Enter the product name and price.");
      return;
    }
    if (editImages.length < MIN_IMAGES || editImages.length > MAX_IMAGES) {
      setMessage(`Product must have ${MIN_IMAGES} to ${MAX_IMAGES} images.`);
      return;
    }

    setIsSavingEdit(true);
    try {
      const payload = new FormData();
      const fields = {
        name: editForm.name.trim(),
        category: editForm.category,
        subcategory: editForm.subcategory || "",
        originalPrice: Number(editForm.price),
        price: calculateDiscountedPrice(editForm.price, editForm.discount),
        stock: nextStockTotal,
        tax: Number(editForm.tax || 0),
        size: (editForm.sizes || parseSizes(editForm.size)).join(", "),
        sizeQuantities: JSON.stringify(nextSizeQuantities.map((item) => ({ size: item.size, quantity: Number(item.quantity || 0) }))),
        discount: editForm.discount === "" ? 0 : Number(editForm.discount || 0),
        hsn: editForm.hsn?.trim() || "",
        altText: editForm.altText?.trim() || "",
        metaTitle: editForm.metaTitle?.trim() || "",
        metaKeywords: editForm.metaKeywords?.trim() || "",
        description: editForm.description?.trim() || "",
        mainImageIndex: editMainImageIndex,
        removeVideo: removeExistingVideo,
        removePdf: removeExistingPdf,
      };
      Object.entries(fields).forEach(([key, value]) => payload.append(key, String(value)));

      let uploadIndex = 0;
      const galleryItems = editImages.map((item) => {
        if (item.existing) return { type: "existing", value: item.value };
        const currentUploadIndex = uploadIndex;
        uploadIndex += 1;
        payload.append("images", item.file);
        return { type: "upload", index: currentUploadIndex };
      });
      payload.append("galleryItems", JSON.stringify(galleryItems));
      if (editVideoFile) payload.append("video", editVideoFile);
      if (editPdfFile) payload.append("pdf", editPdfFile);

      const result = await apiRequest(`/products/${editingId}`, {
        method: "PUT",
        body: payload,
      });
      setProducts((currentProducts) =>
        currentProducts.map((product) => (product._id === editingId ? result.data : product))
      );
      revokeLocalPreviews(editImages);
      setMessage("Product updated successfully.");
      setEditingId(null);
      setEditForm(null);
      setEditImages([]);
      editImagesRef.current = [];
      setEditMainImageIndex(0);
      setEditVideoFile(null);
      setEditPdfFile(null);
      setRemoveExistingVideo(false);
      setRemoveExistingPdf(false);
      setImageDeleteTarget(null);
    } catch (error) {
      setMessage(error.message || "Product update failed.");
    } finally {
      setIsSavingEdit(false);
    }
  };

  const cancelEdit = () => {
    if (isSavingEdit) return;
    revokeLocalPreviews(editImages);
    setEditingId(null);
    setEditForm(null);
    setEditImages([]);
    editImagesRef.current = [];
    setEditMainImageIndex(0);
    setEditVideoFile(null);
    setEditPdfFile(null);
    setRemoveExistingVideo(false);
    setRemoveExistingPdf(false);
    setImageDeleteTarget(null);
    setMessage("");
  };

  const openDeleteModal = (product) => {
    setDeleteTarget(product);
    setMessage("");
  };

  const deleteProduct = async () => {
    if (!deleteTarget) {
      return;
    }

    try {
      const result = await apiRequest(`/products/${deleteTarget._id}`, { method: "DELETE" });
      setProducts((currentProducts) => currentProducts.filter((product) => product._id !== deleteTarget._id));
      setDeletedProducts((currentProducts) => [result.data, ...currentProducts]);
      setMessage("Product has been moved to deleted status. It will be permanently deleted after 30 days.");
      setDeleteTarget(null);
    } catch (error) {
      setMessage(error.message || "Product delete failed.");
    }
  };

  const permanentlyDeleteProduct = async () => {
    if (!permanentDeleteTarget) return;

    try {
      await apiRequest(`/products/${permanentDeleteTarget._id}/permanent`, { method: "DELETE" });
      setDeletedProducts((currentProducts) =>
        currentProducts.filter((product) => product._id !== permanentDeleteTarget._id)
      );
      setMessage("Product permanently deleted successfully.", "success");
      setPermanentDeleteTarget(null);
    } catch (error) {
      setMessage(error.message || "Product permanent delete failed.", "error");
    }
  };

  const activeEditCategory = editForm?.category ?? categories[0]?.name ?? "";
  const activeEditCategoryData = categories.find((category) => category.name === activeEditCategory) ?? { subcategories: [] };
  const editSellingPrice = editForm ? calculateDiscountedPrice(editForm.price, editForm.discount) : 0;
  const editSizeOptions = editForm
    ? mergeSizeOptions(
        productSizeOptions({ category: activeEditCategory, subcategory: editForm.subcategory, name: editForm.name }),
        editForm.sizes || parseSizes(editForm.size),
      )
    : [];
  const editSizeQuantities = editForm ? syncSizeQuantities(editForm.sizes || parseSizes(editForm.size), editForm.sizeQuantities, editForm.stock) : [];
  const editStockTotal = totalSizeStock(editSizeQuantities);
  return (
    <div className="flex min-h-full flex-col">
      <div className="mb-5 flex shrink-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-950">Product List</h2>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            Product table with working demo edit and delete actions.
          </p>
        </div>
        <Link
          to="/admin/products/add"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-[#13b981] px-5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#2f5bea] sm:self-start"
        >
          <Plus size={17} />
          Add Product
        </Link>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="shrink-0 border-b border-slate-100 px-5 py-4">
          <div className="flex flex-wrap gap-2">
            {["All", ...categories.map((category) => category.name)].map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => {
                  setActiveView("products");
                  setActiveFilter(filter);
                }}
                className={`rounded-full px-4 py-2 text-xs font-extrabold transition ${
                  activeView === "products" && activeFilter === filter
                    ? "bg-[#13b981] text-white"
                    : "bg-slate-50 text-slate-600 hover:bg-amber-50 hover:text-amber-700"
                }`}
              >
                {filter}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setActiveView("deleted")}
              className={`rounded-full px-4 py-2 text-xs font-extrabold transition ${
                activeView === "deleted"
                  ? "bg-red-600 text-white"
                  : "bg-red-50 text-red-700 hover:bg-red-100"
              }`}
            >
              Deleted Products
            </button>
            <span className="inline-flex items-center rounded-full bg-slate-50 px-3 py-2 text-xs font-bold text-slate-500">Auto delete after 30 days</span>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-auto">
          <table className="admin-responsive-table w-full min-w-[920px] text-left">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase tracking-[0.12em] text-slate-400">
                <th className="px-5 py-4 font-extrabold">Image</th>
                <th className="px-5 py-4 font-extrabold">Name</th>
                <th className="px-5 py-4 font-extrabold">Category</th>
                <th className="px-5 py-4 font-extrabold">Price</th>
                <th className="px-5 py-4 font-extrabold">Size</th>
                <th className="px-5 py-4 font-extrabold">Stock</th>
                {activeView === "deleted" && <th className="px-5 py-4 font-extrabold">Deleted At</th>}
                <th className="px-5 py-4 font-extrabold">Last Action</th>
              </tr>
            </thead>
            <tbody>
              {visibleProducts.map((product) => (
                <tr key={product._id} className="border-b border-slate-100 text-sm">
                  <td data-label="Image" className="px-5 py-4">
                    {product.image ? (
                      <div className="grid w-32 gap-1"><img src={assetUrl(product.image)} alt={productImageAlt(product)} onError={(event) => handleProductImageError(event, product)} className="h-12 w-12 rounded-2xl object-cover" /><span className="break-all text-[10px] font-bold leading-4 text-slate-500" title={productImageNameAt(product, 0)}>{productImageNameAt(product, 0)}</span></div>
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-xs font-extrabold text-slate-500">
                        IMG
                      </div>
                    )}
                  </td>
                  <td data-label="Name" className="px-5 py-4">
                    <p className="font-extrabold text-slate-950">{product.name}</p>
                    <p className="mt-1 text-xs font-bold text-slate-400">
                      {product.productCode || `PRD-${String(product._id).slice(-5).toUpperCase()}`}
                    </p>
                  </td>
                  <td data-label="Category" className="px-5 py-4">
                    <p className="font-bold text-slate-700">{product.category}</p>
                    <p className="mt-1 text-xs font-semibold text-slate-400">{product.subcategory || "-"}</p>
                  </td>
                  <td data-label="Price" className="px-5 py-4">
                    <p className="font-extrabold text-[#2f5bea]">
                      Rs. {Number(product.price).toLocaleString("en-IN")}
                    </p>
                    {Number(product.discount || 0) > 0 && (
                      <p className="mt-1 text-xs font-semibold text-amber-500">
                        {Number(product.discount)}% off
                      </p>
                    )}
                    {product.originalPrice && Number(product.originalPrice) !== Number(product.price) && (
                      <p className="text-xs font-semibold text-slate-400 line-through">
                        Rs. {Number(product.originalPrice).toLocaleString("en-IN")}
                      </p>
                    )}
                  </td>
                  <td data-label="Size" className="px-5 py-4">
                    <p className="font-semibold text-slate-600">{product.size || "-"}</p>
                    <p className="mt-1 max-w-44 text-[11px] font-bold leading-5 text-slate-400">
                      {sizeQuantityLabel(product)}
                    </p>
                  </td>
                  <td data-label="Stock" className="px-5 py-4">
                    <p className="font-extrabold text-slate-700">{product.stock}</p>
                    <span className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-extrabold ${statusStyles[product.stockStatus] ?? "bg-slate-100 text-slate-600"}`}>
                      {product.stockStatus || "Active"}
                    </span>
                  </td>
                  {activeView === "deleted" && (
                    <td data-label="Deleted At" className="px-5 py-4 font-semibold text-slate-600">
                      {product.deletedAt ? new Date(product.deletedAt).toLocaleString("en-IN") : "-"}
                    </td>
                  )}
                  <td data-label="Action" className="px-5 py-4">
                    {activeView === "products" ? (
                      <div className="flex flex-nowrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(product)}
                          className="flex h-9 items-center gap-1 rounded-full bg-[#eef4ff] px-3 text-xs font-extrabold text-[#2f5bea] transition hover:bg-[#13b981] hover:text-white"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => openDeleteModal(product)}
                          className="flex h-9 items-center gap-1 rounded-full bg-red-50 px-3 text-xs font-extrabold text-red-700 transition hover:bg-red-600 hover:text-white"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPermanentDeleteTarget(product)}
                        aria-label={`Permanently delete ${product.name}`}
                        title="Permanently delete product"
                        className="grid h-9 w-9 place-items-center rounded-full bg-red-100 text-red-700 transition hover:bg-red-700 hover:text-white"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {visibleProducts.length === 0 && (
                <tr>
                  <td data-label="" colSpan={activeView === "deleted" ? 8 : 7} className="px-5 py-10 text-center text-sm font-bold text-slate-500">
                    {isLoading ? "Loading products..." : emptyMessage}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4 py-6">
          <div className="flex max-h-[92vh] w-full max-w-5xl flex-col rounded-3xl bg-white p-5 shadow-2xl">
            <div className="mb-5 flex shrink-0 items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-extrabold text-slate-950">Edit Product</h3>
                <p className="mt-1 text-sm font-semibold text-slate-500">Update product details.</p>
              </div>
              <button
                type="button"
                onClick={cancelEdit}
                disabled={isSavingEdit}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-800 hover:text-white"
                aria-label="Close edit modal"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                saveEdit();
              }}
              className="grid min-h-0 gap-4 overflow-y-auto pr-1"
            >
              <input
                ref={editImageInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleEditImageChange}
                className="hidden"
              />
              <input
                ref={editVideoInputRef}
                type="file"
                accept="video/mp4,video/webm,video/quicktime,.mov"
                onChange={handleEditVideo}
                className="hidden"
              />
              <input
                ref={editPdfInputRef}
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleEditPdf}
                className="hidden"
              />
              <section className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="flex items-center gap-2 text-sm font-extrabold text-slate-950">
                      <ImagePlus size={18} className="text-amber-500" /> Product Images
                    </h4>
                    <p className="mt-1 text-xs font-bold text-slate-500">Keep {MIN_IMAGES}-{MAX_IMAGES} images. Select one as main.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => editImageInputRef.current?.click()}
                    disabled={editImages.length >= MAX_IMAGES}
                    className="flex h-10 items-center justify-center gap-2 rounded-2xl bg-[#13b981] px-4 text-xs font-extrabold text-white transition hover:bg-[#2f5bea] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <UploadCloud size={16} /> Add Image ({editImages.length}/{MAX_IMAGES})
                  </button>
                </div>

                {editImages.length > 0 ? (
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                    {editImages.map((item, index) => (
                      <div
                        key={item.id}
                        className={`group relative aspect-[4/5] overflow-hidden rounded-2xl bg-white ring-2 ${
                          editMainImageIndex === index ? "ring-amber-500" : "ring-transparent"
                        }`}
                      >
                        <img src={item.preview} alt={editForm.altText?.trim() || editForm.name?.trim() || `Product ${index + 1}`} className="h-full w-full object-cover" />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-2 pt-8">
                          <p className="mb-2 truncate text-[10px] font-bold text-white" title={item.existing ? productImageNameAt(editForm, index) : item.file?.name}>{item.existing ? productImageNameAt(editForm, index) : item.file?.name}</p>
                          <div className="flex items-center justify-between gap-1">
                          <button
                            type="button"
                            onClick={() => setEditMainImageIndex(index)}
                            className={`rounded-full px-2 py-1 text-[10px] font-black ${
                              editMainImageIndex === index ? "bg-amber-500 text-white" : "bg-white/90 text-slate-800"
                            }`}
                          >
                            {editMainImageIndex === index ? (
                              <><Star className="mr-1 inline fill-current" size={11} />Main</>
                            ) : (
                              "Set main"
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => requestEditImageDelete(index)}
                            aria-label={`Remove image ${index + 1}`}
                            className="grid h-7 w-7 place-items-center rounded-full bg-red-500 text-white"
                          >
                            <Trash2 size={13} />
                          </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => editImageInputRef.current?.click()}
                    className="mt-4 flex min-h-28 w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#13b981]/50 bg-white text-sm font-extrabold text-[#2f5bea]"
                  >
                    <UploadCloud size={20} /> Upload Product Images
                  </button>
                )}
              </section>
              <section className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <div>
                  <h4 className="text-sm font-extrabold text-slate-950">Product Video & PDF</h4>
                  <p className="mt-1 text-xs font-bold text-slate-500">Optional · video up to 50 MB, PDF up to 10 MB.</p>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div className="min-w-0 rounded-2xl border border-violet-200 bg-white p-3">
                    <Video className="text-violet-700" size={19} />
                    <p className="mt-2 truncate text-xs font-black text-slate-900" title={editVideoFile?.name || editForm.videoName}>
                      {editVideoFile?.name || (!removeExistingVideo && editForm.videoName) || "No video"}
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button type="button" onClick={() => editVideoInputRef.current?.click()} className="rounded-full bg-violet-100 px-3 py-1.5 text-[10px] font-black text-violet-800">
                        {editVideoFile || (!removeExistingVideo && editForm.video) ? "Change" : "Upload"}
                      </button>
                      {(editVideoFile || (!removeExistingVideo && editForm.video)) && (
                        <button type="button" onClick={() => { setEditVideoFile(null); setRemoveExistingVideo(true); }} className="rounded-full bg-red-100 px-3 py-1.5 text-[10px] font-black text-red-700">Remove</button>
                      )}
                    </div>
                  </div>
                  <div className="min-w-0 rounded-2xl border border-red-200 bg-white p-3">
                    <FileText className="text-red-700" size={19} />
                    <p className="mt-2 truncate text-xs font-black text-slate-900" title={editPdfFile?.name || editForm.pdfName}>
                      {editPdfFile?.name || (!removeExistingPdf && editForm.pdfName) || "No PDF"}
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button type="button" onClick={() => editPdfInputRef.current?.click()} className="rounded-full bg-red-100 px-3 py-1.5 text-[10px] font-black text-red-800">
                        {editPdfFile || (!removeExistingPdf && editForm.pdf) ? "Change" : "Upload"}
                      </button>
                      {(editPdfFile || (!removeExistingPdf && editForm.pdf)) && (
                        <button type="button" onClick={() => { setEditPdfFile(null); setRemoveExistingPdf(true); }} className="rounded-full bg-slate-200 px-3 py-1.5 text-[10px] font-black text-slate-700">Remove</button>
                      )}
                    </div>
                  </div>
                </div>
              </section>
              <input
                value={editForm.name}
                onChange={(event) => updateEditField("name", event.target.value)}
                className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-[#13b981] focus:bg-white"
                placeholder="Product Name"
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <select
                  value={editForm.category}
                  onChange={(event) => {
                    const nextCategory = event.target.value;
                    const nextCategoryData = categories.find((category) => category.name === nextCategory) ?? { subcategories: [] };
                    setEditForm((current) => ({
                      ...current,
                      category: nextCategory,
                      subcategory: nextCategoryData.subcategories[0] || "",
                      sizes: defaultProductSizes({ category: nextCategory, subcategory: nextCategoryData.subcategories[0] || "", name: current.name }),
                      sizeQuantities: syncSizeQuantities(defaultProductSizes({ category: nextCategory, subcategory: nextCategoryData.subcategories[0] || "", name: current.name }), current.sizeQuantities, current.stock),
                    }));
                  }}
                  className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-[#13b981] focus:bg-white"
                >
                  {categories.map((category) => (
                    <option key={category.name}>{category.name}</option>
                  ))}
                </select>
                <select
                  value={editForm.subcategory}
                  onChange={(event) => updateEditField("subcategory", event.target.value)}
                  className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-[#13b981] focus:bg-white"
                >
                  {activeEditCategoryData.subcategories.map((subcategory) => (
                    <option key={subcategory}>{subcategory}</option>
                  ))}
                </select>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <input
                  value={editForm.price}
                  type="number"
                  min="1"
                  onChange={(event) => updateEditField("price", event.target.value)}
                  className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-[#13b981] focus:bg-white"
                  placeholder="Original Price"
                />
                <input
                  value={`Total stock: ${editStockTotal}`}
                  readOnly
                  className="h-12 rounded-2xl border border-slate-200 bg-slate-100 px-4 text-sm font-black text-slate-700 outline-none"
                />
                <input
                  value={editForm.productCode || ""}
                  readOnly
                  className="h-12 rounded-2xl border border-slate-200 bg-slate-100 px-4 text-sm font-semibold text-slate-500 outline-none"
                  placeholder="Product Code"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-4">
                <select
                  value={editForm.tax ?? "0"}
                  onChange={(event) => updateEditField("tax", event.target.value)}
                  className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-[#13b981] focus:bg-white"
                >
                  {taxOptions.map((tax) => (
                    <option key={tax} value={tax}>
                      Tax {tax}%
                    </option>
                  ))}
                </select>
                <div className="flex min-h-12 flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2">
                  {editSizeOptions.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => toggleEditSize(size)}
                      className={`h-8 rounded-full border px-2.5 text-[11px] font-extrabold transition ${
                        (editForm.sizes || parseSizes(editForm.size)).includes(size)
                          ? "border-[#13b981] bg-[#13b981] text-white"
                          : "border-slate-200 bg-white text-slate-700 hover:border-[#13b981]"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                <div className="sm:col-span-4 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-2 lg:grid-cols-4">
                  {editSizeQuantities.map((item) => (
                    <label key={item.size} className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 ring-1 ring-slate-200">
                      <span className="grid h-8 min-w-10 place-items-center rounded-lg bg-slate-100 text-[11px] font-black text-slate-800">
                        {item.size}
                      </span>
                      <input
                        value={item.quantity}
                        type="number"
                        min="0"
                        onChange={(event) =>
                          updateEditField(
                            "sizeQuantities",
                            editSizeQuantities.map((entry) =>
                              entry.size === item.size ? { ...entry, quantity: event.target.value } : entry
                            )
                          )
                        }
                        className="h-9 min-w-0 flex-1 rounded-lg border border-slate-200 px-2 text-xs font-bold outline-none focus:border-[#13b981]"
                        placeholder="Qty"
                      />
                    </label>
                  ))}
                </div>
                <input
                  value={editForm.discount ?? ""}
                  type="number"
                  min="0"
                  onChange={(event) => updateEditField("discount", event.target.value)}
                  className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-[#13b981] focus:bg-white"
                  placeholder="Discount %"
                />
                <input
                  value={editForm.hsn ?? ""}
                  onChange={(event) => updateEditField("hsn", event.target.value)}
                  className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-[#13b981] focus:bg-white"
                  placeholder="HSN Code"
                />
              </div>
              <input
                value={editForm.altText ?? ""}
                onChange={(event) => updateEditField("altText", event.target.value)}
                className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-[#13b981] focus:bg-white"
                placeholder={`Alt text (empty uses ${editForm.name || "product name"})`}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-2 text-sm font-bold text-slate-700">
                  <span className="flex items-center justify-between gap-2">
                    Meta title
                    <span className="text-xs font-semibold text-slate-400">{String(editForm.metaTitle ?? "").length}/160</span>
                  </span>
                  <input
                    value={editForm.metaTitle ?? ""}
                    onChange={(event) => updateEditField("metaTitle", event.target.value)}
                    maxLength={160}
                    className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-[#13b981] focus:bg-white"
                    placeholder={`${editForm.name || "Product name"} | BuyyTech`}
                  />
                </label>
                <label className="grid gap-2 text-sm font-bold text-slate-700">
                  <span className="flex items-center justify-between gap-2">
                    Meta keywords
                    <span className="text-xs font-semibold text-slate-400">{String(editForm.metaKeywords ?? "").length}/500</span>
                  </span>
                  <input
                    value={editForm.metaKeywords ?? ""}
                    onChange={(event) => updateEditField("metaKeywords", event.target.value)}
                    maxLength={500}
                    className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-[#13b981] focus:bg-white"
                    placeholder="smartphone, laptop, electronics store"
                  />
                </label>
              </div>
              <div className="rounded-2xl border border-[#13b981]/20 bg-[#eef4ff] px-4 py-3">
                <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#2f5bea]">Selling Price</p>
                <p className="mt-1 text-xl font-extrabold text-slate-950">
                  Rs. {editSellingPrice.toLocaleString("en-IN")}
                </p>
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between text-sm font-bold text-slate-700">
                  <span>Description</span>
                  <span className="text-xs font-semibold text-slate-400">{stripHtml(editForm.description ?? "").length}/3000</span>
                </div>
                <ProductDescriptionEditor
                  value={editForm.description ?? ""}
                  onChange={(value) => updateEditField("description", value)}
                  placeholder="Product description"
                />
              </div>
              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={cancelEdit}
                  disabled={isSavingEdit}
                  className="h-11 rounded-2xl bg-slate-100 px-5 text-sm font-extrabold text-slate-700 transition hover:bg-slate-800 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit}
                  className="flex h-11 items-center justify-center gap-2 rounded-2xl bg-[#13b981] px-5 text-sm font-extrabold text-white transition hover:bg-[#2f5bea] disabled:cursor-wait disabled:opacity-60"
                >
                  <Check size={16} />
                  {isSavingEdit ? "Uploading..." : "Update"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {imageDeleteTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 px-4 py-6">
          <div className="w-full max-w-md rounded-3xl bg-white p-5 shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="edit-image-delete-title">
            <div className="mb-4 flex items-start gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-700">
                <AlertTriangle size={22} />
              </div>
              <div>
                <h3 id="edit-image-delete-title" className="text-xl font-extrabold text-slate-950">Remove Product Image?</h3>
                <p className="mt-1 text-sm font-semibold leading-6 text-slate-500">
                  Confirm removing {imageDeleteTarget.name || "this image"}. The change will be saved when you update the product.
                </p>
              </div>
            </div>
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setImageDeleteTarget(null)}
                className="h-11 rounded-2xl bg-slate-100 px-5 text-sm font-extrabold text-slate-700 transition hover:bg-slate-800 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmEditImageDelete}
                className="flex h-11 items-center justify-center gap-2 rounded-2xl bg-red-600 px-5 text-sm font-extrabold text-white transition hover:bg-red-700"
              >
                <Trash2 size={16} />
                Confirm Remove
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4 py-6">
          <div className="w-full max-w-md rounded-3xl bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-start gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-700">
                <AlertTriangle size={22} />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-slate-950">Delete Product</h3>
                <p className="mt-1 text-sm font-semibold text-slate-500">
                  Confirm delete for {deleteTarget.name}. It stays in this list and will auto-delete permanently after 30 days.
                </p>
              </div>
            </div>
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="h-11 rounded-2xl bg-slate-100 px-5 text-sm font-extrabold text-slate-700 transition hover:bg-slate-800 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={deleteProduct}
                className="flex h-11 items-center justify-center gap-2 rounded-2xl bg-red-600 px-5 text-sm font-extrabold text-white transition hover:bg-red-700"
              >
                <Trash2 size={16} />
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {permanentDeleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4 py-6">
          <div className="w-full max-w-md rounded-3xl bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-start gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-red-700">
                <AlertTriangle size={22} />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-slate-950">Permanently Delete Product?</h3>
                <p className="mt-1 text-sm font-semibold leading-6 text-slate-500">
                  {permanentDeleteTarget.name} and its remaining image/review files will be permanently removed. This cannot be undone.
                </p>
              </div>
            </div>
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setPermanentDeleteTarget(null)}
                className="h-11 rounded-2xl bg-slate-100 px-5 text-sm font-extrabold text-slate-700 transition hover:bg-slate-800 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={permanentlyDeleteProduct}
                className="flex h-11 items-center justify-center gap-2 rounded-2xl bg-red-700 px-5 text-sm font-extrabold text-white transition hover:bg-red-800"
              >
                <Trash2 size={16} />
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

