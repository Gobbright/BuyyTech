import { defaultCategories } from "../data/defaultCategories.js";
import Category from "../models/categories/Category.js";

const makeCategoryCode = (number) => `CAT-${String(number).padStart(3, "0")}`;
const makeSubcategoryCode = (number) => `SUB-${String(number).padStart(3, "0")}`;

export const seedCategories = async () => {
  await normalizeCategories();
  await Category.updateMany(
    { name: { $in: ["Mobiles", "Audio", "Accessories", "Smart Home"] } },
    { $set: { status: 0, isActive: false } }
  );
  const existingCodes = await Category.find({ categoryCode: /^CAT-/ }).select("categoryCode");
  let nextCategoryNumber = existingCodes.reduce((max, category) => {
    const value = Number(String(category.categoryCode || "").replace(/\D/g, "") || 0);
    return Number.isFinite(value) ? Math.max(max, value) : max;
  }, 0);

  for (let categoryIndex = 0; categoryIndex < defaultCategories.length; categoryIndex += 1) {
    const seedCategory = defaultCategories[categoryIndex];
    const existing = await Category.findOne({ name: seedCategory.name });

    if (!existing) {
      nextCategoryNumber += 1;
      await Category.create({
        ...seedCategory,
        categoryCode: makeCategoryCode(nextCategoryNumber),
        status: 1,
        isActive: true,
        subcategories: seedCategory.subcategories.map((name, subcategoryIndex) => ({
          subcategoryCode: makeSubcategoryCode(subcategoryIndex + 1),
          name,
          status: 1,
        })),
      });
      continue;
    }

    const existingNames = new Set(
      (existing.subcategories || []).map((subcategory) =>
        String(typeof subcategory === "string" ? subcategory : subcategory?.name || "").trim().toLowerCase()
      )
    );
    let nextCodeNumber = (existing.subcategories || []).reduce((max, subcategory) => {
      const value = Number(String(subcategory?.subcategoryCode || "").replace(/\D/g, "") || 0);
      return Number.isFinite(value) ? Math.max(max, value) : max;
    }, 0);

    for (const name of seedCategory.subcategories) {
      if (existingNames.has(name.toLowerCase())) continue;
      nextCodeNumber += 1;
      existing.subcategories.push({ subcategoryCode: makeSubcategoryCode(nextCodeNumber), name, status: 1 });
    }
    existing.status = 1;
    existing.isActive = true;
    await existing.save();
  }
};

export const normalizeCategories = async () => {
  const categories = await Category.find().sort({ createdAt: 1 });
  let lastCategoryNumber = categories.reduce((max, category) => {
    const value = Number(category.categoryCode?.replace(/\D/g, "") || 0);
    return Number.isFinite(value) ? Math.max(max, value) : max;
  }, 0);

  for (const category of categories) {
    if (category.name === "Daily Deal") {
      category.status = 0;
    }

    if (!category.categoryCode) {
      lastCategoryNumber += 1;
      category.categoryCode = makeCategoryCode(lastCategoryNumber);
    }

    if (category.status === undefined || category.status === null) {
      category.status = 1;
    }

    category.isActive = Number(category.status) === 1;
    category.subcategories = (category.subcategories || []).map((subcategory, index) => {
      if (typeof subcategory === "string") {
        return {
          subcategoryCode: makeSubcategoryCode(index + 1),
          name: subcategory,
          status: 1,
        };
      }

      return {
        subcategoryCode: subcategory.subcategoryCode || makeSubcategoryCode(index + 1),
        name: subcategory.name || "",
        status: Number(subcategory.status ?? 1),
      };
    });

    await category.save();
  }
};
