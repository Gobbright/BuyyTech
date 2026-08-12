import { useEffect, useRef } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Eraser,
  IndentDecrease,
  IndentIncrease,
  Image as ImageIcon,
  Minus,
  Strikethrough,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  Table2,
  Underline,
} from "lucide-react";

const toolbarButtonClass =
  "grid h-8 w-8 place-items-center rounded-lg text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-[#13b981]/30";

const escapeHtmlAttribute = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const commands = [
  { command: "bold", label: "Bold", icon: Bold },
  { command: "italic", label: "Italic", icon: Italic },
  { command: "underline", label: "Underline", icon: Underline },
  { command: "strikeThrough", label: "Strikethrough", icon: Strikethrough },
  { command: "insertUnorderedList", label: "Bullet list", icon: List },
  { command: "insertOrderedList", label: "Numbered list", icon: ListOrdered },
  { command: "indent", label: "Increase indent", icon: IndentIncrease },
  { command: "outdent", label: "Decrease indent", icon: IndentDecrease },
  { command: "formatBlock", value: "blockquote", label: "Quote", icon: Quote },
  { command: "justifyLeft", label: "Align left", icon: AlignLeft },
  { command: "justifyCenter", label: "Align center", icon: AlignCenter },
  { command: "justifyRight", label: "Align right", icon: AlignRight },
];

export default function ProductDescriptionEditor({ value = "", onChange, placeholder = "Product description" }) {
  const editorRef = useRef(null);

  useEffect(() => {
    if (!editorRef.current || document.activeElement === editorRef.current) return;
    if (editorRef.current.innerHTML !== value) editorRef.current.innerHTML = value || "";
  }, [value]);

  const emitChange = () => {
    onChange?.(editorRef.current?.innerHTML || "");
  };

  const runCommand = (command, commandValue = null) => {
    editorRef.current?.focus();
    document.execCommand(command, false, commandValue);
    emitChange();
  };

  const createLink = () => {
    const url = window.prompt("Enter link URL");
    if (!url) return;
    runCommand("createLink", url);
  };

  const insertImage = () => {
    const url = window.prompt("Enter image URL");
    if (!url) return;
    runCommand("insertHTML", `<img src="${escapeHtmlAttribute(url)}" alt="" class="img-fluid">`);
  };

  const insertTable = () => {
    const rows = Math.min(8, Math.max(1, Number(window.prompt("Rows", "2") || 2)));
    const columns = Math.min(6, Math.max(1, Number(window.prompt("Columns", "2") || 2)));
    const tableRows = Array.from({ length: rows })
      .map(() => `<tr>${Array.from({ length: columns }).map(() => "<td>Text</td>").join("")}</tr>`)
      .join("");
    runCommand("insertHTML", `<table><tbody>${tableRows}</tbody></table>`);
  };
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm focus-within:border-[#13b981] focus-within:ring-4 focus-within:ring-[#13b981]/10">
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-100 bg-slate-50 px-2 py-2">
        <select
          aria-label="Text style"
          onChange={(event) => {
            if (event.target.value) runCommand("formatBlock", event.target.value);
            event.target.value = "";
          }}
          className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-bold text-slate-600 outline-none"
          defaultValue=""
        >
          <option value="">Style</option>
          <option value="p">Paragraph</option>
          <option value="h3">Heading</option>
          <option value="h4">Subheading</option>
        </select>
        <select
          aria-label="Font family"
          onChange={(event) => event.target.value && runCommand("fontName", event.target.value)}
          className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-bold text-slate-600 outline-none"
          defaultValue=""
        >
          <option value="">Font</option>
          <option value="Arial">Arial</option>
          <option value="Georgia">Georgia</option>
          <option value="Verdana">Verdana</option>
          <option value="Courier New">Courier</option>
        </select>
        <select
          aria-label="Font size"
          onChange={(event) => event.target.value && runCommand("fontSize", event.target.value)}
          className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-bold text-slate-600 outline-none"
          defaultValue=""
        >
          <option value="">Size</option>
          <option value="2">Small</option>
          <option value="3">Normal</option>
          <option value="4">Large</option>
          <option value="5">Extra large</option>
        </select>
        {commands.map(({ command, value: commandValue, label, icon: Icon }) => (
          <button
            key={`${command}-${commandValue || ""}`}
            type="button"
            onClick={() => runCommand(command, commandValue)}
            className={toolbarButtonClass}
            title={label}
            aria-label={label}
          >
            <Icon size={16} />
          </button>
        ))}
        <button type="button" onClick={createLink} className={toolbarButtonClass} title="Add link" aria-label="Add link">
          <LinkIcon size={16} />
        </button>
        <button type="button" onClick={insertImage} className={toolbarButtonClass} title="Add image URL" aria-label="Add image URL">
          <ImageIcon size={16} />
        </button>
        <button type="button" onClick={insertTable} className={toolbarButtonClass} title="Add table" aria-label="Add table">
          <Table2 size={16} />
        </button>
        <button type="button" onClick={() => runCommand("insertHorizontalRule")} className={toolbarButtonClass} title="Add divider" aria-label="Add divider">
          <Minus size={16} />
        </button>
        <button
          type="button"
          onClick={() => runCommand("removeFormat")}
          className={toolbarButtonClass}
          title="Clear formatting"
          aria-label="Clear formatting"
        >
          <Eraser size={16} />
        </button>
      </div>
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={emitChange}
        onBlur={emitChange}
        data-placeholder={placeholder}
        className="product-rich-editor min-h-36 w-full bg-white px-4 py-3 text-sm font-semibold leading-7 text-slate-800 outline-none"
      />
    </div>
  );
}

