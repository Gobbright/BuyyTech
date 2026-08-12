import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useUser } from '../../context/UserContext'
import Toast from '../../../components/Toast'
import buyyTechLogo from '../../../assets/Images/BuyyTech_logo_removebg.png'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useUser()

  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [toast, setToast] = useState(null)

  const from = location.state?.from || { pathname: '/account' }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.email.trim() || !form.password) {
      setError('Please enter email and password')
      return
    }

    setLoading(true)
    setError('')

    try {
      await login(form.email.trim(), form.password)
      setToast({ type: 'success', message: 'Welcome to Buyy Tech!' })
      setTimeout(() => {
        navigate(from.pathname || '/account', { replace: true, state: from.state })
      }, 1500)
    } catch (submitError) {
      setError(submitError.message || 'Login failed. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white text-slate-950">
      <main className="px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-md">
          <Link
            to="/"
            className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Continue shopping
          </Link>

          <div className="rounded-[28px] border border-slate-200 bg-[linear-gradient(180deg,#ffffff,#f8fbff)] p-6 shadow-[0_18px_48px_rgba(15,23,42,0.08)] sm:p-8">
            <div className="mb-8 text-center">
              <img src={buyyTechLogo} alt="Buyy Tech" className="mx-auto h-14 w-auto object-contain" />
              <h1 className="mt-4 text-2xl font-bold tracking-[-0.04em] text-slate-950">Welcome back to Buyy Tech</h1>
              <p className="mt-2 text-sm text-slate-600">Sign in to your account to continue shopping</p>
            </div>

            {error ? (
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
                <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {error}
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">Email address</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => {
                    setForm((current) => ({ ...current, email: e.target.value }))
                    setError('')
                  }}
                  placeholder="you@example.com"
                  className="w-full rounded-[14px] border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">Password</label>
                  <Link to="/register" className="text-xs font-semibold text-blue-600 hover:text-blue-700">
                    Create account
                  </Link>
                </div>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => {
                      setForm((current) => ({ ...current, password: e.target.value }))
                      setError('')
                    }}
                    placeholder="********"
                    className="w-full rounded-[14px] border border-slate-200 bg-white px-4 py-2.5 pr-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowPass((value) => !value)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600"
                  >
                    {showPass ? (
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.542 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    ) : (
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-[14px] bg-blue-600 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(37,99,235,0.22)] transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Signing in...
                  </span>
                ) : (
                  'Access My Account'
                )}
              </button>
            </form>

            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-xs font-medium text-slate-400">New to Buyy Tech?</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <Link
              to="/register"
              className="block w-full rounded-[14px] border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
            >
              Create shopper account
            </Link>

            <div className="mt-4 rounded-[14px] bg-slate-50 px-4 py-3 text-center text-xs font-semibold text-slate-500">
              Admin or delivery staff?{' '}
              <Link to="/admin" className="text-blue-600 hover:text-blue-700">
                Open admin login
              </Link>
            </div>
          </div>
        </div>
      </main>
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
    </div>
  )
}

