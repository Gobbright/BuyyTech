import { useEffect, useState } from "react";
import { Check, Pencil, Trash2, Truck, UserPlus, X } from "lucide-react";
import { apiRequest } from "../../utils/api";
import { getAdminSession } from "../auth/jwtAuth";
import { useAdminToast } from "../components/useAdminToast";

export default function Users() {
  const session = getAdminSession();
  const isMainAdmin = session?.user?.role === "main-admin";
  const [users, setUsers] = useState([]);
  const [deliveryPartners, setDeliveryPartners] = useState([]);
  const [partnerForm, setPartnerForm] = useState({ name: "", email: "", password: "" });
  const [creatingPartner, setCreatingPartner] = useState(false);
  const setMessage = useAdminToast();
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState(null);

  const totalVerifiedUsers = users.filter((user) => user.emailVerifiedAt || user.emailVerified).length;
  const googleUsers = users.filter((user) => user.signupMethod === "google-email-otp").length;

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const result = await apiRequest("/auth/users");
        setUsers(result.data);
      } catch (error) {
        setUsers([]);
        setMessage(error.message || "Users load failed.");
      }
    };

    loadUsers();
  }, [setMessage]);

  useEffect(() => {
    if (!isMainAdmin) return;
    apiRequest("/auth/admin/delivery-partners")
      .then((result) => setDeliveryPartners(result.data || []))
      .catch((error) => setMessage(error.message || "Delivery partners could not be loaded."));
  }, [isMainAdmin, setMessage]);

  const createDeliveryPartner = async (event) => {
    event.preventDefault();
    try {
      setCreatingPartner(true);
      const result = await apiRequest("/auth/admin/delivery-partners", {
        method: "POST",
        body: JSON.stringify(partnerForm),
      });
      setDeliveryPartners((current) => [result.data, ...current]);
      setPartnerForm({ name: "", email: "", password: "" });
      setMessage(result.message || "Delivery partner account created.");
    } catch (error) {
      setMessage(error.message || "Delivery partner account could not be created.");
    } finally {
      setCreatingPartner(false);
    }
  };

  const startEdit = (user) => {
    setEditingUser(user);
    setEditForm({
      name: user.name || "",
      phone: user.phone || "",
      email: user.email || "",
      city: user.city || "",
      status: user.status || "Active",
    });
    setMessage("");
  };

  const updateEditField = (field, value) => {
    setEditForm((current) => ({ ...current, [field]: value }));
  };

  const saveUser = async () => {
    if (!editingUser || !editForm.name.trim() || !editForm.email.trim()) {
      setMessage("Enter the name and email address.");
      return;
    }

    try {
      if (editingUser._id) {
        const result = await apiRequest(`/auth/users/${editingUser._id}`, {
          method: "PUT",
          body: JSON.stringify(editForm),
        });
        setUsers((current) => current.map((user) => (user._id === editingUser._id ? result.data : user)));
      } else {
        setUsers((current) =>
          current.map((user) => ((user.id || user._id) === (editingUser.id || editingUser._id) ? { ...user, ...editForm } : user))
        );
      }
      setEditingUser(null);
      setEditForm(null);
      setMessage("User updated.");
    } catch (error) {
      setMessage(error.message || "User update failed.");
    }
  };

  const deleteUser = async (user) => {
    if (!window.confirm(`Delete user ${user.name}?`)) {
      return;
    }

    try {
      if (user._id) {
        await apiRequest(`/auth/users/${user._id}`, { method: "DELETE" });
      }
      setUsers((current) => current.filter((item) => (item._id || item.id) !== (user._id || user.id)));
      setMessage("User deleted.");
    } catch (error) {
      setMessage(error.message || "User delete failed.");
    }
  };

  return (
    <div>
      <div className="mb-5">
        <h2 className="text-2xl font-extrabold text-slate-950">Users</h2>
        <p className="mt-1 text-sm font-semibold text-slate-500">
          All registered customer data list. Passwords and secure tokens are never shown here.
        </p>
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Total Customers</p>
          <p className="mt-2 text-2xl font-black text-slate-950">{users.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Verified Emails</p>
          <p className="mt-2 text-2xl font-black text-emerald-600">{totalVerifiedUsers}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Google OTP Users</p>
          <p className="mt-2 text-2xl font-black text-[#2f5bea]">{googleUsers}</p>
        </div>
      </div>

      {isMainAdmin && (
        <section className="mb-6 rounded-3xl border border-[#bfe9ec] bg-gradient-to-br from-white to-[#eef4ff] p-4 shadow-sm sm:p-6" data-testid="admin-delivery-partner-accounts">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#2f5bea] text-white"><Truck size={22} /></span>
            <div><h3 className="text-xl font-extrabold text-slate-950">Delivery Partner Users</h3><p className="mt-1 text-xs font-semibold text-slate-500">Create secure delivery login accounts. Each partner sees only assigned orders.</p></div>
          </div>

          <form onSubmit={createDeliveryPartner} className="mt-5 grid gap-3 lg:grid-cols-[1fr_1fr_1fr_auto]">
            <label className="text-xs font-black uppercase tracking-wider text-slate-500">Partner Name<input required value={partnerForm.name} onChange={(event) => setPartnerForm((current) => ({ ...current, name: event.target.value }))} className="mt-2 h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold normal-case tracking-normal outline-none focus:border-[#13b981]" placeholder="Delivery partner name" /></label>
            <label className="text-xs font-black uppercase tracking-wider text-slate-500">Login Email<input required type="email" value={partnerForm.email} onChange={(event) => setPartnerForm((current) => ({ ...current, email: event.target.value }))} className="mt-2 h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold normal-case tracking-normal outline-none focus:border-[#13b981]" placeholder="partner@example.com" /></label>
            <label className="text-xs font-black uppercase tracking-wider text-slate-500">Temporary Password<input required type="password" minLength={8} autoComplete="new-password" value={partnerForm.password} onChange={(event) => setPartnerForm((current) => ({ ...current, password: event.target.value }))} className="mt-2 h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold normal-case tracking-normal outline-none focus:border-[#13b981]" placeholder="Letter + number, min 8" /></label>
            <button disabled={creatingPartner} className="mt-auto inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-amber-500 px-5 text-sm font-extrabold text-white transition hover:bg-[#2f5bea] disabled:opacity-50"><UserPlus size={17} /> {creatingPartner ? "Creating..." : "Create Partner"}</button>
          </form>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {deliveryPartners.map((partner) => (
              <article key={partner._id} className="rounded-2xl border border-white bg-white/90 p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3"><div><p className="font-extrabold text-slate-950">{partner.name}</p><p className="mt-1 break-all text-xs font-semibold text-slate-500">{partner.email}</p></div><span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-black uppercase text-emerald-700">{partner.status}</span></div>
                <p className="mt-3 text-[10px] font-black uppercase tracking-wider text-[#2f5bea]">Delivery Partner ID</p><p className="mt-1 break-all text-xs font-bold text-slate-600">{partner._id}</p>
              </article>
            ))}
            {deliveryPartners.length === 0 && <p className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-6 text-center text-sm font-bold text-slate-500 sm:col-span-2 xl:col-span-3">No delivery partner accounts created yet.</p>}
          </div>
        </section>
      )}

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="admin-responsive-table w-full min-w-[1120px] text-left">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase tracking-[0.12em] text-slate-400">
                <th className="px-5 py-4 font-extrabold">User ID</th>
                <th className="px-5 py-4 font-extrabold">Name</th>
                <th className="px-5 py-4 font-extrabold">Phone</th>
                <th className="px-5 py-4 font-extrabold">Email</th>
                <th className="px-5 py-4 font-extrabold">City</th>
                <th className="px-5 py-4 font-extrabold">Data</th>
                <th className="px-5 py-4 font-extrabold">Method</th>
                <th className="px-5 py-4 font-extrabold">Verified</th>
                <th className="px-5 py-4 font-extrabold">Orders</th>
                <th className="px-5 py-4 font-extrabold">Status</th>
                <th className="px-5 py-4 font-extrabold">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id || user.id} className="border-b border-slate-100 text-sm">
                  <td data-label="User ID" className="px-5 py-4">
                    <p className="font-extrabold text-slate-950">{user.userCode || user.id || "-"}</p>
                    {user._id && <p className="mt-1 text-xs font-bold text-slate-400">{String(user._id).slice(-6).toUpperCase()}</p>}
                  </td>
                  <td data-label="Name" className="px-5 py-4 font-semibold text-slate-700">{user.name}</td>
                  <td data-label="Phone" className="px-5 py-4 font-semibold text-slate-600">{user.phone}</td>
                  <td data-label="Email" className="px-5 py-4 font-semibold text-slate-600">{user.email}</td>
                  <td data-label="City" className="px-5 py-4 font-semibold text-slate-600">{user.city || "-"}</td>
                  <td data-label="Data" className="px-5 py-4 text-xs font-bold text-slate-500">
                    <p>{user.addresses?.length || 0} addresses</p>
                    <p className="mt-1">{user.notifications?.length || 0} notifications</p>
                    <p className="mt-1">{user.giftCoupons?.length || 0} coupons</p>
                  </td>
                  <td data-label="Method" className="px-5 py-4">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-extrabold text-slate-600">
                      {user.signupMethod === "google-email-otp" ? "Google OTP" : "Email OTP"}
                    </span>
                  </td>
                  <td data-label="Verified" className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-[11px] font-extrabold ${user.emailVerifiedAt || user.emailVerified ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                      {user.emailVerifiedAt || user.emailVerified ? "Verified" : "Pending"}
                    </span>
                  </td>
                  <td data-label="Orders" className="px-5 py-4 font-extrabold text-[#2f5bea]">{user.orders || 0}</td>
                  <td data-label="Status" className="px-5 py-4">
                    <span className="rounded-full bg-[#eef4ff] px-3 py-1 text-xs font-extrabold text-[#2f5bea]">
                      {user.status || "Active"}
                    </span>
                  </td>
                  <td data-label="Action" className="px-5 py-4">
                    <div className="flex flex-nowrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(user)}
                        className="inline-flex h-9 items-center gap-1 rounded-full bg-[#eef4ff] px-3 text-xs font-extrabold text-[#2f5bea] transition hover:bg-[#13b981] hover:text-white"
                      >
                        <Pencil size={14} />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteUser(user)}
                        className="inline-flex h-9 items-center gap-1 rounded-full bg-red-50 px-3 text-xs font-extrabold text-red-700 transition hover:bg-red-600 hover:text-white"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/50 p-3 sm:p-6">
          <div className="mx-auto w-full max-w-xl rounded-2xl bg-white p-4 shadow-2xl sm:rounded-3xl sm:p-5">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-extrabold text-slate-950">Edit User</h3>
                <p className="mt-1 text-sm font-semibold text-slate-500">Update the customer details.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingUser(null);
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
                saveUser();
              }}
              className="grid gap-4"
            >
              <input value={editForm.name} onChange={(event) => updateEditField("name", event.target.value)} className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-[#13b981] focus:bg-white" placeholder="Name" />
              <div className="grid gap-4 sm:grid-cols-2">
                <input value={editForm.phone} onChange={(event) => updateEditField("phone", event.target.value)} className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-[#13b981] focus:bg-white" placeholder="Phone" />
                <input value={editForm.email} onChange={(event) => updateEditField("email", event.target.value)} className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-[#13b981] focus:bg-white" placeholder="Email" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <input value={editForm.city} onChange={(event) => updateEditField("city", event.target.value)} className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-[#13b981] focus:bg-white" placeholder="City" />
                <select value={editForm.status} onChange={(event) => updateEditField("status", event.target.value)} className="h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none focus:border-[#13b981] focus:bg-white">
                  {["Active", "New", "Blocked"].map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => setEditForm(null)} className="h-11 rounded-2xl bg-slate-100 px-5 text-sm font-extrabold text-slate-700 transition hover:bg-slate-800 hover:text-white">Cancel</button>
                <button type="submit" className="flex h-11 items-center justify-center gap-2 rounded-2xl bg-[#13b981] px-5 text-sm font-extrabold text-white transition hover:bg-[#2f5bea]">
                  <Check size={16} />
                  Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

