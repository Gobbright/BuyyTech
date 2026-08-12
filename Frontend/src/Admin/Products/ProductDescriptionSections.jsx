import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";

import { createDescriptionSection, createDescriptionSections, MAX_DESCRIPTION_CHARACTERS, MAX_DESCRIPTION_SECTIONS } from "./ProductDescriptionSectionHelpers";

const fieldClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#13b981] focus:bg-white focus:ring-4 focus:ring-[#13b981]/10";

const iconButtonClass =
  "grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500 transition hover:bg-[#eef4ff] hover:text-[#2f5bea] disabled:cursor-not-allowed disabled:opacity-35";

export default function ProductDescriptionSections({ sections, onChange }) {
  const characterCount = sections.reduce(
    (total, section) => total + String(section.title || "").length + String(section.paragraph || "").length,
    0,
  );

  const updateSection = (index, field, value) => {
    onChange(sections.map((section, itemIndex) => itemIndex === index ? { ...section, [field]: value } : section));
  };

  const addSection = () => {
    if (sections.length >= MAX_DESCRIPTION_SECTIONS) return;
    onChange([...sections, createDescriptionSection()]);
  };

  const removeSection = (index) => {
    if (sections.length === 1) {
      onChange(createDescriptionSections());
      return;
    }
    onChange(sections.filter((_, itemIndex) => itemIndex !== index));
  };

  const moveSection = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sections.length) return;
    const nextSections = [...sections];
    [nextSections[index], nextSections[targetIndex]] = [nextSections[targetIndex], nextSections[index]];
    onChange(nextSections);
  };

  return (
    <div className="sm:col-span-2">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-black text-slate-800">Description sections</h3>
          <p className="mt-1 text-xs font-semibold text-slate-500">Add up to 10 title and paragraph sections.</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-black">
          <span className="rounded-lg bg-[#eef4ff] px-2.5 py-1.5 text-[#2f5bea]">{sections.length}/10 sections</span>
          <span className={characterCount > MAX_DESCRIPTION_CHARACTERS ? "text-rose-600" : "text-slate-400"}>
            {characterCount}/{MAX_DESCRIPTION_CHARACTERS}
          </span>
        </div>
      </div>

      <div className="divide-y divide-slate-100">
        {sections.map((section, index) => (
          <section key={section.id} className="grid gap-3 py-5 first:pt-4">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#2563eb] text-xs font-black text-white">
                {index + 1}
              </span>
              <span className="min-w-0 flex-1 text-xs font-black uppercase text-slate-500">Section {index + 1}</span>
              <button type="button" onClick={() => moveSection(index, -1)} disabled={index === 0} className={iconButtonClass} aria-label={`Move section ${index + 1} up`} title="Move up">
                <ArrowUp size={16} />
              </button>
              <button type="button" onClick={() => moveSection(index, 1)} disabled={index === sections.length - 1} className={iconButtonClass} aria-label={`Move section ${index + 1} down`} title="Move down">
                <ArrowDown size={16} />
              </button>
              <button type="button" onClick={() => removeSection(index)} className={`${iconButtonClass} hover:bg-rose-50 hover:text-rose-600`} aria-label={`Remove section ${index + 1}`} title="Remove section">
                <Trash2 size={16} />
              </button>
            </div>

            <label className="grid gap-2 text-sm font-bold text-slate-700">
              Title
              <input
                value={section.title}
                onChange={(event) => updateSection(index, "title", event.target.value)}
                className={`${fieldClass} h-12`}
                maxLength={120}
                placeholder="Example: Performance and features"
              />
            </label>
            <label className="grid gap-2 text-sm font-bold text-slate-700">
              Paragraph
              <textarea
                value={section.paragraph}
                onChange={(event) => updateSection(index, "paragraph", event.target.value)}
                className={`${fieldClass} min-h-28 resize-y py-3 leading-6`}
                maxLength={1200}
                placeholder="Write the details for this section..."
              />
            </label>
          </section>
        ))}
      </div>

      <button
        type="button"
        onClick={addSection}
        disabled={sections.length >= MAX_DESCRIPTION_SECTIONS}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#eef4ff] text-sm font-black text-[#2f5bea] transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
      >
        <Plus size={18} />
        {sections.length >= MAX_DESCRIPTION_SECTIONS ? "Maximum 10 sections added" : "Add description section"}
      </button>
    </div>
  );
}

