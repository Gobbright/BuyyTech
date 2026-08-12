import { useCallback, useEffect, useRef, useState } from "react";
import { BellRing, CalendarDays, Globe2, ImagePlus, Megaphone, Send, Users, X } from "lucide-react";
import { apiRequest, assetUrl } from "../../utils/api";
import { useAdminToast } from "../components/useAdminToast";

const emptyMessage = {
  type: "offer",
  audience: "all",
  targetUserId: "",
  title: "",
  message: "",
  link: "/special-offers",
  showOnWebsite: true,
  expiresAt: "",
};

const formatDate = (value) => value ? new Date(value).toLocaleString("en-IN") : "";

export default function Marketing() {
  const setToast = useAdminToast();
  const imageInputRef = useRef(null);
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [messageForm, setMessageForm] = useState(emptyMessage);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);

  const loadMarketing = useCallback(async () => {
    try {
      const [messageResult, userResult] = await Promise.all([
        apiRequest("/marketing/messages"),
        apiRequest("/auth/users"),
      ]);
      setMessages(messageResult.data || []);
      setUsers(userResult.data || []);
    } catch (error) {
      setToast(error.message || "Offer and notification data could not be loaded.");
    }
  }, [setToast]);

  useEffect(() => {
    void Promise.resolve().then(loadMarketing);
  }, [loadMarketing]);

  const updateMessage = (field, value) => setMessageForm((current) => ({ ...current, [field]: value }));

  const updateMessageType = (type) => {
    setMessageForm((current) => ({
      ...current,
      type,
      link: type === "offer" ? "/special-offers" : "/account/notifications",
      showOnWebsite: type === "offer",
    }));
    if (type !== "offer") {
      setImageFile(null);
      setImagePreview("");
      if (imageInputRef.current) imageInputRef.current.value = "";
    }
  };

  const selectImage = (event) => {
    const file = event.target.files?.[0] || null;
    setImageFile(file);
    if (!file) {
      setImagePreview("");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setImagePreview(String(reader.result || ""));
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview("");
    if (imageInputRef.current) imageInputRef.current.value = "";
  };

  const sendMessage = async (event) => {
    event.preventDefault();
    setSendingMessage(true);
    try {
      const body = new FormData();
      body.append("type", messageForm.type);
      body.append("audience", messageForm.audience);
      body.append("userIds", JSON.stringify(messageForm.audience === "selected" ? [messageForm.targetUserId] : []));
      body.append("title", messageForm.title);
      body.append("message", messageForm.message);
      body.append("link", messageForm.link);
      body.append("showOnWebsite", String(messageForm.type === "offer" && messageForm.showOnWebsite));
      if (messageForm.expiresAt) body.append("expiresAt", messageForm.expiresAt);
      if (imageFile) body.append("image", imageFile, imageFile.name);

      const result = await apiRequest("/marketing/messages", { method: "POST", body });
      setMessages((current) => [result.data, ...current]);
      setMessageForm(emptyMessage);
      clearImage();
      setToast(result.message || "Notification sent.", "success");
    } catch (error) {
      setToast(error.message || "Notification could not be sent.", "error");
    } finally {
      setSendingMessage(false);
    }
  };

  const inputClass = "mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold outline-none transition focus:border-[#13b981] focus:ring-2 focus:ring-[#13b981]/15";
  const labelClass = "text-xs font-extrabold uppercase tracking-[0.08em] text-slate-500";

  return (
    <div className="space-y-6">
      <header className="rounded-3xl bg-gradient-to-r from-amber-500 to-[#2f5bea] p-5 text-white shadow-lg sm:p-7">
        <p className="text-xs font-black uppercase tracking-[0.18em] text-white/75">Customer engagement</p>
        <h1 className="mt-2 flex items-center gap-3 text-2xl font-extrabold sm:text-3xl"><Megaphone size={30} /> Offers & Notifications</h1>
        <p className="mt-2 max-w-3xl text-sm font-semibold leading-6 text-white/85">Upload an offer image, publish it on the website, and notify every customer or one selected customer.</p>
      </header>

      <form onSubmit={sendMessage} className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6" data-testid="admin-offer-form">
        <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#eef4ff] text-[#2f5bea]"><BellRing size={22} /></span><div><h2 className="text-xl font-extrabold text-slate-950">Create & Send Offer</h2><p className="text-xs font-semibold text-slate-500">Create image offers and send clear notifications to customers</p></div></div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>Message Type<select value={messageForm.type} onChange={(event) => updateMessageType(event.target.value)} className={inputClass}><option value="offer">Special Offer</option><option value="product">Product Alert</option><option value="account">Account Message</option></select></label>
          <label className={`${labelClass} flex min-h-20 cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 normal-case tracking-normal text-slate-800`}>
            <input type="checkbox" checked={messageForm.audience === "all"} onChange={(event) => updateMessage("audience", event.target.checked ? "all" : "selected")} className="h-5 w-5 accent-amber-500" />
            <span><span className="flex items-center gap-2 text-sm font-black"><Users size={17} /> Send to all users</span><span className="mt-1 block text-[11px] font-semibold text-slate-500">Every registered customer receives this notification.</span></span>
          </label>
        </div>

        {messageForm.audience === "selected" && <label className={`${labelClass} mt-4 block`}>Customer<select required value={messageForm.targetUserId} onChange={(event) => updateMessage("targetUserId", event.target.value)} className={inputClass}><option value="">Choose customer</option>{users.map((user) => <option key={user._id} value={user._id}>{user.name} - {user.email}</option>)}</select></label>}

        {messageForm.type === "offer" && (
          <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
            <div>
              <label className={`${labelClass} block`}>Offer Image
                <span className="mt-2 flex min-h-36 cursor-pointer items-center justify-center rounded-2xl border-2 border-dashed border-amber-200 bg-amber-50/50 p-4 text-center transition hover:border-amber-500">
                  <span><ImagePlus className="mx-auto text-amber-500" size={28} /><span className="mt-2 block text-sm font-black normal-case tracking-normal text-slate-800">Choose JPG, PNG, WEBP or GIF</span><span className="mt-1 block text-[10px] font-bold normal-case tracking-normal text-slate-500">Maximum 5 MB</span></span>
                  <input ref={imageInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" required={messageForm.showOnWebsite && !imageFile} onChange={selectImage} className="sr-only" aria-label="Offer image" />
                </span>
              </label>
              <label className="mt-3 flex cursor-pointer items-center gap-3 rounded-2xl border border-[#bfe9ec] bg-[#eef4ff] p-4 text-sm font-black text-[#185f66]">
                <input type="checkbox" checked={messageForm.showOnWebsite} onChange={(event) => updateMessage("showOnWebsite", event.target.checked)} className="h-5 w-5 accent-[#2f5bea]" />
                <Globe2 size={18} /> Show at website bottom-left
              </label>
            </div>
            <div className="relative min-h-48 overflow-hidden rounded-2xl bg-slate-100 ring-1 ring-slate-200">
              {imagePreview ? <img src={imagePreview} alt="Offer preview" className="h-full min-h-48 w-full object-cover" /> : <div className="grid min-h-48 place-items-center p-5 text-center text-xs font-bold text-slate-400">Offer image preview</div>}
              {imagePreview && <button type="button" onClick={clearImage} aria-label="Remove offer image" className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-black/70 text-white hover:bg-red-600"><X size={15} /></button>}
            </div>
          </div>
        )}

        <label className={`${labelClass} mt-4 block`}>Title<input required value={messageForm.title} onChange={(event) => updateMessage("title", event.target.value)} className={inputClass} placeholder="Weekend family offer" /></label>
        <label className={`${labelClass} mt-4 block`}>Message<textarea required value={messageForm.message} onChange={(event) => updateMessage("message", event.target.value)} className="mt-2 min-h-28 w-full rounded-xl border border-slate-200 p-3 text-sm font-semibold outline-none focus:border-[#13b981]" placeholder="Write the customer offer details" /></label>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>Open Link<input value={messageForm.link} onChange={(event) => updateMessage("link", event.target.value)} className={inputClass} placeholder="/special-offers" /></label>
          {messageForm.type === "offer" && <label className={labelClass}>Offer Expiry (Optional)<span className="relative block"><CalendarDays className="pointer-events-none absolute left-3 top-5 text-slate-400" size={15} /><input type="datetime-local" value={messageForm.expiresAt} onChange={(event) => updateMessage("expiresAt", event.target.value)} className={`${inputClass} pl-9`} /></span></label>}
        </div>
        <button disabled={sendingMessage} className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#2f5bea] font-extrabold text-white transition hover:bg-amber-500 disabled:opacity-60"><Send size={18} /> {sendingMessage ? "Uploading & Sending..." : "Publish & Send Notification"}</button>
      </form>

      <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <h2 className="text-xl font-extrabold text-slate-950">Sent Offer & Notification History</h2>
        <div className="mt-4 grid gap-3">
          {messages.map((item) => <article key={item._id} className="grid gap-4 rounded-2xl bg-slate-50 p-4 sm:grid-cols-[100px_minmax(0,1fr)]">{item.image ? <img src={assetUrl(item.image)} alt={item.imageName || item.title} className="h-24 w-full rounded-xl object-cover sm:w-24" /> : <div className="hidden h-24 w-24 place-items-center rounded-xl bg-slate-200 text-slate-400 sm:grid"><BellRing size={24} /></div>}<div className="min-w-0"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-extrabold text-slate-950">{item.title}</p><span className="rounded-full bg-[#eef4ff] px-3 py-1 text-[10px] font-black uppercase text-[#2f5bea]">{item.type} · {item.recipientCount} sent</span></div><p className="mt-2 text-sm font-semibold text-slate-600">{item.message}</p><div className="mt-2 flex flex-wrap gap-2 text-[10px] font-black uppercase"><span className={item.showOnWebsite ? "text-emerald-700" : "text-slate-400"}>{item.showOnWebsite ? "Website live" : "Notification only"}</span>{item.expiresAt && <span className="text-amber-700">Expires {formatDate(item.expiresAt)}</span>}</div><p className="mt-2 text-xs font-bold text-slate-400">{item.createdByName} · {formatDate(item.createdAt)}</p></div></article>)}
          {messages.length === 0 && <p className="text-sm font-bold text-slate-500">No admin notifications sent yet.</p>}
        </div>
      </section>
    </div>
  );
}

