import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  BadgeIndianRupee,
  Check,
  ImagePlus,
  Maximize2,
  PackagePlus,
  Trash2,
  X,
} from "lucide-react";
import { apiRequest } from "../../utils/api";
import { stripHtml } from "../../utils/htmlContent";
import { useAdminToast } from "../components/useAdminToast";
import ProductDescriptionEditor from "./ProductDescriptionEditor";
import ProductDescriptionSections from "./ProductDescriptionSections";
import {
  createDescriptionSections,
  descriptionSectionsToHtml,
  MAX_DESCRIPTION_CHARACTERS,
  normalizedDescriptionSections,
} from "./ProductDescriptionSectionHelpers";
import { defaultProductSizes, mergeSizeOptions, productSizeOptions } from "./productSizeOptions";

const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const imageTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const taxOptions = ["0", "5", "12", "18", "28"];

const imageItemFromFile = (file) =>
  new Promise((resolve) => {
    const preview = URL.createObjectURL(file);
    const probe = new Image();
    probe.onload = () => resolve({ file, preview, width: probe.naturalWidth, height: probe.naturalHeight });
    probe.onerror = () => resolve({ file, preview, width: 0, height: 0 });
    probe.src = preview;
  });

const fileSizeLabel = (bytes = 0) => `${(Number(bytes || 0) / (1024 * 1024)).toFixed(2)} MB`;

const emptyForm = {
  name: "",
  subcategory: "",
  price: "",
  stock: "0",
  tax: "5",
  sizes: ["M"],
  sizeQuantities: [{ size: "M", quantity: "" }],
  discount: "",
  hsn: "",
  altText: "",
  metaTitle: "",
  metaKeywords: "",
  description: "",
};

const normalizeCategories = (items) =>
  items.map((category) => ({
    ...category,
    subcategories: (category.subcategories || [])
      .filter((subcategory) => typeof subcategory === "string" || Number(subcategory.status ?? 1) === 1)
      .map((subcategory) => (typeof subcategory === "string" ? subcategory : subcategory.name))
      .filter(Boolean),
  }));

const inputClass =
  "h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#13b981] focus:bg-white focus:ring-4 focus:ring-[#13b981]/10";

function Field({ label, hint, children }) {
  return (
    <div className="grid gap-2 text-sm font-bold text-slate-700">
      <span className="flex flex-wrap items-center justify-between gap-2">
        {label}
        {hint && <span className="text-xs font-medium text-slate-400">{hint}</span>}
      </span>
      {children}
    </div>
  );
}

const quantityValueFor = (entries = [], size) => {
  const match = entries.find((item) => item.size === size);
  return match?.quantity ?? "";
};

const syncSizeQuantities = (sizes = [], entries = []) =>
  sizes.map((size) => ({ size, quantity: quantityValueFor(entries, size) }));

const totalSizeStock = (entries = []) =>
  entries.reduce((total, item) => {
    const quantity = Number(item.quantity || 0);
    return total + (Number.isFinite(quantity) && quantity > 0 ? Math.floor(quantity) : 0);
  }, 0);

