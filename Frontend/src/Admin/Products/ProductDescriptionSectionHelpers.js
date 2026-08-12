export const MAX_DESCRIPTION_SECTIONS = 10;
export const MAX_DESCRIPTION_CHARACTERS = 12000;

let sectionSequence = 0;

export const createDescriptionSection = () => ({
  id: `description-section-${Date.now()}-${sectionSequence += 1}`,
  title: "",
  paragraph: "",
});

export const createDescriptionSections = () => [createDescriptionSection()];

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const normalizedDescriptionSections = (sections = []) =>
  sections
    .map((section) => ({
      title: String(section.title || "").trim(),
      paragraph: String(section.paragraph || "").trim(),
    }))
    .filter((section) => section.title || section.paragraph);

export const descriptionSectionsToHtml = (sections = []) =>
  normalizedDescriptionSections(sections)
    .map(({ title, paragraph }) =>
      `<h3>${escapeHtml(title)}</h3><p>${escapeHtml(paragraph).replace(/\r?\n/g, "<br>")}</p>`
    )
    .join("");
