import { Link } from 'react-router-dom'
import { Mail, MapPin, Phone, ShieldCheck, UserRound } from 'lucide-react'
import { useUser } from '../../context/UserContext'

function DetailCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-[22px] border border-slate-200 bg-white p-5 shadow-[0_12px_32px_rgba(15,23,42,0.05)]">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <Icon className="h-5 w-5" />
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">{label}</p>
          <p className="mt-1 text-sm font-semibold text-slate-900">{value}</p>
        </div>
      </div>
    </div>
  )
}

export default function MyAccount() {
  const { user, isLoading, logout } = useUser()

  if (isLoading) {
    return (
      <main className="min-h-screen bg-white text-slate-950">
        <section className="px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl rounded-[32px] border border-slate-200 bg-slate-50 px-8 py-12 text-center shadow-[0_18px_40px_rgba(15,23,42,0.06)]">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">My Account</p>
            <h1 className="mt-4 text-3xl font-bold tracking-[-0.04em] text-slate-950">Loading your profile...</h1>
          </div>
        </section>
      </main>
    )
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-white text-slate-950">
        <section className="px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl rounded-[32px] border border-slate-200 bg-[linear-gradient(180deg,#ffffff,#f8fbff)] px-8 py-12 text-center shadow-[0_20px_46px_rgba(15,23,42,0.08)]">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">Account Access</p>
            <h1 className="mt-4 text-3xl font-bold tracking-[-0.04em] text-slate-950">Sign in to view your account</h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-600">
              Login pannina apram unga DB-la save aana name, email, phone number, address, and verification status inga full-a view pannalam.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to="/login" className="rounded-[16px] bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700">
                Sign In
              </Link>
              <Link to="/register" className="rounded-[16px] border border-blue-200 px-6 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-50">
                Create Account
              </Link>
            </div>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-white text-slate-950">
      <section className="px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="rounded-[32px] bg-[linear-gradient(135deg,#0b2447,#0f3f8c,#1570ef)] px-8 py-10 text-white shadow-[0_24px_56px_rgba(15,63,140,0.28)]">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/75">Buyy Tech Account</p>
            <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h1 className="text-3xl font-bold tracking-[-0.04em]">{user.name}</h1>
                <p className="mt-2 max-w-2xl text-sm leading-7 text-white/80">
                  Your account is connected to the backend database and loaded through JWT-authenticated profile access.
                </p>
              </div>
              <button
                type="button"
                onClick={logout}
                className="rounded-[16px] bg-white px-5 py-3 text-sm font-semibold text-blue-700 transition hover:bg-slate-100"
              >
                Sign Out
              </button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <DetailCard icon={UserRound} label="Full Name" value={user.name} />
            <DetailCard icon={Mail} label="Email Address" value={user.email} />
            <DetailCard icon={Phone} label="Phone Number" value={user.phone || 'Not added'} />
            <DetailCard icon={MapPin} label="Address" value={user.address || 'Not added'} />
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-6 shadow-[0_18px_40px_rgba(15,23,42,0.05)]">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-600">Verification Status</p>
                <h2 className="mt-2 text-xl font-bold tracking-[-0.03em] text-slate-950">
                  {user.emailVerified ? 'Email verified and account active' : 'Email verification pending'}
                </h2>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  This page is reading the signed-in user profile from the backend, so customers can view the same stored account details after login.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
