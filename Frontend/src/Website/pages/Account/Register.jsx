import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CheckCircle2, LockKeyhole, MailCheck } from 'lucide-react'
import { useUser } from '../../context/UserContext'
import Toast from '../../../components/Toast'
import buyyTechLogo from '../../../assets/Images/BuyyTech_logo_removebg.png'

const initialProfile = {
  name: '',
  email: '',
  phone: '',
  address: '',
}

const initialSecurity = {
  otp: '',
  password: '',
  confirmPassword: '',
}

function getPasswordErrors(password, confirmPassword) {
  const errors = []

  if (!password) {
    errors.push('Password is required')
  } else {
    if (password.length < 8) errors.push('Use at least 8 characters')
    if (!/[A-Z]/.test(password)) errors.push('Add one uppercase letter')
    if (!/[a-z]/.test(password)) errors.push('Add one lowercase letter')
    if (!/\d/.test(password)) errors.push('Add one number')
  }

  if (confirmPassword && password !== confirmPassword) {
    errors.push('Passwords do not match')
  }

  return errors
}

export default function Register() {
  const navigate = useNavigate()
  const { sendRegistrationOtp, verifyRegistrationOtp, register } = useUser()

  const [profile, setProfile] = useState(initialProfile)
  const [security, setSecurity] = useState(initialSecurity)
  const [registrationToken, setRegistrationToken] = useState('')
  const [isOtpSent, setIsOtpSent] = useState(false)
  const [isEmailVerified, setIsEmailVerified] = useState(false)
  const [otpPreview, setOtpPreview] = useState('')
  const [loadingAction, setLoadingAction] = useState('')
  const [error, setError] = useState('')
  const [toast, setToast] = useState(null)

  const passwordErrors = getPasswordErrors(security.password, security.confirmPassword)

  const handleSendOtp = async () => {
    setError('')

    if (!profile.name.trim() || !profile.email.trim() || !profile.phone.trim() || !profile.address.trim()) {
      setError('Please complete all fields in the left box first')
      return
    }

    setLoadingAction('otp')
    try {
      const response = await sendRegistrationOtp({
        name: profile.name.trim(),
        email: profile.email.trim(),
        phone: profile.phone.trim(),
        address: profile.address.trim(),
      })
      setIsOtpSent(true)
      setOtpPreview(response?.otpPreview || '')
      setToast({
        type: 'success',
        message: response?.otpPreview
          ? `OTP generated. Use ${response.otpPreview} for local testing.`
          : 'Verification OTP sent to your email.',
      })
    } catch (submitError) {
      setError(submitError.message || 'Failed to send OTP')
    } finally {
      setLoadingAction('')
    }
  }

  const handleVerifyOtp = async () => {
    setError('')

    if (!security.otp.trim()) {
      setError('Enter the OTP sent to your email')
      return
    }

    setLoadingAction('verify')
    try {
      const response = await verifyRegistrationOtp({
        email: profile.email.trim(),
        otp: security.otp.trim(),
      })
      setRegistrationToken(response.registrationToken)
      setIsEmailVerified(true)
      setToast({ type: 'success', message: 'Email verified successfully.' })
    } catch (submitError) {
      setError(submitError.message || 'OTP verification failed')
    } finally {
      setLoadingAction('')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!isEmailVerified || !registrationToken) {
      setError('Verify your email first to unlock account creation')
      return
    }

    if (passwordErrors.length > 0) {
      setError(passwordErrors[0])
      return
    }

    setLoadingAction('register')
    try {
      await register({
        registrationToken,
        password: security.password,
      })
      setToast({ type: 'success', message: 'Welcome to Buyy Tech!' })
      setTimeout(() => {
        navigate('/account', { replace: true })
      }, 1500)
    } catch (submitError) {
      setError(submitError.message || 'Registration failed')
      setLoadingAction('')
    }
  }

  return (
    <div className="min-h-screen bg-white text-slate-950">
      <main className="px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <Link
            to="/"
            className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Continue shopping
          </Link>

          <div className="rounded-[32px] border border-slate-200 bg-[linear-gradient(180deg,#ffffff,#f8fbff)] p-6 shadow-[0_20px_50px_rgba(15,23,42,0.08)] sm:p-8">
            <div className="mb-8 text-center">
              <img src={buyyTechLogo} alt="Buyy Tech" className="mx-auto h-14 w-auto object-contain" />
              <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-600">Create Account</p>
              <h1 className="mt-3 text-3xl font-bold tracking-[-0.04em] text-slate-950">Verify email, then secure your account</h1>
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-600">
                Left box-la customer details and email verification. Email verify aana apram than right box enable aagi password set pannalaam.
              </p>
            </div>

            {error ? (
              <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
                <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {error}
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-2">
              <section className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)]">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                    <MailCheck className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">Step 1</p>
                    <h2 className="text-xl font-bold tracking-[-0.03em] text-slate-950">Profile and email verification</h2>
                  </div>
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">Full name</label>
                    <input
                      type="text"
                      value={profile.name}
                      onChange={(e) => {
                        setProfile((current) => ({ ...current, name: e.target.value }))
                        setError('')
                      }}
                      disabled={isEmailVerified}
                      placeholder="John Doe"
                      className="w-full rounded-[14px] border border-slate-200 bg-white px-4 py-2.5 text-[13px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">Email address</label>
                    <input
                      type="email"
                      value={profile.email}
                      onChange={(e) => {
                        setProfile((current) => ({ ...current, email: e.target.value }))
                        setError('')
                      }}
                      disabled={isEmailVerified}
                      placeholder="you@example.com"
                      className="w-full rounded-[14px] border border-slate-200 bg-white px-4 py-2.5 text-[13px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">Phone number</label>
                    <input
                      type="tel"
                      value={profile.phone}
                      onChange={(e) => {
                        setProfile((current) => ({ ...current, phone: e.target.value }))
                        setError('')
                      }}
                      disabled={isEmailVerified}
                      placeholder="+91 98765 43210"
                      className="w-full rounded-[14px] border border-slate-200 bg-white px-4 py-2.5 text-[13px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">Address</label>
                    <textarea
                      rows={4}
                      value={profile.address}
                      onChange={(e) => {
                        setProfile((current) => ({ ...current, address: e.target.value }))
                        setError('')
                      }}
                      disabled={isEmailVerified}
                      placeholder="Door no, street, area, city, pincode"
                      className="w-full rounded-[14px] border border-slate-200 bg-white px-4 py-3 text-[13px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={loadingAction === 'otp' || isEmailVerified}
                    className="w-full rounded-[14px] bg-blue-600 py-3 text-[13px] font-semibold text-white shadow-[0_10px_24px_rgba(37,99,235,0.22)] transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isEmailVerified
                      ? 'Email Verified'
                      : loadingAction === 'otp'
                        ? 'Sending OTP...'
                        : isOtpSent
                          ? 'Resend OTP'
                          : 'Send Verification OTP'}
                  </button>

                  <div className="rounded-[18px] border border-slate-200 bg-slate-50 p-4">
                    <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">Email OTP</label>
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <input
                        type="text"
                        value={security.otp}
                        onChange={(e) => {
                          setSecurity((current) => ({ ...current, otp: e.target.value }))
                          setError('')
                        }}
                        placeholder="Enter 6 digit code"
                        className="flex-1 rounded-[14px] border border-slate-200 bg-white px-4 py-2.5 text-[13px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                      />
                      <button
                        type="button"
                        onClick={handleVerifyOtp}
                        disabled={!isOtpSent || loadingAction === 'verify' || isEmailVerified}
                        className="rounded-[14px] border border-blue-200 px-5 py-2.5 text-[13px] font-semibold text-blue-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isEmailVerified ? 'Verified' : loadingAction === 'verify' ? 'Verifying...' : 'Verify OTP'}
                      </button>
                    </div>
                    {otpPreview ? (
                      <p className="mt-3 text-[12px] font-semibold text-blue-600">
                        Local OTP preview: {otpPreview}
                      </p>
                    ) : null}
                  </div>
                </div>
              </section>

              <section
                className={`rounded-[28px] border p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] transition ${
                  isEmailVerified
                    ? 'border-slate-200 bg-white'
                    : 'border-slate-200 bg-slate-100 opacity-75'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${isEmailVerified ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-200 text-slate-500'}`}>
                    {isEmailVerified ? <CheckCircle2 className="h-5 w-5" /> : <LockKeyhole className="h-5 w-5" />}
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">Step 2</p>
                    <h2 className="text-xl font-bold tracking-[-0.03em] text-slate-950">Set password and create account</h2>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-7 text-slate-600">
                  {isEmailVerified
                    ? 'Email verified. Now create a strong password to finish registration and store this account in MongoDB.'
                    : 'This right box stays locked until the email verification in the left box is completed.'}
                </p>

                <div className="mt-5 space-y-4">
                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">Password</label>
                    <input
                      type="password"
                      value={security.password}
                      onChange={(e) => {
                        setSecurity((current) => ({ ...current, password: e.target.value }))
                        setError('')
                      }}
                      disabled={!isEmailVerified}
                      placeholder="Create strong password"
                      className="w-full rounded-[14px] border border-slate-200 bg-white px-4 py-2.5 text-[13px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">Confirm password</label>
                    <input
                      type="password"
                      value={security.confirmPassword}
                      onChange={(e) => {
                        setSecurity((current) => ({ ...current, confirmPassword: e.target.value }))
                        setError('')
                      }}
                      disabled={!isEmailVerified}
                      placeholder="Confirm password"
                      className="w-full rounded-[14px] border border-slate-200 bg-white px-4 py-2.5 text-[13px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                    />
                  </div>

                  <div className="rounded-[18px] border border-slate-200 bg-slate-50 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">Password rules</p>
                    <ul className="mt-3 space-y-2 text-[12px] text-slate-600">
                      <li className={security.password.length >= 8 ? 'text-emerald-600' : ''}>Minimum 8 characters</li>
                      <li className={/[A-Z]/.test(security.password) ? 'text-emerald-600' : ''}>At least 1 uppercase letter</li>
                      <li className={/[a-z]/.test(security.password) ? 'text-emerald-600' : ''}>At least 1 lowercase letter</li>
                      <li className={/\d/.test(security.password) ? 'text-emerald-600' : ''}>At least 1 number</li>
                      <li className={security.confirmPassword && security.password === security.confirmPassword ? 'text-emerald-600' : ''}>Password and confirm password must match</li>
                    </ul>
                  </div>

                  <button
                    type="submit"
                    disabled={!isEmailVerified || loadingAction === 'register'}
                    className="w-full rounded-[14px] bg-slate-900 py-3 text-[13px] font-semibold text-white shadow-[0_12px_24px_rgba(15,23,42,0.18)] transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loadingAction === 'register' ? 'Creating account...' : 'Create My Account'}
                  </button>
                </div>
              </section>
            </form>

            <div className="mt-8 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-[11px] font-medium text-slate-400">Already have an account?</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <Link
              to="/login"
              className="mt-6 block w-full rounded-[14px] border border-slate-200 px-4 py-2.5 text-center text-[13px] font-semibold text-blue-600 transition hover:bg-blue-50"
            >
              Sign in instead
            </Link>
          </div>
        </div>
      </main>
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
    </div>
  )
}