export default function ProductAdd({ initialCategory = "" }) {
  const navigate = useNavigate();
  const { categoryName } = useParams();
  const routeCategory = categoryName ? decodeURIComponent(categoryName) : initialCategory;
  const imageInputRef = useRef(null);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(routeCategory);
  const [form, setForm] = useState(emptyForm);
  const [descriptionSections, setDescriptionSections] = useState(createDescriptionSections);
  const [images, setImages] = useState([]);
  const [mainImageIndex, setMainImageIndex] = useState(0);
  const [previewImage, setPreviewImage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const setMessage = useAdminToast();

  const selectedCategoryData = useMemo(
    () => categories.find((category) => category.name === selectedCategory) || { subcategories: [] },
    [categories, selectedCategory],
  );
  const currentSizeOptions = useMemo(
    () => mergeSizeOptions(productSizeOptions({ category: selectedCategory, subcategory: form.subcategory, name: form.name }), form.sizes),
    [form.name, form.sizes, form.subcategory, selectedCategory],
  );
  const sellingPrice = useMemo(() => {
    const price = Number(form.price || 0);
    const discount = Math.min(100, Number(form.discount || 0));
    return Math.max(0, Math.round(price - (price * discount) / 100));
  }, [form.discount, form.price]);
  const sizeStockTotal = useMemo(() => totalSizeStock(syncSizeQuantities(form.sizes, form.sizeQuantities)), [form.sizeQuantities, form.sizes]);

  useEffect(() => {
    let active = true;
    apiRequest("/categories")
      .then((result) => {
        if (!active) return;
        const nextCategories = normalizeCategories(result.data || []);
        setCategories(nextCategories);
        const routeMatch = nextCategories.find((category) => category.name === routeCategory);
        const firstCategory = routeMatch || nextCategories[0];
        if (!firstCategory) return;
        setSelectedCategory(firstCategory.name);
        setForm((current) => ({
          ...current,
          subcategory: firstCategory.subcategories.includes(current.subcategory)
            ? current.subcategory
            : firstCategory.subcategories[0] || "",
        }));
      })
      .catch(() => {
        if (active) setMessage("Categories could not be loaded. Please refresh.");
      });
    return () => {
      active = false;
    };
  }, [routeCategory, setMessage]);

  const imagesRef = useRef(images);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  useEffect(() => () => {
    imagesRef.current.forEach((item) => URL.revokeObjectURL(item.preview));
  }, []);

  const updateField = (field, value) => {
    setForm((current) => {
      const next = { ...current, [field]: value };
      if (field === "name" || field === "subcategory") {
        const context = {
          category: selectedCategory,
          subcategory: field === "subcategory" ? value : current.subcategory,
          name: field === "name" ? value : current.name,
        };
        const options = productSizeOptions(context);
        const validSizes = (current.sizes || []).filter((size) => options.includes(size));
        next.sizes = validSizes.length ? validSizes : defaultProductSizes(context);
        next.sizeQuantities = syncSizeQuantities(next.sizes, current.sizeQuantities);
      }
      return next;
    });
    setMessage("");
  };

  const changeCategory = (value) => {
    const category = categories.find((item) => item.name === value);
    setSelectedCategory(value);
    setForm((current) => {
      const subcategory = category?.subcategories?.[0] || "";
      return {
        ...current,
        subcategory,
        sizes: defaultProductSizes({ category: value, subcategory, name: current.name }),
        sizeQuantities: syncSizeQuantities(defaultProductSizes({ category: value, subcategory, name: current.name }), current.sizeQuantities),
      };
    });
    setMessage("");
  };

  const toggleSize = (size) => {
    setForm((current) => {
      const next = current.sizes.includes(size)
        ? current.sizes.filter((item) => item !== size)
        : [...current.sizes, size];
      const sizes = next.length ? next : [currentSizeOptions[0] || "M"];
      return { ...current, sizes, sizeQuantities: syncSizeQuantities(sizes, current.sizeQuantities) };
    });
  };

  const updateSizeQuantity = (size, value) => {
    setForm((current) => ({
      ...current,
      sizeQuantities: syncSizeQuantities(current.sizes, current.sizeQuantities).map((item) =>
        item.size === size ? { ...item, quantity: value } : item
      ),
    }));
    setMessage("");
  };

  const handleImages = async (event) => {
    const selectedFiles = [...(event.target.files || [])];
    event.target.value = "";
    if (!selectedFiles.length) return;

    const remaining = MAX_IMAGES - images.length;
    if (selectedFiles.length > remaining) {
      setMessage(`Only ${remaining} more image${remaining === 1 ? "" : "s"} can be added. Maximum is 5.`);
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

    const nextImages = await Promise.all(selectedFiles.map(imageItemFromFile));
    setImages((current) => [...current, ...nextImages]);
    setMessage("");
  };

  const removeImage = (index) => {
    const removedImage = images[index];
    setPreviewImage((current) => current?.preview === removedImage?.preview ? null : current);
    setImages((current) => {
      URL.revokeObjectURL(current[index].preview);
      return current.filter((_, itemIndex) => itemIndex !== index);
    });
    setMainImageIndex((current) => {
      if (index === current) return 0;
      return index < current ? current - 1 : current;
    });
  };

  const handleAddProduct = async (event) => {
    event.preventDefault();
    if (!form.name.trim() || form.price === "") {
      setMessage("Product name and MRP are required.");
      return;
    }
    if (images.length < 2) {
      setMessage("Add at least 2 product images.");
      return;
    }

    const completedDescriptionSections = normalizedDescriptionSections(descriptionSections);
    const hasIncompleteDescriptionSection = completedDescriptionSections.some(
      (section) => !section.title || !section.paragraph,
    );
    if (hasIncompleteDescriptionSection) {
      setMessage("Complete both the title and paragraph in every description section.");
      return;
    }
    const descriptionCharacterCount = completedDescriptionSections.reduce(
      (total, section) => total + section.title.length + section.paragraph.length,
      stripHtml(form.description).length,
    );
    if (descriptionCharacterCount > MAX_DESCRIPTION_CHARACTERS) {
      setMessage(`Description must be ${MAX_DESCRIPTION_CHARACTERS.toLocaleString("en-IN")} characters or fewer.`);
      return;
    }

    const payload = new FormData();
    const fields = {
      name: form.name.trim(),
      category: selectedCategory,
      subcategory: form.subcategory || selectedCategoryData.subcategories[0] || "",
      originalPrice: Number(form.price),
      price: sellingPrice,
      stock: sizeStockTotal,
      tax: Number(form.tax),
      size: form.sizes.join(", "),
      sizeQuantities: JSON.stringify(syncSizeQuantities(form.sizes, form.sizeQuantities).map((item) => ({ size: item.size, quantity: Number(item.quantity || 0) }))),
      discount: Number(form.discount || 0),
      hsn: form.hsn.trim(),
      altText: form.altText.trim(),
      metaTitle: form.metaTitle.trim(),
      metaKeywords: form.metaKeywords.trim(),
      description: [descriptionSectionsToHtml(completedDescriptionSections), form.description.trim()].filter(Boolean).join(""),
      mainImageIndex: 0,
    };
    Object.entries(fields).forEach(([key, value]) => payload.append(key, String(value)));
    const orderedImages = [images[mainImageIndex], ...images.filter((_, index) => index !== mainImageIndex)];
    orderedImages.forEach((item) => payload.append("images", item.file));

    try {
      setIsSubmitting(true);
      setMessage("");
      await apiRequest("/products", { method: "POST", body: payload });
      images.forEach((item) => URL.revokeObjectURL(item.preview));
      setImages([]);
      setMainImageIndex(0);
      setPreviewImage(null);
      setDescriptionSections(createDescriptionSections());
      setForm({ ...emptyForm, subcategory: selectedCategoryData.subcategories[0] || "" });
      setMessage("Product added successfully.", "success");
      navigate("/admin/products");
    } catch (error) {
      setMessage(error.message || "Product could not be added.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl pb-8">

      <form onSubmit={handleAddProduct} className="grid gap-6">
        <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-5">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-amber-100 text-amber-500"><PackagePlus size={22} /></div>
            <div><h2 className="text-lg font-black text-slate-950">Product information</h2><p className="text-xs font-semibold text-slate-500">All important catalogue and pricing details</p></div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Product name"><input className={inputClass} value={form.name} onChange={(event) => updateField("name", event.target.value)} placeholder="Nova X5 Smartphone" required /></Field>
            <Field label="Alt text" hint="Optional"><input className={inputClass} value={form.altText} onChange={(event) => updateField("altText", event.target.value)} placeholder={form.name || "Uses product name when empty"} /></Field>
            <div className="sm:col-span-2">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <span className="block text-sm font-bold text-slate-700">Product images</span>
                  <span className="mt-1 block text-xs font-semibold text-slate-500">Recommended 1200 x 1200 px or larger. JPG, PNG, WEBP or GIF.</span>
                </div>
                <span className="rounded-lg bg-amber-100 px-2.5 py-1.5 text-xs font-black text-amber-700">{images.length}/5</span>
              </div>
              <input ref={imageInputRef} className="sr-only" type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleImages} />
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
                {Array.from({ length: MAX_IMAGES }).map((_, index) => {
                  const item = images[index];
                  if (!item) {
                    return (
                      <button
                        key={`image-slot-${index}`}
                        type="button"
                        onClick={() => imageInputRef.current?.click()}
                        className="flex aspect-square w-full flex-col items-center justify-center rounded-xl bg-[#eef4ff] px-2 text-center text-[#2f5bea] transition hover:bg-blue-100"
                      >
                        <ImagePlus size={22} />
                        <span className="mt-2 text-xs font-black">{index === 0 ? "Main image" : `Image ${index + 1}`}</span>
                        <span className="mt-1 text-[10px] font-bold text-slate-500">{index < 2 ? "Required" : "Optional"} · 5 MB</span>
                      </button>
                    );
                  }
                  return (
                    <div key={item.preview} className="min-w-0">
                      <div className={`group relative aspect-square overflow-hidden rounded-xl bg-slate-100 ring-2 ${mainImageIndex === index ? "ring-amber-500" : "ring-transparent"}`}>
                        <button type="button" onClick={() => setPreviewImage(item)} className="absolute inset-0 h-full w-full" aria-label={`View image ${index + 1} full screen`}>
                          <img src={item.preview} alt={form.altText.trim() || form.name.trim() || `Product preview ${index + 1}`} className="h-full w-full object-contain" />
                          <span className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-lg bg-black/65 text-white opacity-0 transition group-hover:opacity-100">
                            <Maximize2 size={16} />
                          </span>
                        </button>
                        <div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-between gap-2 bg-black/70 p-2">
                          <button type="button" onClick={() => setMainImageIndex(index)} className={`rounded-md px-2.5 py-1.5 text-[10px] font-black ${mainImageIndex === index ? "bg-amber-500 text-white" : "bg-white text-slate-800"}`}>
                            {mainImageIndex === index ? "Main image" : "Set as main"}
                          </button>
                          <button type="button" onClick={() => removeImage(index)} aria-label={`Remove image ${index + 1}`} className="grid h-8 w-8 place-items-center rounded-md bg-rose-500 text-white">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                      <p className="mt-2 truncate text-[11px] font-black text-slate-700" title={item.file.name}>{item.file.name}</p>
                      <p className="mt-1 truncate text-[10px] font-semibold text-slate-500">{item.width && item.height ? `${item.width} x ${item.height} px` : "Dimensions unavailable"} · {fileSizeLabel(item.file.size)}</p>
                    </div>
                  );
                })}
              </div>
              <p className="mt-3 text-xs font-semibold leading-5 text-slate-500">Use square product images for the best catalogue view. Minimum recommended size: 800 x 800 px. Maximum file size: 5 MB each.</p>
            </div>
            <Field label="Meta title" hint={`${form.metaTitle.length}/160`}><input className={inputClass} value={form.metaTitle} onChange={(event) => updateField("metaTitle", event.target.value)} placeholder={`${form.name || "Product name"} | BuyyTech`} maxLength={160} /></Field>
            <Field label="Meta keywords" hint={`${form.metaKeywords.length}/500`}><input className={inputClass} value={form.metaKeywords} onChange={(event) => updateField("metaKeywords", event.target.value)} placeholder="smartphone, laptop, electronics store" maxLength={500} /></Field>
            <Field label="Category"><select className={inputClass} value={selectedCategory} onChange={(event) => changeCategory(event.target.value)}>{categories.length ? categories.map((category) => <option key={category.name}>{category.name}</option>) : <option>{selectedCategory}</option>}</select></Field>
            <Field label="Subcategory"><select className={inputClass} value={form.subcategory} onChange={(event) => updateField("subcategory", event.target.value)}><option value="">General</option>{selectedCategoryData.subcategories.map((item) => <option key={item}>{item}</option>)}</select></Field>
            <Field label="HSN code" hint="Optional"><input className={inputClass} value={form.hsn} onChange={(event) => updateField("hsn", event.target.value)} placeholder="6204" /></Field>
            <Field label="MRP" hint="₹"><input className={inputClass} type="number" min="0" step="1" value={form.price} onChange={(event) => updateField("price", event.target.value)} placeholder="2499" required /></Field>
            <Field label="Discount" hint="%"><input className={inputClass} type="number" min="0" max="100" value={form.discount} onChange={(event) => updateField("discount", event.target.value)} placeholder="10" /></Field>
            <Field label="Selling price"><div className="flex h-12 items-center gap-2 rounded-2xl bg-[#eef4ff] px-4 font-black text-[#2f5bea] ring-1 ring-[#13b981]/20"><BadgeIndianRupee size={18} />{sellingPrice.toLocaleString("en-IN")}</div></Field>
            <Field label="Total stock" hint="Auto from size quantities"><div className="flex h-12 items-center rounded-2xl bg-slate-100 px-4 text-sm font-black text-slate-800 ring-1 ring-slate-200">{sizeStockTotal} item{sizeStockTotal === 1 ? "" : "s"}</div></Field>
            <Field label="Tax"><select className={inputClass} value={form.tax} onChange={(event) => updateField("tax", event.target.value)}>{taxOptions.map((item) => <option key={item} value={item}>{item}% GST</option>)}</select></Field>
            <div className="sm:col-span-2">
              <span className="mb-2 block text-sm font-bold text-slate-700">Available sizes</span>
              <div className="flex flex-wrap gap-2">{currentSizeOptions.map((size) => <button key={size} type="button" onClick={() => toggleSize(size)} className={`h-10 rounded-xl px-4 text-xs font-black transition ${form.sizes.includes(size) ? "bg-slate-950 text-white shadow-md" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{form.sizes.includes(size) && <Check className="mr-1 inline" size={14} />}{size}</button>)}</div>
            </div>
            <div className="sm:col-span-2">
              <span className="mb-2 block text-sm font-bold text-slate-700">Size-wise quantity</span>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {syncSizeQuantities(form.sizes, form.sizeQuantities).map((item) => (
                  <label key={item.size} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2">
                    <span className="grid h-9 min-w-11 place-items-center rounded-xl bg-white text-xs font-black text-slate-900 ring-1 ring-slate-200">
                      {item.size}
                    </span>
                    <input
                      className="h-10 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-slate-900 outline-none focus:border-[#13b981]"
                      type="number"
                      min="0"
                      value={item.quantity}
                      onChange={(event) => updateSizeQuantity(item.size, event.target.value)}
                      placeholder="Qty"
                    />
                  </label>
                ))}
              </div>
            </div>
            <ProductDescriptionSections sections={descriptionSections} onChange={setDescriptionSections} />
            <div className="sm:col-span-2">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="block text-sm font-black text-slate-800">Overall description</span>
                  <span className="mt-1 block text-xs font-semibold text-slate-500">Final product summary with rich formatting.</span>
                </div>
                <span className="text-xs font-semibold text-slate-400">{stripHtml(form.description).length} characters</span>
              </div>
              <ProductDescriptionEditor
                value={form.description}
                onChange={(value) => updateField("description", value)}
                placeholder="Add the final overall description, highlights, lists, links and image URLs..."
              />
            </div>
          </div>
        </section>

        <div>
          <button type="submit" disabled={isSubmitting} className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-[#2f5bea] px-6 text-base font-black text-white transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"><PackagePlus size={21} />{isSubmitting ? "Uploading product..." : "Publish product"}</button>
        </div>
      </form>

      {previewImage && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-950/85 p-3 sm:p-6" onClick={() => setPreviewImage(null)}>
          <div className="relative flex max-h-full w-full max-w-6xl flex-col overflow-hidden rounded-xl bg-white" onClick={(event) => event.stopPropagation()}>
            <button type="button" onClick={() => setPreviewImage(null)} className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-lg bg-slate-950/75 text-white transition hover:bg-rose-500" aria-label="Close full image preview">
              <X size={19} />
            </button>
            <div className="flex min-h-0 flex-1 items-center justify-center bg-slate-100 p-3 sm:p-5">
              <img src={previewImage.preview} alt={previewImage.file.name} className="max-h-[78vh] max-w-full object-contain" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
              <p className="min-w-0 truncate text-sm font-black text-slate-800">{previewImage.file.name}</p>
              <p className="shrink-0 text-xs font-bold text-slate-500">{previewImage.width && previewImage.height ? `${previewImage.width} x ${previewImage.height} px` : "Dimensions unavailable"} · {fileSizeLabel(previewImage.file.size)}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}




