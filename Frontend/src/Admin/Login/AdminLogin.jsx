import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, LockKeyhole, Mail, ShieldCheck, Truck } from "lucide-react";
import { fetchDemoAdmins } from "../auth/jwtAuth";
import { useAdminToast } from "../components/useAdminToast";
import PasswordField from "../../components/PasswordField";
import adminLogo from "../../assets/buyytech-logo.svg";

const defaultAdminAccounts = [
  { email: "admin@buyytech.com", password: "admin123", name: "Main Admin", role: "main_admin" },
  { email: "orders@buyytech.com", password: "orders123", name: "Orders Manager", role: "orders_manager" },
  { email: "support@buyytech.com", password: "support123", name: "Support Viewer", role: "support_viewer" },
];

export default function AdminLogin({ onDeliveryQuickLogin, onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const setError = useAdminToast();
  const [demoAdmins, setDemoAdmins] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loginType, setLoginType] = useState("admin");
  const isDeliveryRole = (role = "") => String(role).replace(/-/g, "_") === "delivery_partner";
  const visibleDemoAdmins = demoAdmins.filter((user) =>
    loginType === "delivery" ? isDeliveryRole(user.role) : !isDeliveryRole(user.role),
  );
  const quickAdminAccounts = defaultAdminAccounts.map((fallback) =>
    visibleDemoAdmins.find((user) => user.email === fallback.email && user.password) || fallback
  );
  const deliveryDemoAccount = demoAdmins.find((user) => isDeliveryRole(user.role) && user.password);

  useEffect(() => {
    fetchDemoAdmins().then(setDemoAdmins).catch(() => setDemoAdmins([]));
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true);
    const result = await onLogin({ email, password, loginType });

    if (!result.ok) {
      setError(result.message || "Enter a valid email and password.");
      setIsLoading(false);
    }
  };

  const handleAutoLogin = async (user) => {
    const nextLoginType = isDeliveryRole(user.role) ? "delivery" : "admin";
    setLoginType(nextLoginType);
    setEmail(user.email);
    setPassword(user.password || "");
    setError("");
    setIsLoading(true);

    const result = await onLogin({ email: user.email, password: user.password, loginType: nextLoginType });

    if (!result.ok) {
      setError(result.message || "Demo auto login failed.");
      setIsLoading(false);
    }

    return result;
  };

  const handleDeliveryQuickLogin = async () => {
    setError("");
    setIsLoading(true);

    const result = onDeliveryQuickLogin
      ? await onDeliveryQuickLogin()
      : deliveryDemoAccount
        ? await handleAutoLogin(deliveryDemoAccount)
        : { ok: false, message: "Delivery quick login account is not available." };

    if (!result?.ok) {
      setError(result?.message || "Delivery quick login failed.");
      setIsLoading(false);
    }
  };

  return (
    <section className="admin-shell admin-login-shell min-h-screen px-3 py-5 text-slate-950 sm:px-4 md:flex md:items-center md:justify-center md:py-8">
      <div className="admin-login-card mx-auto grid w-full max-w-5xl overflow-hidden rounded-lg border border-slate-200 bg-white lg:grid-cols-[0.9fr_1.1fr]">
        <div className="admin-login-side hidden p-8 text-white lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="mx-auto flex h-40 w-40 items-center justify-center rounded-lg border border-white/30 bg-white p-3">
              <img src={adminLogo} alt="BT" className="h-full w-full object-contain" />
            </div>
            <div className="mt-8 rounded-lg border border-white/10 bg-white/10 p-5">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#a7f3d0]">Admin Workspace</p>
              <h1 className="mt-3 text-2xl font-extrabold leading-tight">Simple store management</h1>
              <p className="mt-3 text-sm font-semibold leading-6 text-white/75">
                Orders, inventory, billing, customers, and delivery tools are organized for fast daily work.
              </p>
            </div>
          </div>
          <div className="grid gap-3 text-sm font-bold text-white/85">
            {["One-tap main admin login", "Mobile-ready dashboard", "Clear grouped navigation"].map((item) => (
              <div key={item} className="flex items-center gap-2 rounded-lg bg-white/10 px-4 py-3">
                <ShieldCheck size={16} className="text-[#a7f3d0]" />
                {item}
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 md:p-10">
          <div className="mb-6 text-center lg:text-left">
            <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-lg border border-slate-200 bg-white p-2 sm:h-28 sm:w-28 lg:hidden">
              <img src={adminLogo} alt="BT" className="h-full w-full object-contain" />
            </div>
            <div className="mb-4 hidden h-12 w-12 items-center justify-center rounded-lg bg-[#eef4ff] text-[#2f5bea] lg:flex">
              <ShieldCheck size={24} />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-950 md:text-3xl">
              {loginType === "delivery" ? "Delivery Login" : "Admin Login"}
            </h2>
            <p className="mt-2 text-sm font-semibold leading-6 text-slate-500">
              {loginType === "delivery" ? "Manage delivery status and OTP verification." : "Manage the store dashboard with a clean workspace."}
            </p>
          </div>

          <div className="mb-5 grid grid-cols-2 rounded-lg border border-slate-200 bg-slate-50 p-1">
            {[
              { value: "admin", label: "Admin", icon: ShieldCheck },
              { value: "delivery", label: "Delivery", icon: Truck },
            ].map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                onClick={() => {
                  setLoginType(value);
                  setEmail("");
                  setPassword("");
                  setError("");
                }}
                className={`flex h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-extrabold transition ${loginType === value ? "bg-white text-[#2563eb] ring-1 ring-slate-200" : "text-slate-500 hover:text-slate-950"}`}
              >
                <Icon size={17} />
                {label}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <label className="block">
              <span className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800"><Mail size={17} className="text-[#2f5bea]" />Email Address</span>
              <input
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError("");
                }}
                className="h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none transition focus:border-[#13b981] focus:bg-white focus:ring-4 focus:ring-[#13b981]/15"
                placeholder={loginType === "delivery" ? "delivery email" : "admin email"}
              />
            </label>

            <label className="block">
              <span className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800"><LockKeyhole size={17} className="text-[#2f5bea]" />Password</span>
              <PasswordField
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError("");
                }}
                className="h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm font-semibold outline-none transition focus:border-[#13b981] focus:bg-white focus:ring-4 focus:ring-[#13b981]/15"
                placeholder="Enter password"
              />
            </label>
          </div>


          <button type="submit" disabled={isLoading} className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#2f5bea] px-5 text-sm font-extrabold text-white transition hover:bg-slate-950 disabled:cursor-not-allowed disabled:opacity-70">
            {isLoading ? "Checking..." : loginType === "delivery" ? "Login Delivery Dashboard" : "Login Admin Dashboard"}
            <ArrowRight size={18} />
          </button>

          {loginType === "admin" && (
            <div className="mt-3 grid grid-cols-3 gap-2">
              {quickAdminAccounts.map((account) => (
                <button key={account.email} type="button" disabled={isLoading} onClick={() => handleAutoLogin(account)} className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg border border-[#2f5bea] bg-white px-2 py-2 text-[10px] font-extrabold leading-tight text-[#2f5bea] transition hover:bg-[#eef4ff] disabled:cursor-not-allowed disabled:opacity-60 sm:text-xs">
                  <ShieldCheck size={15} />
                  {account.name}
                </button>
              ))}
            </div>
          )}

          {loginType === "delivery" && (
            <button type="button" disabled={isLoading} onClick={handleDeliveryQuickLogin} className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#2f5bea] bg-white px-5 text-sm font-extrabold text-[#2f5bea] transition hover:bg-[#eef4ff] disabled:cursor-not-allowed disabled:opacity-60">
              <Truck size={17} />
              Quick Login
            </button>
          )}

          <Link to="/" className="mt-3 flex h-11 w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-5 text-sm font-extrabold text-slate-700 transition !no-underline hover:border-[#13b981] hover:bg-[#eef4ff] hover:text-[#2f5bea]">Back to Website</Link>

          <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-slate-400">
              {loginType === "delivery" ? "Development delivery account" : "Development admin accounts"}
            </p>
            <div className="mt-3 grid max-h-64 gap-2 overflow-y-auto pr-1">
              {visibleDemoAdmins.map((user) => (
                <div key={user.email} className="rounded-lg border border-slate-200 bg-white p-3 text-xs font-bold text-slate-600">
                  <span className="block text-slate-900">{user.name} - {user.label}</span>
                  <span className="mt-2 block break-all">ID: {user.email}</span>
                  {user.password && <span className="mt-1 block">Password: {user.password}</span>}
                  <button type="button" disabled={isLoading || !user.password} onClick={() => handleAutoLogin(user)} className="mt-3 flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-[#2f5bea] px-3 text-xs font-extrabold text-white transition hover:bg-slate-950 disabled:cursor-not-allowed disabled:opacity-50">
                    <ArrowRight size={15} />
                    Auto Login
                  </button>
                </div>
              ))}
            </div>
          </div>
        </form>
      </div>

      <a href="https://buyytech.com/" target="_blank" rel="noreferrer" className="fixed bottom-3 right-4 text-xs font-extrabold text-slate-400 !no-underline transition hover:text-[#2f5bea]">Developed by BuyyTech</a>
    </section>
  );
}



