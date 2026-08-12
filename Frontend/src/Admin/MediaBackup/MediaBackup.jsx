import { useCallback, useEffect, useMemo, useState } from "react";
import { Archive, Database, Download, FileText, Film, ImageIcon, RefreshCw } from "lucide-react";
import { assetUrl } from "../../utils/api";
import { useAdminToast } from "../components/useAdminToast";
import { adminDownload, saveResponseFile } from "../utils/adminDownload";

const formatBytes = (value = 0) => {
  const bytes = Number(value || 0);
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
};

export default function MediaBackup() {
  const setMessage = useAdminToast();
  const [media, setMedia] = useState([]);
  const [summary, setSummary] = useState({ count: 0, bytes: 0, images: 0, videos: 0, pdfs: 0 });
  const [selected, setSelected] = useState(() => new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [busyAction, setBusyAction] = useState("");

  const loadMedia = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await adminDownload("/admin-tools/media");
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Media could not be loaded.");
      setMedia(result.data || []);
      setSummary(result.summary || { count: 0, bytes: 0, images: 0, videos: 0, pdfs: 0 });
      setSelected((current) => new Set([...current].filter((id) => result.data?.some((item) => item.id === id))));
    } catch (error) {
      setMedia([]);
      setMessage(error.message || "Media could not be loaded.", "error");
    } finally {
      setIsLoading(false);
    }
  }, [setMessage]);

  useEffect(() => {
    void Promise.resolve().then(loadMedia);
  }, [loadMedia]);

  const allSelected = media.length > 0 && selected.size === media.length;
  const selectedSize = useMemo(
    () => media.filter((item) => selected.has(item.id)).reduce((total, item) => total + item.size, 0),
    [media, selected],
  );

  const toggleMedia = (id) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const runDownload = async (action, request, fallbackName) => {
    try {
      setBusyAction(action);
      const response = await request();
      await saveResponseFile(response, fallbackName);
      setMessage("Download started successfully.", "success");
    } catch (error) {
      setMessage(error.message || "Download failed.", "error");
    } finally {
      setBusyAction("");
    }
  };

  const downloadSelected = () => runDownload(
    "selected",
    () => adminDownload("/admin-tools/media/download", {
      method: "POST",
      body: JSON.stringify({ ids: [...selected] }),
    }),
    "svfs-selected-media.zip",
  );

  const downloadAll = () => runDownload(
    "all",
    () => adminDownload("/admin-tools/media/download", {
      method: "POST",
      body: JSON.stringify({ all: true }),
    }),
    "svfs-all-media.zip",
  );

  const downloadBackup = () => runDownload(
    "backup",
    () => adminDownload("/admin-tools/backup"),
    "svfs-full-backup.zip",
  );

  return (
    <div className="grid gap-4 md:gap-6">
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#2f5bea]">Main Admin Tools</p>
            <h1 className="mt-1 text-xl font-black text-slate-950 md:text-2xl">Media & Database Backup</h1>
            <p className="mt-2 text-xs font-semibold leading-5 text-slate-500 md:text-sm">
              Verify and download stored images, videos, PDFs, or a complete database backup.
            </p>
          </div>
          <button type="button" onClick={loadMedia} disabled={isLoading} className="flex h-10 items-center justify-center gap-2 rounded-lg bg-slate-100 px-4 text-xs font-black text-slate-700 hover:bg-slate-900 hover:text-white disabled:opacity-50">
            <RefreshCw size={15} className={isLoading ? "animate-spin" : ""} /> Refresh
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-xl bg-[#eef4ff] p-3 text-[#2f5bea] md:p-4"><ImageIcon size={19} /><p className="mt-2 text-[11px] font-bold uppercase">All media</p><p className="text-xl font-black">{summary.count}</p><p className="text-[9px] font-bold">{summary.images} images · {summary.videos} videos · {summary.pdfs} PDFs</p></div>
          <div className="rounded-xl bg-amber-50 p-3 text-amber-700 md:p-4"><Archive size={19} /><p className="mt-2 text-[11px] font-bold uppercase">Storage</p><p className="text-xl font-black">{formatBytes(summary.bytes)}</p></div>
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700 md:p-4"><Download size={19} /><p className="mt-2 text-[11px] font-bold uppercase">Selected</p><p className="text-xl font-black">{selected.size}</p><p className="text-[10px] font-bold">{formatBytes(selectedSize)}</p></div>
          <button type="button" onClick={downloadBackup} disabled={Boolean(busyAction)} className="rounded-xl bg-slate-950 p-3 text-left text-white transition hover:bg-[#2f5bea] disabled:opacity-50 md:p-4">
            <Database size={19} /><p className="mt-2 text-[11px] font-bold uppercase">All data</p><p className="text-sm font-black">{busyAction === "backup" ? "Preparing..." : "Download Backup"}</p>
          </button>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-3 sm:flex-row sm:items-center sm:justify-between md:p-4">
          <label className="flex items-center gap-2 text-xs font-black text-slate-700">
            <input type="checkbox" checked={allSelected} onChange={() => setSelected(allSelected ? new Set() : new Set(media.map((item) => item.id)))} className="h-4 w-4 accent-[#2f5bea]" />
            Select all media
          </label>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <button type="button" onClick={downloadSelected} disabled={!selected.size || Boolean(busyAction)} className="flex h-10 items-center justify-center gap-2 rounded-lg bg-[#2f5bea] px-3 text-[11px] font-black text-white disabled:opacity-40 md:text-xs"><Download size={14} />{busyAction === "selected" ? "Preparing..." : "Download Selected"}</button>
            <button type="button" onClick={downloadAll} disabled={!media.length || Boolean(busyAction)} className="flex h-10 items-center justify-center gap-2 rounded-lg bg-amber-500 px-3 text-[11px] font-black text-white disabled:opacity-40 md:text-xs"><Archive size={14} />{busyAction === "all" ? "Preparing..." : "Download All"}</button>
          </div>
        </div>

        {isLoading ? (
          <p className="p-10 text-center text-xs font-bold text-slate-500">Loading media...</p>
        ) : media.length ? (
          <div className="grid grid-cols-2 gap-2 p-2 sm:grid-cols-3 md:gap-4 md:p-4 lg:grid-cols-4 2xl:grid-cols-5">
            {media.map((item) => (
              <article key={item.id} className={`overflow-hidden rounded-xl border bg-white ${selected.has(item.id) ? "border-[#2f5bea] ring-2 ring-[#13b981]/25" : "border-slate-200"}`}>
                <button type="button" onClick={() => toggleMedia(item.id)} className="relative block aspect-[4/3] w-full overflow-hidden bg-slate-100 text-left">
                  {item.contentType?.startsWith("image/") ? (
                    <img src={assetUrl(item.url)} alt={item.name || "Stored image"} loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <span className="grid h-full place-items-center text-slate-500">
                      {item.contentType?.startsWith("video/") ? <Film size={38} /> : <FileText size={38} />}
                    </span>
                  )}
                  <span className={`absolute left-2 top-2 grid h-6 w-6 place-items-center rounded-md border text-xs font-black ${selected.has(item.id) ? "border-[#2f5bea] bg-[#2f5bea] text-white" : "border-white bg-white/90 text-transparent"}`}>✓</span>
                </button>
                <div className="p-2.5 md:p-3">
                  <p className="break-all text-[11px] font-black leading-4 text-slate-900" title={item.name}>{item.name}</p>
                  <p className="mt-1 text-[10px] font-bold text-slate-500">{item.kind} · {formatBytes(item.size)}</p>
                  <button type="button" onClick={() => runDownload(item.id, () => adminDownload(`/admin-tools/media/${item.id}/download`), item.name)} disabled={Boolean(busyAction)} className="mt-2 flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-slate-100 text-[10px] font-black text-slate-700 hover:bg-slate-900 hover:text-white disabled:opacity-40"><Download size={12} />Download</button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="p-10 text-center text-xs font-bold text-slate-500">No GridFS media found.</p>
        )}
      </section>
    </div>
  );
}

