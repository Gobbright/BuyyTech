import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, CircleAlert, Info, X } from "lucide-react";
import { AdminToastContext } from "./useAdminToast";

const errorPattern = /(?:fail|error|could not|unable|invalid|not found|must|required|enter |select |choose |larger than|maximum|only .* allowed|unavailable)/i;
const successPattern = /(?:success|updated|saved|deleted|added|moved|assigned|sent|delivered|published|removed|completed|created)/i;

const inferToastType = (message) => {
  if (errorPattern.test(message)) return "error";
  if (successPattern.test(message)) return "success";
  return "info";
};

const toastStyles = {
  success: {
    title: "Done",
    icon: CheckCircle2,
    iconClass: "bg-emerald-100 text-emerald-700",
    borderClass: "border-emerald-200",
  },
  error: {
    title: "Error",
    icon: CircleAlert,
    iconClass: "bg-red-100 text-red-700",
    borderClass: "border-red-200",
  },
  info: {
    title: "Notice",
    icon: Info,
    iconClass: "bg-amber-100 text-amber-700",
    borderClass: "border-amber-200",
  },
};

export function AdminToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const closeTimerRef = useRef(null);

  const dismissToast = useCallback(() => {
    window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = null;
    setToast(null);
  }, []);

  const showToast = useCallback((value, requestedType = "auto") => {
    const message = String(value || "").trim();
    window.clearTimeout(closeTimerRef.current);

    if (!message) {
      closeTimerRef.current = null;
      setToast(null);
      return;
    }

    const type = requestedType === "auto" ? inferToastType(message) : requestedType;
    setToast({ id: Date.now(), message, type: toastStyles[type] ? type : "info" });
    closeTimerRef.current = window.setTimeout(() => setToast(null), 4000);
  }, []);

  useEffect(() => () => window.clearTimeout(closeTimerRef.current), []);

  const contextValue = useMemo(() => showToast, [showToast]);
  const style = toast ? toastStyles[toast.type] : null;
  const ToastIcon = style?.icon;

  return (
    <AdminToastContext.Provider value={contextValue}>
      {children}
      {toast && (
        <div
          key={toast.id}
          role={toast.type === "error" ? "alert" : "status"}
          aria-live={toast.type === "error" ? "assertive" : "polite"}
          className={`fixed right-4 top-4 z-[200] w-[calc(100vw-2rem)] max-w-sm rounded-xl border bg-white p-4 shadow-2xl ${style.borderClass}`}
        >
          <div className="flex items-start gap-3">
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${style.iconClass}`}>
              <ToastIcon size={19} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-black text-slate-950">{style.title}</p>
              <p className="mt-1 break-words text-xs font-semibold leading-5 text-slate-600">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={dismissToast}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500 transition hover:bg-slate-800 hover:text-white"
              aria-label="Close notification"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}
    </AdminToastContext.Provider>
  );
}

