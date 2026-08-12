import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FolderTree, ImagePlus, Pencil, Plus, Save, Trash2, UploadCloud, X } from "lucide-react";
import { apiRequest, assetUrl } from "../../utils/api";
import { useAdminToast } from "../components/useAdminToast";

const emptyCategoryForm = { name: "", imageFile: null, imagePreview: "" };
const imageTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const maxImageSize = 5 * 1024 * 1024;

const normalizeCategories = (items) =>
  items.map((category) => ({
    ...category,
    status: Number(category.status ?? 1),
    subcategories: (Array.isArray(category.subcategories) ? category.subcategories : []).map((subcategory, index) =>
      typeof subcategory === "string"
        ? {
            subcategoryCode: `SUB-${String(index + 1).padStart(3, "0")}`,
            name: subcategory,
            status: 1,
          }
        : {
            subcategoryCode: subcategory.subcategoryCode || `SUB-${String(index + 1).padStart(3, "0")}`,
            name: subcategory.name || "",
            status: Number(subcategory.status ?? 1),
          }
    ),
  }));

const isBlobUrl = (value = "") => value.startsWith("blob:");
const hasDeletedSubcategory = (category) =>
  (category.subcategories || []).some((subcategory) => Number(subcategory.status ?? 1) === 0);

export default function Category() {
  const navigate = useNavigate();
  const { categoryName } = useParams();
  const imageInputRef = useRef(null);
  const [categories, setCategories] = useState([]);
  const [showDeleted, setShowDeleted] = useState(false);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [categoryForm, setCategoryForm] = useState(emptyCategoryForm);
  const [subcategoryNameInput, setSubcategoryNameInput] = useState("");
  const [editingCategory, setEditingCategory] = useState(null);
  const [editingSubcategory, setEditingSubcategory] = useState(null);
  const [isSavingCategory, setIsSavingCategory] = useState(false);
  const setMessage = useAdminToast();

  useEffect(() => {
    let active = true;
    apiRequest("/categories/admin/list?status=all")
      .then((result) => {
        if (!active) return;
        setCategories(normalizeCategories(result.data || []));
      })
      .catch((error) => {
        if (active) setMessage(error.message || "Category load failed.");
      });
    return () => {
      active = false;
    };
  }, [setMessage]);

  useEffect(
    () => () => {
      if (isBlobUrl(categoryForm.imagePreview)) URL.revokeObjectURL(categoryForm.imagePreview);
    },
    [categoryForm.imagePreview]
  );

  const selectedCategoryName = categoryName ? decodeURIComponent(categoryName) : "Overall";
  const selectedCategory =
    selectedCategoryName === "Overall"
      ? null
      : categories.find((category) => category.name === selectedCategoryName);

  const visibleCategories = useMemo(
    () =>
      categories.filter((category) =>
        showDeleted
          ? category.status === 0 || hasDeletedSubcategory(category)
          : category.status === 1
      ),
    [categories, showDeleted]
  );

  const visibleSubcategories = useMemo(
    () => (selectedCategory?.subcategories || []).filter((subcategory) => (showDeleted ? subcategory.status === 0 : subcategory.status === 1)),
    [selectedCategory, showDeleted]
  );

  const resetSubcategoryForm = () => {
    setSubcategoryNameInput("");
    setEditingSubcategory(null);
  };

  const closeCategoryModal = () => {
    if (isBlobUrl(categoryForm.imagePreview)) URL.revokeObjectURL(categoryForm.imagePreview);
    setCategoryModalOpen(false);
    setCategoryForm(emptyCategoryForm);
    setEditingCategory(null);
  };

  const openCategoryModal = (category = null) => {
    if (isBlobUrl(categoryForm.imagePreview)) URL.revokeObjectURL(categoryForm.imagePreview);
    setEditingCategory(category);
    setCategoryForm({
      name: category?.name || "",
      imageFile: null,
      imagePreview: category?.image ? assetUrl(category.image) : "",
    });
    setMessage("");
    setCategoryModalOpen(true);
  };

  const handleCategoryImage = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!imageTypes.has(file.type)) {
      setMessage("Category image must be JPG, PNG, WEBP or GIF.");
      return;
    }
    if (file.size > maxImageSize) {
      setMessage("Category image must be 5 MB or smaller.");
      return;
    }

    setCategoryForm((current) => {
      if (isBlobUrl(current.imagePreview)) URL.revokeObjectURL(current.imagePreview);
      return { ...current, imageFile: file, imagePreview: URL.createObjectURL(file) };
    });
    setMessage("");
  };

  const upsertCategory = (category) => {
    const normalized = normalizeCategories([category])[0];
    setCategories((current) => {
      const exists = current.some((item) => item._id === normalized._id);
      return exists
        ? current.map((item) => (item._id === normalized._id ? normalized : item))
        : [normalized, ...current];
    });
    window.dispatchEvent(new Event("svfs-categories-change"));
    return normalized;
  };

  const saveCategory = async () => {
    if (!categoryForm.name.trim()) {
      setMessage("Enter the category name.");
      return;
    }

    const payload = new FormData();
    payload.append("name", categoryForm.name.trim());
    if (!editingCategory) payload.append("subcategories", "[]");
    if (categoryForm.imageFile) payload.append("image", categoryForm.imageFile);

    try {
      setIsSavingCategory(true);
      const result = await apiRequest(editingCategory ? `/categories/${editingCategory._id}` : "/categories", {
        method: editingCategory ? "PUT" : "POST",
        body: payload,
      });
      const savedCategory = upsertCategory(result.data);
      setMessage(editingCategory ? "Category updated." : "Category added.");
      closeCategoryModal();
      if (!showDeleted) navigate(`/admin/category/${encodeURIComponent(savedCategory.name)}`);
    } catch (error) {
      setMessage(error.message || "Category save failed.");
    } finally {
      setIsSavingCategory(false);
    }
  };

  const softDeleteCategory = async (category) => {
    try {
      const result = await apiRequest(`/categories/${category._id}`, { method: "DELETE" });
      upsertCategory(result.data);
      if (selectedCategoryName === category.name) {
        navigate("/admin/category");
      }
      setMessage("Category has been moved to inactive status.");
    } catch (error) {
      setMessage(error.message || "Category delete failed.");
    }
  };

  const saveSubcategory = async () => {
    if (!selectedCategory) {
      setMessage("Select a category first.");
      return;
    }

    if (!subcategoryNameInput.trim()) {
      setMessage("Enter the subcategory name.");
      return;
    }

    try {
      const path = editingSubcategory
        ? `/categories/${selectedCategory._id}/subcategories/${editingSubcategory.subcategoryCode}`
        : `/categories/${selectedCategory._id}/subcategories`;
      const result = await apiRequest(path, {
        method: editingSubcategory ? "PUT" : "POST",
        body: JSON.stringify({ name: subcategoryNameInput.trim() }),
      });
      upsertCategory(result.data);
      setMessage(editingSubcategory ? "Subcategory updated." : "Subcategory added.");
      resetSubcategoryForm();
    } catch (error) {
      setMessage(error.message || "Subcategory save failed.");
    }
  };

  const softDeleteSubcategory = async (subcategory) => {
    try {
      const result = await apiRequest(
        `/categories/${selectedCategory._id}/subcategories/${subcategory.subcategoryCode}`,
        { method: "DELETE" }
      );
      upsertCategory(result.data);
      resetSubcategoryForm();
      setMessage("Subcategory has been moved to inactive status.");
    } catch (error) {
      setMessage(error.message || "Subcategory delete failed.");
    }
  };

  return (
    <div>
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-950">
            {selectedCategory ? `${selectedCategory.name} Category` : "Overall Category"}
          </h2>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            Category and subcategory records. Delete action only changes status to inactive.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              resetSubcategoryForm();
              setShowDeleted((current) => !current);
            }}
            className={`h-10 rounded-full px-4 text-xs font-extrabold ${
              showDeleted ? "bg-red-600 text-white" : "bg-red-50 text-red-700"
            }`}
          >
            {showDeleted ? "Active View" : "Deleted View"}
          </button>
          <button
            type="button"
            onClick={() => openCategoryModal()}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#13b981] px-4 text-xs font-extrabold text-white"
          >
            <Plus size={15} />
            Add Category
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visibleCategories.map((category) => {
          const activeCount = (category.subcategories || []).filter((subcategory) => subcategory.status === 1).length;
          const deletedCount = (category.subcategories || []).filter((subcategory) => subcategory.status === 0).length;
          return (
            <div
              key={category._id || category.name}
              className={`rounded-3xl border p-5 shadow-sm ${
                selectedCategoryName === category.name ? "border-[#13b981] bg-[#eef4ff]" : "border-slate-200 bg-white"
              }`}
            >
              <button
                type="button"
                onClick={() => navigate(`/admin/category/${encodeURIComponent(category.name)}`)}
                className="flex w-full items-center justify-between gap-3 text-left"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#eef4ff] text-[#2f5bea]">
                    {category.image ? (
                      <img src={assetUrl(category.image)} alt={category.name} className="h-full w-full object-cover" />
                    ) : (
                      <FolderTree size={22} />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-lg font-extrabold text-slate-950">{category.name}</h3>
                    <p className="mt-1 inline-flex rounded-md bg-slate-100 px-2 py-1 text-[10px] font-black uppercase tracking-normal text-slate-500">
                      {category.categoryCode || "NO-ID"}
                    </p>
                    <p className="mt-2 text-sm font-bold text-slate-500">
                      {showDeleted ? deletedCount : activeCount} subcategories
                    </p>
                    {category.status === 0 && <p className="mt-1 text-xs font-extrabold text-red-600">Deleted category</p>}
                  </div>
                </div>
              </button>
              {!showDeleted && (
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => openCategoryModal(category)}
                    className="inline-flex h-9 items-center gap-1 rounded-full bg-[#eef4ff] px-3 text-xs font-extrabold text-[#2f5bea]"
                  >
                    <Pencil size={14} />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => softDeleteCategory(category)}
                    className="inline-flex h-9 items-center gap-1 rounded-full bg-red-50 px-3 text-xs font-extrabold text-red-700"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {visibleCategories.length === 0 && (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white px-5 py-10 text-center text-sm font-bold text-slate-500">
          {showDeleted ? "No deleted categories or subcategories." : "No categories."}
        </div>
      )}

      {selectedCategory && (
        <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="text-lg font-extrabold text-slate-950">
                {selectedCategory.name} Subcategory Table
              </h3>
              <p className="mt-1 inline-flex rounded-md bg-slate-100 px-2 py-1 text-[10px] font-black uppercase text-slate-500">
                {selectedCategory.categoryCode || "NO-ID"}
              </p>
            </div>
            {!showDeleted && selectedCategory.status === 1 && (
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  value={subcategoryNameInput}
                  onChange={(event) => setSubcategoryNameInput(event.target.value)}
                  className="h-10 rounded-full border border-slate-200 bg-slate-50 px-4 text-xs font-bold outline-none focus:border-[#13b981]"
                  placeholder={editingSubcategory ? "Update subcategory" : "New subcategory"}
                />
                <button
                  type="button"
                  onClick={saveSubcategory}
                  className="h-10 rounded-full bg-[#13b981] px-4 text-xs font-extrabold text-white"
                >
                  {editingSubcategory ? "Update Subcategory" : "Add Subcategory"}
                </button>
              </div>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="admin-responsive-table w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-[0.12em] text-slate-400">
                  <th className="px-5 py-4 font-extrabold">S.No</th>
                  <th className="px-5 py-4 font-extrabold">Sub ID</th>
                  <th className="px-5 py-4 font-extrabold">Category</th>
                  <th className="px-5 py-4 font-extrabold">Subcategory</th>
                  <th className="px-5 py-4 font-extrabold">Status</th>
                  <th className="px-5 py-4 font-extrabold">Action</th>
                </tr>
              </thead>
              <tbody>
                {visibleSubcategories.map((subcategory, index) => (
                  <tr key={subcategory.subcategoryCode} className="border-b border-slate-100 text-sm">
                    <td data-label="S.No" className="px-5 py-4 font-extrabold text-slate-950">{index + 1}</td>
                    <td data-label="Sub ID" className="px-5 py-4">
                      <span className="inline-flex rounded-md bg-slate-100 px-2 py-1 text-[10px] font-black uppercase text-slate-500">
                        {subcategory.subcategoryCode}
                      </span>
                    </td>
                    <td data-label="Category" className="px-5 py-4 font-semibold text-slate-600">{selectedCategory.name}</td>
                    <td data-label="Subcategory" className="px-5 py-4 font-semibold text-slate-600">{subcategory.name}</td>
                    <td data-label="Status" className="px-5 py-4 font-bold text-slate-600">
                      {subcategory.status === 1 ? "Active" : "Deleted"}
                    </td>
                    <td data-label="Action" className="px-5 py-4">
                      {!showDeleted ? (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSubcategory(subcategory);
                              setSubcategoryNameInput(subcategory.name);
                            }}
                            className="rounded-full bg-[#eef4ff] px-4 py-2 text-xs font-extrabold text-[#2f5bea]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => softDeleteSubcategory(subcategory)}
                            className="rounded-full bg-red-50 px-4 py-2 text-xs font-extrabold text-red-700"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => navigate(`/admin/products/add/${encodeURIComponent(selectedCategory.name)}`)}
                            className="rounded-full bg-[#13b981] px-4 py-2 text-xs font-extrabold text-white"
                          >
                            Add Product
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs font-extrabold text-red-700">Deleted</span>
                      )}
                    </td>
                  </tr>
                ))}
                {visibleSubcategories.length === 0 && (
                  <tr>
                    <td data-label="" colSpan={6} className="px-5 py-8 text-center text-sm font-bold text-slate-500">
                      {showDeleted ? "No deleted subcategories." : "No subcategories."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {categoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-5 shadow-2xl">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-black text-slate-950">
                  {editingCategory ? "Edit Category" : "Add Category"}
                </h3>
                <p className="mt-1 text-sm font-semibold text-slate-500">Save the category name and optional image.</p>
              </div>
              <button
                type="button"
                onClick={closeCategoryModal}
                className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-slate-600"
                aria-label="Close category modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid gap-4">
              <label className="grid gap-2 text-sm font-bold text-slate-700">
                Category name
                <input
                  value={categoryForm.name}
                  onChange={(event) => setCategoryForm((current) => ({ ...current, name: event.target.value }))}
                  className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-[#13b981]"
                  placeholder="New category name"
                  autoFocus
                />
              </label>

              <div className="grid gap-3">
                <span className="text-sm font-bold text-slate-700">Category image</span>
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="sr-only"
                  onChange={handleCategoryImage}
                />
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="flex min-h-28 items-center justify-center rounded-2xl border-2 border-dashed border-[#13b981]/50 bg-[#eef4ff]/60 px-4 text-center text-sm font-extrabold text-[#2f5bea]"
                >
                  {categoryForm.imagePreview ? (
                    <span className="flex items-center gap-3">
                      <img src={categoryForm.imagePreview} alt="Category preview" className="h-16 w-16 rounded-2xl object-cover" />
                      <span>Change image</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-2"><UploadCloud size={22} /> Upload image</span>
                  )}
                </button>
                <p className="text-xs font-semibold text-slate-400">JPG, PNG, WEBP or GIF. Maximum 5 MB.</p>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeCategoryModal}
                className="h-11 rounded-full bg-slate-100 px-5 text-sm font-extrabold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveCategory}
                disabled={isSavingCategory}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#13b981] px-5 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {categoryForm.imageFile ? <ImagePlus size={17} /> : <Save size={17} />}
                {isSavingCategory ? "Saving..." : editingCategory ? "Update Category" : "Save Category"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

