import { useEffect, useState } from "react";
import { Check, Pencil, Trash2, X } from "lucide-react";
import { apiRequest } from "../../utils/api";
import { useAdminToast } from "../components/useAdminToast";

const statusStyles = {
  Requested: "bg-amber-50 text-amber-700",
  Scheduled: "bg-blue-50 text-blue-700",
  Pending: "bg-yellow-50 text-yellow-700",
  Completed: "bg-green-50 text-green-700",
};

const normalizedStatus = (status) => status === "Pending" ? "Requested" : status || "Requested";

export default function VideoCalls() {
  const [videoCalls, setVideoCalls] = useState([]);
  const setMessage = useAdminToast();
  const [editingCall, setEditingCall] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const loadVideoCalls = async () => {
      try {
        const result = await apiRequest("/video-calls");
        setVideoCalls(Array.isArray(result.data) ? result.data : []);
      } catch (error) {
        setVideoCalls([]);
        setMessage(error.message || "Video calls load failed.");
      }
    };

    loadVideoCalls();
  }, [setMessage]);

  const startEdit = (call) => {
    setEditingCall(call);
    setEditForm({
      name: call.name || "",
      phone: call.phone || "",
      category: call.category || "",
      date: call.date || "",
      time: call.time || "",
      status: normalizedStatus(call.status),
      adminNotes: call.adminNotes || "",
    });
    setMessage("");
  };

  const updateEditField = (field, value) => {
    setEditForm((current) => ({ ...current, [field]: value }));
  };

  const saveVideoCall = async (statusOverride = editForm?.status) => {
    if (!editingCall || !editForm.name.trim() || !editForm.phone.trim() || !editForm.date || !editForm.time) {
      setMessage("Enter the name, phone number, date, and time.");
      return;
    }

    try {
      setIsSaving(true);
      const payload = { ...editForm, status: statusOverride };
      if (editingCall._id) {
        const result = await apiRequest(`/video-calls/${editingCall._id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setVideoCalls((current) => current.map((call) => (call._id === editingCall._id ? result.data : call)));
      } else {
        setVideoCalls((current) =>
          current.map((call) => ((call._id || call.id) === (editingCall._id || editingCall.id) ? { ...call, ...payload } : call))
        );
      }
      setEditingCall(null);
      setEditForm(null);
      setMessage(
        statusOverride === "Scheduled"
          ? "Video call schedule confirmed."
          : statusOverride === "Completed"
            ? "Video call marked as completed."
            : "Video call request updated.",
        "success"
      );
    } catch (error) {
      setMessage(error.message || "Video call update failed.");
    } finally {
      setIsSaving(false);
    }
  };

  const deleteVideoCall = async (call) => {
    if (!window.confirm(`Delete the video call for ${call.name}?`)) {
      return;
    }

    try {
      if (call._id) {
        await apiRequest(`/video-calls/${call._id}`, { method: "DELETE" });
      }
      setVideoCalls((current) => current.filter((item) => (item._id || item.id) !== (call._id || call.id)));
      setMessage("Video call deleted.");
    } catch (error) {
      setMessage(error.message || "Video call delete failed.");
    }
  };

  return (
    <div>
      <div className="mb-5">
        <h2 className="text-2xl font-extrabold text-slate-950">Video Call Requests</h2>
        <p className="mt-1 text-sm font-semibold text-slate-500">
          Open customer requests, confirm the schedule, add admin notes, and mark completed calls.
        </p>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="admin-responsive-table w-full min-w-[840px] text-left">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase tracking-[0.12em] text-slate-400">
                <th className="px-5 py-4 font-extrabold">Call ID</th>
                <th className="px-5 py-4 font-extrabold">Name</th>
                <th className="px-5 py-4 font-extrabold">Phone</th>
                <th className="px-5 py-4 font-extrabold">Category</th>
                <th className="px-5 py-4 font-extrabold">Date / Time</th>
                <th className="px-5 py-4 font-extrabold">Status</th>
                <th className="px-5 py-4 font-extrabold">Action</th>
              </tr>
            </thead>
            <tbody>
              {videoCalls.map((call) => {
                const status = normalizedStatus(call.status);
                return (
                <tr key={call._id || call.id} data-testid={`admin-video-call-${call._id || call.id}`} className="border-b border-slate-100 text-sm">
                  <td data-label="Call ID" className="px-5 py-4 font-extrabold text-slate-950">{call._id || call.id}</td>
                  <td data-label="Name" className="px-5 py-4 font-semibold text-slate-700">{call.name}</td>
                  <td data-label="Phone" className="px-5 py-4 font-semibold text-slate-600">{call.phone}</td>
                  <td data-label="Category" className="px-5 py-4 font-semibold text-slate-600">
                    <span className="block">{call.category || "Shopping assistance"}</span>
                    {call.adminNotes && <span className="mt-1 block max-w-52 truncate text-[10px] text-slate-400" title={call.adminNotes}>Note: {call.adminNotes}</span>}
                  </td>
                  <td data-label="Date / Time" className="px-5 py-4 font-semibold text-slate-600">
                    <span className="block text-slate-900">{call.date}</span>
                    <span className="text-xs text-slate-500">{call.time}</span>
                  </td>
                  <td data-label="Status" className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${statusStyles[status] || statusStyles.Requested}`}>
                      {status}
                    </span>
                  </td>
                  <td data-label="Action" className="px-5 py-4">
                    <div className="flex flex-nowrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(call)}
                        className="inline-flex h-9 items-center gap-1 rounded-full bg-[#eef4ff] px-3 text-xs font-extrabold text-[#2f5bea] transition hover:bg-[#13b981] hover:text-white"
                      >
                        <Pencil size={14} />
                        {status === "Requested" ? "Review" : status === "Scheduled" ? "Update / Complete" : "View / Notes"}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteVideoCall(call)}
                        className="inline-flex h-9 items-center gap-1 rounded-full bg-red-50 px-3 text-xs font-extrabold text-red-700 transition hover:bg-red-600 hover:text-white"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              )})}
            </tbody>
          </table>
        </div>
      </div>

      {editForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/50 p-3 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="video-call-review-title">
          <div className="mx-auto my-auto w-full max-w-xl rounded-2xl bg-white p-4 shadow-2xl sm:rounded-3xl sm:p-5">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h3 id="video-call-review-title" className="text-xl font-extrabold text-slate-950">Review Video Call Request</h3>
                <p className="mt-1 text-sm font-semibold text-slate-500">Confirm the schedule, update status, and add notes visible to the customer.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingCall(null);
                  setEditForm(null);
                }}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-800 hover:text-white"
                aria-label="Close edit modal"
              >
                <X size={18} />
              </button>
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                saveVideoCall();
              }}
              className="grid gap-4"
            >
              <input value={editForm.name} onChange={(event) => updateEditField("name", event.target.value)} className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-[#13b981] focus:bg-white" placeholder="Name" />
              <div className="grid gap-4 sm:grid-cols-2">
                <input value={editForm.phone} onChange={(event) => updateEditField("phone", event.target.value)} className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-[#13b981] focus:bg-white" placeholder="Phone" />
                <input value={editForm.category} onChange={(event) => updateEditField("category", event.target.value)} className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-[#13b981] focus:bg-white" placeholder="Category" />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <input aria-label="Confirmed date" type="date" value={editForm.date} onChange={(event) => updateEditField("date", event.target.value)} className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-[#13b981] focus:bg-white" />
                <input aria-label="Confirmed time" value={editForm.time} onChange={(event) => updateEditField("time", event.target.value)} className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-[#13b981] focus:bg-white" placeholder="Time" />
                <select aria-label="Current video call status" value={editForm.status} disabled className="h-12 rounded-2xl border border-slate-200 bg-slate-100 px-4 text-sm font-semibold text-slate-600 disabled:cursor-not-allowed">
                  <option>{editForm.status}</option>
                </select>
              </div>
              <label className="grid gap-2 text-xs font-extrabold text-slate-700">
                Admin notes for customer
                <textarea aria-label="Admin notes for customer" value={editForm.adminNotes} onChange={(event) => updateEditField("adminNotes", event.target.value)} maxLength={1000} className="min-h-24 resize-y rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold outline-none focus:border-[#13b981] focus:bg-white" placeholder="Meeting instructions, availability, confirmation note, or completion note" />
                <span className="text-right text-[10px] font-bold text-slate-400">{editForm.adminNotes.length}/1000</span>
              </label>
              <div className="grid gap-2 pt-2 sm:grid-cols-2">
                {editForm.status === "Requested" && (
                  <button type="button" disabled={isSaving} onClick={() => saveVideoCall("Scheduled")} className="flex h-11 items-center justify-center gap-2 rounded-2xl bg-[#2f5bea] px-5 text-sm font-extrabold text-white transition hover:bg-[#2444c6] disabled:opacity-60">
                    <Check size={16} /> Confirm Schedule
                  </button>
                )}
                {editForm.status === "Scheduled" && (
                  <button type="button" disabled={isSaving} onClick={() => saveVideoCall("Completed")} className="flex h-11 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 text-sm font-extrabold text-white transition hover:bg-emerald-700 disabled:opacity-60">
                    <Check size={16} /> Mark Completed
                  </button>
                )}
                <button type="submit" disabled={isSaving} className="flex h-11 items-center justify-center gap-2 rounded-2xl bg-[#13b981] px-5 text-sm font-extrabold text-white transition hover:bg-[#2f5bea] disabled:opacity-60">
                  <Check size={16} />
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
                <button type="button" disabled={isSaving} onClick={() => { setEditingCall(null); setEditForm(null); }} className="h-11 rounded-2xl bg-slate-100 px-5 text-sm font-extrabold text-slate-700 transition hover:bg-slate-800 hover:text-white disabled:opacity-60">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

