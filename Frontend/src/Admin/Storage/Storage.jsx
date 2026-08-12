import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Database,
  Download,
  FileArchive,
  Files,
  HardDrive,
  ImageIcon,
  RefreshCw,
  Search,
  Server,
  Table2,
} from "lucide-react";
import { apiRequest } from "../../utils/api";
import { useAdminToast } from "../components/useAdminToast";
import { adminDownload, saveResponseFile } from "../utils/adminDownload";

const emptyStorage = {
  database: {},
  totals: {},
  capacity: {},
  gridFs: {},
  fileSystem: {},
  collections: [],
};

const formatBytes = (value = 0) => {
  const bytes = Number(value || 0);
  if (bytes < 1024) return `${bytes.toLocaleString("en-IN")} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(2)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
};

const formatNumber = (value = 0) => Number(value || 0).toLocaleString("en-IN");

const MetricCard = ({ icon: Icon, label, value, detail, tone }) => (
  <article className={`rounded-2xl p-4 ${tone}`}>
    <Icon size={20} />
    <p className="mt-3 text-[10px] font-black uppercase tracking-[0.12em] opacity-75">{label}</p>
    <p className="mt-1 break-words text-xl font-black md:text-2xl">{value}</p>
    {detail && <p className="mt-1 text-[10px] font-bold opacity-70">{detail}</p>}
  </article>
);

export default function Storage() {
  const setMessage = useAdminToast();
  const [storage, setStorage] = useState(emptyStorage);
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);

  const loadStorage = useCallback(async () => {
    try {
      setIsLoading(true);
      const result = await apiRequest("/admin-tools/storage");
      setStorage({ ...emptyStorage, ...(result.data || {}) });
    } catch (error) {
      setStorage(emptyStorage);
      setMessage(error.message || "Storage details could not be loaded.", "error");
    } finally {
      setIsLoading(false);
    }
  }, [setMessage]);

  useEffect(() => {
    void Promise.resolve().then(loadStorage);
  }, [loadStorage]);

  const downloadFullBackup = async () => {
    try {
      setIsDownloading(true);
      const response = await adminDownload("/admin-tools/backup");
      await saveResponseFile(response, "svfs-full-database-backup.zip");
      setMessage("Full database backup download started.", "success");
    } catch (error) {
      setMessage(error.message || "Database backup could not be downloaded.", "error");
    } finally {
      setIsDownloading(false);
    }
  };

  const collections = useMemo(() => {
    const term = query.trim().toLowerCase();
    return (storage.collections || []).filter((item) => !term || item.name.toLowerCase().includes(term));
  }, [query, storage.collections]);

  const calculatedAt = storage.database?.calculatedAt
    ? new Date(storage.database.calculatedAt).toLocaleString("en-IN")
    : "Not calculated";
  const fileSystemPercent = storage.fileSystem?.totalSize
    ? Math.min(100, (Number(storage.fileSystem.usedSize || 0) / Number(storage.fileSystem.totalSize)) * 100)
    : 0;
  const capacityPercent = Math.min(100, Number(storage.capacity?.usagePercent || 0));
  const capacitySource = storage.capacity?.source === "configured-plan-limit"
    ? "Configured MongoDB plan limit"
    : storage.capacity?.source === "cluster-reported"
      ? "Reported by MongoDB cluster"
      : "MongoDB plan limit is not configured";

  return (
    <div className="grid min-w-0 gap-4 md:gap-6" data-testid="admin-storage-page">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-[#2f5bea] p-4 text-white md:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[0.16em] text-orange-300">Settings · Storage</p>
              <h1 className="mt-1 text-xl font-black md:text-3xl">MongoDB Storage</h1>
              <p className="mt-2 max-w-2xl text-xs font-semibold leading-5 text-slate-300 md:text-sm">
                View calculated database, collection, index, and GridFS media storage directly from the connected MongoDB cluster.
              </p>
            </div>
            <div className="grid shrink-0 gap-2 sm:grid-cols-2">
              <button type="button" onClick={loadStorage} disabled={isLoading} className="flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 text-xs font-black text-slate-950 transition hover:bg-amber-100 disabled:opacity-60">
                <RefreshCw size={15} className={isLoading ? "animate-spin" : ""} />
                {isLoading ? "Calculating..." : "Recalculate"}
              </button>
              <button type="button" onClick={downloadFullBackup} disabled={isDownloading} className="flex h-11 items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 text-xs font-black text-white transition hover:bg-amber-500 disabled:opacity-60">
                <Download size={15} />
                {isDownloading ? "Preparing..." : "Export Full Database"}
              </button>
            </div>
          </div>

          <div className="mt-5 grid gap-2 rounded-2xl bg-white/10 p-3 text-xs font-bold sm:grid-cols-3">
            <p className="min-w-0"><span className="block text-[9px] uppercase tracking-wider text-slate-400">Provider</span><span className="mt-1 block truncate">{storage.database?.provider || "MongoDB"}</span></p>
            <p className="min-w-0"><span className="block text-[9px] uppercase tracking-wider text-slate-400">Database</span><span className="mt-1 block truncate">{storage.database?.name || "—"}</span></p>
            <p className="min-w-0"><span className="block text-[9px] uppercase tracking-wider text-slate-400">Status</span><span className={`mt-1 block ${storage.database?.connected ? "text-emerald-300" : "text-rose-300"}`}>{storage.database?.connected ? "Connected" : "Unavailable"}</span></p>
          </div>
          <p className="mt-2 truncate text-[10px] font-semibold text-slate-400" title={storage.database?.host || ""}>Host: {storage.database?.host || "—"} · Calculated: {calculatedAt}</p>
        </div>

        <div className="grid grid-cols-2 gap-3 p-3 md:grid-cols-4 md:p-5">
          <MetricCard icon={HardDrive} label="Website storage used" value={formatBytes(storage.capacity?.usedSize)} detail="Allocated database + indexes" tone="bg-amber-50 text-amber-700" />
          <MetricCard icon={Database} label="Data size" value={formatBytes(storage.totals?.dataSize)} detail={`${formatNumber(storage.totals?.documents)} documents`} tone="bg-[#eef4ff] text-[#2f5bea]" />
          <MetricCard icon={Table2} label="Collections" value={formatNumber(storage.totals?.collections)} detail={`${formatNumber(storage.totals?.views)} views`} tone="bg-violet-50 text-violet-700" />
          <MetricCard icon={Files} label="Indexes" value={formatBytes(storage.totals?.indexSize)} detail={`${formatNumber(storage.totals?.indexes)} indexes`} tone="bg-emerald-50 text-emerald-700" />
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-5">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-700"><ImageIcon size={21} /></span>
            <div><h2 className="font-black text-slate-950">GridFS Media Storage</h2><p className="text-[11px] font-semibold text-slate-500">Images, videos and PDFs stored in MongoDB</p></div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
            <div className="rounded-xl bg-slate-50 p-3"><p className="text-lg font-black text-slate-950">{formatNumber(storage.gridFs?.files)}</p><p className="text-[9px] font-black uppercase text-slate-500">Files</p></div>
            <div className="rounded-xl bg-slate-50 p-3"><p className="text-lg font-black text-slate-950">{formatNumber(storage.gridFs?.chunks)}</p><p className="text-[9px] font-black uppercase text-slate-500">Chunks</p></div>
            <div className="rounded-xl bg-slate-50 p-3"><p className="text-sm font-black text-slate-950">{formatBytes(storage.gridFs?.fileBytes)}</p><p className="text-[9px] font-black uppercase text-slate-500">File data</p></div>
            <div className="rounded-xl bg-slate-50 p-3"><p className="text-sm font-black text-slate-950">{formatBytes(storage.gridFs?.totalSize)}</p><p className="text-[9px] font-black uppercase text-slate-500">Allocated</p></div>
          </div>
        </article>

        <article data-testid="storage-capacity-card" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-5">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#eef4ff] text-[#2f5bea]"><Server size={21} /></span>
            <div><h2 className="font-black text-slate-950">MongoDB Capacity</h2><p className="text-[11px] font-semibold text-slate-500">{capacitySource}</p></div>
          </div>
          {storage.capacity?.totalSize ? (
            <div className="mt-5">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-slate-50 p-3"><p className="text-sm font-black text-slate-950">{formatBytes(storage.capacity.totalSize)}</p><p className="mt-1 text-[9px] font-black uppercase text-slate-500">Total</p></div>
                <div className="rounded-xl bg-amber-50 p-3"><p className="text-sm font-black text-amber-700">{formatBytes(storage.capacity.usedSize)}</p><p className="mt-1 text-[9px] font-black uppercase text-amber-500">Website used</p></div>
                <div className="rounded-xl bg-emerald-50 p-3"><p className="text-sm font-black text-emerald-700">{formatBytes(storage.capacity.remainingSize)}</p><p className="mt-1 text-[9px] font-black uppercase text-emerald-600">Remaining</p></div>
              </div>
              <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#2f5bea]" style={{ width: `${capacityPercent}%` }} /></div>
              <p className="mt-2 text-[10px] font-bold text-slate-500">{capacityPercent.toFixed(2)}% of MongoDB storage used by allocated website data and indexes</p>
              {storage.fileSystem?.totalSize ? <p className="mt-1 text-[9px] font-semibold text-slate-400">Cluster filesystem: {formatBytes(storage.fileSystem.usedSize)} / {formatBytes(storage.fileSystem.totalSize)} ({fileSystemPercent.toFixed(1)}%)</p> : null}
            </div>
          ) : (
            <div className="mt-4 flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-xs font-bold leading-5 text-slate-500"><FileArchive className="shrink-0" size={22} />Set MONGODB_STORAGE_LIMIT_MB to the current MongoDB plan capacity. Website usage is still calculated directly from MongoDB.</div>
          )}
        </article>
      </section>

      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 md:flex-row md:items-center md:justify-between md:p-5">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#2f5bea]">All data view</p>
            <h2 className="mt-1 text-lg font-black text-slate-950">Collection Storage Details</h2>
            <p className="mt-1 text-[11px] font-semibold text-slate-500">Every application and GridFS collection from the connected database.</p>
          </div>
          <label className="flex h-11 w-full items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 md:w-72">
            <Search size={15} className="text-slate-400" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search collections" placeholder="Search collection" className="min-w-0 flex-1 bg-transparent text-xs font-bold text-slate-800 outline-none" />
          </label>
        </div>

        {isLoading ? (
          <p className="p-10 text-center text-xs font-bold text-slate-500">Calculating MongoDB storage...</p>
        ) : collections.length ? (
          <>
            <div className="grid gap-3 p-3 md:hidden">
              {collections.map((item) => (
                <article key={item.name} data-testid={`storage-collection-${item.name}`} className="min-w-0 rounded-xl border border-slate-200 p-3">
                  <div className="flex items-start justify-between gap-2"><p className="min-w-0 break-all text-xs font-black text-slate-950">{item.name}</p>{item.isGridFs && <span className="shrink-0 rounded-full bg-amber-100 px-2 py-1 text-[8px] font-black uppercase text-amber-700">GridFS</span>}</div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-[10px] font-bold text-slate-500"><p>Documents <b className="block text-sm text-slate-900">{formatNumber(item.documents)}</b></p><p>Total <b className="block text-sm text-slate-900">{formatBytes(item.totalSize)}</b></p><p>Data <b className="block text-slate-900">{formatBytes(item.dataSize)}</b></p><p>Indexes <b className="block text-slate-900">{formatBytes(item.indexSize)}</b></p></div>
                </article>
              ))}
            </div>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[820px] border-collapse text-left text-xs">
                <thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-3">Collection</th><th className="px-3 py-3 text-right">Documents</th><th className="px-3 py-3 text-right">Data</th><th className="px-3 py-3 text-right">Storage</th><th className="px-3 py-3 text-right">Indexes</th><th className="px-5 py-3 text-right">Total</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {collections.map((item) => (
                    <tr key={item.name} className="hover:bg-slate-50/80"><td className="px-5 py-3 font-black text-slate-900">{item.name}{item.isGridFs && <span className="ml-2 rounded-full bg-amber-100 px-2 py-1 text-[8px] uppercase text-amber-700">GridFS</span>}</td><td className="px-3 py-3 text-right font-bold text-slate-600">{formatNumber(item.documents)}</td><td className="px-3 py-3 text-right font-bold text-slate-600">{formatBytes(item.dataSize)}</td><td className="px-3 py-3 text-right font-bold text-slate-600">{formatBytes(item.storageSize)}</td><td className="px-3 py-3 text-right font-bold text-slate-600">{formatBytes(item.indexSize)}</td><td className="px-5 py-3 text-right font-black text-[#2f5bea]">{formatBytes(item.totalSize)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <p className="p-10 text-center text-xs font-bold text-slate-500">{query ? "No matching collections found." : "No collection storage data found."}</p>
        )}
      </section>
    </div>
  );
}

