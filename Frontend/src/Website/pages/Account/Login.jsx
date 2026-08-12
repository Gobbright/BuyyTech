import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronLeft,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Toast from '../../../components/Toast'
import buyyTechLogo from '../../../assets/Images/BuyyTech_logo_removebg.png'
import { useUser } from '../../context/UserContext'

const initialLoginForm = { email: '', password: '' }
const initialRegisterForm = {
  name: '',
  email: '',
  phone: '',
  city: '',
  password: '',
  confirmPassword: '',
}

const inputClass = 'h-12 w-full rounded-[6px] border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#0787cf] focus:ring-2 focus:ring-sky-100'
const primaryButton = 'flex h-12 w-full items-center justify-center gap-2 rounded-[6px] bg-[#0787cf] px-5 text-sm font-bold text-white transition hover:bg-[#0677b6] disabled:cursor-not-allowed disabled:opacity-55'

function validateDetails(form) {
  if (form.name.trim().length < 2) return 'Enter your full name'
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return 'Enter a valid email address'
  if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\D/g, '').slice(-10))) return 'Enter a valid 10-digit mobile number'
  if (!form.city.trim()) return 'Enter your city'
  return ''
}

function validatePassword(form) {
  if (form.password.length < 8) return 'Password must contain at least 8 characters'
  if (!/[A-Z]/.test(form.password) || !/[a-z]/.test(form.password) || !/\d/.test(form.password)) {
    return 'Use uppercase, lowercase and a number in your password'
  }
  if (form.password !== form.confirmPassword) return 'Passwords do not match'
  return ''
}

function Field({ label, icon: Icon, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-bold text-slate-700">{label}</span>
      <span className="relative block">
        <span className="pointer-events-none absolute left-0 top-0 flex h-12 w-11 items-center justify-center text-slate-400">
          <Icon className="h-4 w-4" />
        </span>
        {children}
      </span>
    </label>
  )
}

function PasswordToggle({ visible, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="absolute right-0 top-0 flex h-12 w-12 items-center justify-center text-slate-400 transition hover:text-[#0787cf]"
      aria-label={visible ? 'Hide password' : 'Show password'}
      title={visible ? 'Hide password' : 'Show password'}
    >
      {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </button>
  )
}

function ErrorMessage({ message }) {
  if (!message) return null
  return (
    <div className="mb-5 border-l-4 border-rose-500 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700" role="alert">
      {message}
    </div>
  )
}

function OtpInput({ value, onChange, label }) {
  return (
    <input
      value={value}
      onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, 6))}
      inputMode="numeric"
      autoComplete="one-time-code"
      className="h-16 w-full rounded-[8px] border border-sky-200 bg-sky-50 px-4 text-center font-mono text-2xl font-bold text-slate-950 outline-none transition focus:border-[#0787cf] focus:ring-2 focus:ring-sky-100"
      placeholder="000000"
      aria-label={label}
    />
  )
}

function RegistrationSteps({ currentStep }) {
  const steps = ['Details', 'Password', 'Verify']
  return (
    <ol className="mb-7 grid grid-cols-3" aria-label="Registration progress">
      {steps.map((label, index) => {
        const step = index + 1
        const reached = step <= currentStep
        return (
          <li key={label} className="relative flex flex-col items-center">
            {index ? <span className={`absolute right-1/2 top-4 h-px w-full ${reached ? 'bg-[#0787cf]' : 'bg-slate-200'}`} /> : null}
            <span className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold ${reached ? 'border-[#0787cf] bg-[#0787cf] text-white' : 'border-slate-200 bg-white text-slate-400'}`}>
              {step < currentStep ? <Check className="h-4 w-4" /> : step}
            </span>
            <span className={`mt-2 text-[11px] font-bold ${step === currentStep ? 'text-[#0787cf]' : 'text-slate-500'}`}>{label}</span>
          </li>
        )
      })}
    </ol>
  )
}

export default function Login({ initialMode }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { requestLoginOtp, verifyLoginOtp, sendRegistrationOtp, verifyRegistrationOtp } = useUser()
  const mode = initialMode || (location.pathname === '/register' ? 'register' : 'login')
  const [loginForm, setLoginForm] = useState(initialLoginForm)
  const [loginStep, setLoginStep] = useState(1)
  const [loginOtp, setLoginOtp] = useState('')
  const [registerForm, setRegisterForm] = useState(initialRegisterForm)
  const [registerStep, setRegisterStep] = useState(1)
  const [registerOtp, setRegisterOtp] = useState('')
  const [showLoginPassword, setShowLoginPassword] = useState(false)
  const [showRegisterPassword, setShowRegisterPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loadingAction, setLoadingAction] = useState('')
  const [error, setError] = useState('')
  const [toast, setToast] = useState(null)
  const from = location.state?.from || { pathname: '/account' }

  const updateLogin = (field, value) => {
    setLoginForm((current) => ({ ...current, [field]: value }))
    setError('')
  }

  const updateRegister = (field, value) => {
    setRegisterForm((current) => ({ ...current, [field]: value }))
    setError('')
  }

  const switchMode = (nextMode) => {
    setError('')
    navigate(nextMode === 'register' ? '/register' : '/login', { state: location.state })
  }

  const finishAuthentication = (message) => {
    setToast({ type: 'success', message })
    window.setTimeout(() => {
      if (typeof from === 'string') {
        navigate(from, { replace: true })
        return
      }
      navigate(from.pathname || '/account', { replace: true, state: from.state })
    }, 700)
  }

  const sendLoginOtp = async () => {
    await requestLoginOtp(loginForm.email.trim(), loginForm.password)
    setLoginStep(2)
    setLoginOtp('')
  }

  const handleLoginCredentials = async (event) => {
    event.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(loginForm.email.trim())) {
      setError('Enter a valid email address')
      return
    }
    if (!loginForm.password) {
      setError('Enter your password')
      return
    }
    setLoadingAction('login-send')
    setError('')
    try {
      await sendLoginOtp()
      setToast({ type: 'success', message: 'Login OTP sent to your email.' })
    } catch (submitError) {
      setError(submitError.message || 'Unable to send login OTP')
    } finally {
      setLoadingAction('')
    }
  }

  const handleVerifyLogin = async (event) => {
    event.preventDefault()
    if (!/^\d{6}$/.test(loginOtp)) {
      setError('Enter the 6-digit OTP from your email')
      return
    }
    setLoadingAction('login-verify')
    setError('')
    try {
      const sessionUser = await verifyLoginOtp({ email: loginForm.email, otp: loginOtp })
      finishAuthentication(`Welcome back, ${sessionUser?.name || 'Customer'}!`)
    } catch (submitError) {
      setError(submitError.message || 'OTP verification failed')
    } finally {
      setLoadingAction('')
    }
  }

  const handleResendLoginOtp = async () => {
    setLoadingAction('login-send')
    setError('')
    try {
      await sendLoginOtp()
      setToast({ type: 'success', message: 'A new login OTP has been sent.' })
    } catch (submitError) {
      setError(submitError.message || 'Unable to resend OTP')
    } finally {
      setLoadingAction('')
    }
  }

  const handleDetails = (event) => {
    event.preventDefault()
    const validationError = validateDetails(registerForm)
    if (validationError) {
      setError(validationError)
      return
    }
    setError('')
    setRegisterStep(2)
  }

  const sendRegisterOtp = async () => {
    await sendRegistrationOtp({
      name: registerForm.name.trim(),
      email: registerForm.email.trim(),
      phone: registerForm.phone.replace(/\D/g, '').slice(-10),
      city: registerForm.city.trim(),
      password: registerForm.password,
    })
    setRegisterStep(3)
    setRegisterOtp('')
  }

  const handlePassword = async (event) => {
    event.preventDefault()
    const validationError = validatePassword(registerForm)
    if (validationError) {
      setError(validationError)
      return
    }
    setLoadingAction('register-send')
    setError('')
    try {
      await sendRegisterOtp()
      setToast({ type: 'success', message: 'Verification OTP sent to your email.' })
    } catch (submitError) {
      setError(submitError.message || 'Unable to send verification OTP')
    } finally {
      setLoadingAction('')
    }
  }

  const handleVerifyRegister = async (event) => {
    event.preventDefault()
    if (!/^\d{6}$/.test(registerOtp)) {
      setError('Enter the 6-digit OTP from your email')
      return
    }
    setLoadingAction('register-verify')
    setError('')
    try {
      const sessionUser = await verifyRegistrationOtp({ email: registerForm.email, otp: registerOtp })
      finishAuthentication(`Welcome, ${sessionUser?.name || registerForm.name}! Your account is ready.`)
    } catch (submitError) {
      setError(submitError.message || 'OTP verification failed')
    } finally {
      setLoadingAction('')
    }
  }

  const handleResendRegisterOtp = async () => {
    setLoadingAction('register-send')
    setError('')
    try {
      await sendRegisterOtp()
      setToast({ type: 'success', message: 'A new verification OTP has been sent.' })
    } catch (submitError) {
      setError(submitError.message || 'Unable to resend OTP')
    } finally {
      setLoadingAction('')
    }
  }

  const renderLogin = () => (
    <div className="mx-auto w-full max-w-[440px]">
      <span className="flex h-11 w-11 items-center justify-center rounded-[8px] bg-sky-50 text-[#0787cf]">
        {loginStep === 1 ? <LockKeyhole className="h-5 w-5" /> : <Mail className="h-5 w-5" />}
      </span>
      <h1 className="mt-5 text-3xl font-bold text-slate-950">{loginStep === 1 ? 'Welcome back' : 'Check your email'}</h1>
      <p className="mb-7 mt-2 text-sm leading-6 text-slate-500">
        {loginStep === 1 ? 'Sign in to view orders, saved items and account details.' : `Enter the 6-digit OTP sent to ${loginForm.email}.`}
      </p>
      <ErrorMessage message={error} />
      {loginStep === 1 ? (
        <form onSubmit={handleLoginCredentials} className="space-y-5">
          <Field label="Email address" icon={Mail}>
            <input type="email" value={loginForm.email} onChange={(event) => updateLogin('email', event.target.value)} autoComplete="email" className={inputClass} placeholder="you@example.com" />
          </Field>
          <Field label="Password" icon={KeyRound}>
            <input type={showLoginPassword ? 'text' : 'password'} value={loginForm.password} onChange={(event) => updateLogin('password', event.target.value)} autoComplete="current-password" className={`${inputClass} pr-12`} placeholder="Enter your password" />
            <PasswordToggle visible={showLoginPassword} onClick={() => setShowLoginPassword((visible) => !visible)} />
          </Field>
          <button type="submit" disabled={loadingAction === 'login-send'} className={primaryButton}>
            {loadingAction === 'login-send' ? 'Sending OTP...' : 'Continue securely'}
            {loadingAction !== 'login-send' ? <ArrowRight className="h-4 w-4" /> : null}
          </button>
          <Link
            to="/admin"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-[6px] border border-slate-300 bg-white px-5 text-sm font-bold text-slate-700 transition hover:border-[#0787cf] hover:bg-sky-50 hover:text-[#0787cf]"
          >
            <ShieldCheck className="h-4 w-4" />
            Admin Login
          </Link>
        </form>
      ) : (
        <form onSubmit={handleVerifyLogin}>
          <OtpInput value={loginOtp} onChange={(value) => { setLoginOtp(value); setError('') }} label="Login verification OTP" />
          <button type="submit" disabled={loadingAction === 'login-verify' || loginOtp.length !== 6} className={`${primaryButton} mt-4`}>
            {loadingAction === 'login-verify' ? 'Verifying...' : 'Verify OTP & Login'}
            {loadingAction !== 'login-verify' ? <ShieldCheck className="h-4 w-4" /> : null}
          </button>
          <div className="mt-5 flex items-center justify-between gap-4 text-xs">
            <button type="button" onClick={() => { setLoginStep(1); setLoginOtp(''); setError('') }} className="inline-flex items-center gap-1 font-bold text-slate-500 hover:text-slate-900"><ChevronLeft className="h-4 w-4" /> Edit login</button>
            <button type="button" onClick={handleResendLoginOtp} disabled={loadingAction === 'login-send'} className="font-bold text-[#0787cf] disabled:opacity-50">Resend OTP</button>
          </div>
        </form>
      )}
    </div>
  )

  const renderRegister = () => (
    <div className="mx-auto w-full max-w-[500px]">
      <span className="text-xs font-bold text-[#0787cf]">Create account</span>
      <h1 className="mt-2 text-3xl font-bold text-slate-950">{registerStep === 1 ? 'Your details' : registerStep === 2 ? 'Create a password' : 'Verify your email'}</h1>
      <p className="mb-5 mt-2 text-sm leading-6 text-slate-500">
        {registerStep === 1 ? 'Enter the account details used for delivery and order updates.' : registerStep === 2 ? 'Choose a secure password for your BuyyTech account.' : `Enter the 6-digit OTP sent to ${registerForm.email}.`}
      </p>
      <RegistrationSteps currentStep={registerStep} />
      <ErrorMessage message={error} />
      {registerStep === 1 ? (
        <form onSubmit={handleDetails} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label="Full name" icon={UserRound}><input value={registerForm.name} onChange={(event) => updateRegister('name', event.target.value)} autoComplete="name" className={inputClass} placeholder="Your full name" /></Field></div>
          <div className="sm:col-span-2"><Field label="Email address" icon={Mail}><input type="email" value={registerForm.email} onChange={(event) => updateRegister('email', event.target.value)} autoComplete="email" className={inputClass} placeholder="you@example.com" /></Field></div>
          <Field label="Mobile number" icon={Phone}><input type="tel" value={registerForm.phone} onChange={(event) => updateRegister('phone', event.target.value.replace(/\D/g, '').slice(0, 10))} autoComplete="tel" className={inputClass} placeholder="9876543210" /></Field>
          <Field label="City" icon={MapPin}><input value={registerForm.city} onChange={(event) => updateRegister('city', event.target.value)} autoComplete="address-level2" className={inputClass} placeholder="Chennai" /></Field>
          <button type="submit" className={`${primaryButton} mt-1 sm:col-span-2`}>Continue <ArrowRight className="h-4 w-4" /></button>
        </form>
      ) : null}
      {registerStep === 2 ? (
        <form onSubmit={handlePassword} className="space-y-4">
          <Field label="Password" icon={KeyRound}>
            <input type={showRegisterPassword ? 'text' : 'password'} value={registerForm.password} onChange={(event) => updateRegister('password', event.target.value)} autoComplete="new-password" className={`${inputClass} pr-12`} placeholder="Minimum 8 characters" />
            <PasswordToggle visible={showRegisterPassword} onClick={() => setShowRegisterPassword((visible) => !visible)} />
          </Field>
          <Field label="Confirm password" icon={ShieldCheck}>
            <input type={showConfirmPassword ? 'text' : 'password'} value={registerForm.confirmPassword} onChange={(event) => updateRegister('confirmPassword', event.target.value)} autoComplete="new-password" className={`${inputClass} pr-12`} placeholder="Repeat your password" />
            <PasswordToggle visible={showConfirmPassword} onClick={() => setShowConfirmPassword((visible) => !visible)} />
          </Field>
          <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-slate-500">
            {[
              ['8+ characters', registerForm.password.length >= 8],
              ['Uppercase', /[A-Z]/.test(registerForm.password)],
              ['Lowercase', /[a-z]/.test(registerForm.password)],
              ['Number', /\d/.test(registerForm.password)],
            ].map(([label, valid]) => (
              <span key={label} className={`flex items-center gap-2 ${valid ? 'text-emerald-600' : ''}`}>
                <span className={`flex h-4 w-4 items-center justify-center rounded-full border ${valid ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300'}`}>{valid ? <Check className="h-3 w-3" /> : null}</span>
                {label}
              </span>
            ))}
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => { setRegisterStep(1); setError('') }} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[6px] border border-slate-200 text-slate-600 hover:text-[#0787cf]" aria-label="Back to personal details" title="Back"><ChevronLeft className="h-5 w-5" /></button>
            <button type="submit" disabled={loadingAction === 'register-send'} className={primaryButton}>
              {loadingAction === 'register-send' ? 'Sending OTP...' : 'Send verification OTP'}
              {loadingAction !== 'register-send' ? <ArrowRight className="h-4 w-4" /> : null}
            </button>
          </div>
        </form>
      ) : null}
      {registerStep === 3 ? (
        <form onSubmit={handleVerifyRegister}>
          <OtpInput value={registerOtp} onChange={(value) => { setRegisterOtp(value); setError('') }} label="Account verification OTP" />
          <button type="submit" disabled={loadingAction === 'register-verify' || registerOtp.length !== 6} className={`${primaryButton} mt-4`}>
            {loadingAction === 'register-verify' ? 'Creating account...' : 'Verify & Create Account'}
            {loadingAction !== 'register-verify' ? <BadgeCheck className="h-4 w-4" /> : null}
          </button>
          <div className="mt-5 flex items-center justify-between gap-4 text-xs">
            <button type="button" onClick={() => { setRegisterStep(2); setRegisterOtp(''); setError('') }} className="inline-flex items-center gap-1 font-bold text-slate-500 hover:text-slate-900"><ChevronLeft className="h-4 w-4" /> Edit password</button>
            <button type="button" onClick={handleResendRegisterOtp} disabled={loadingAction === 'register-send'} className="font-bold text-[#0787cf] disabled:opacity-50">Resend OTP</button>
          </div>
        </form>
      ) : null}
    </div>
  )

  return (
    <div className="min-h-screen bg-[#f3f6f8] px-4 py-5 text-slate-950 sm:px-6 sm:py-8">
      <div className="mx-auto w-full max-w-[1180px]">
        <div className="mb-4 flex items-center justify-between gap-4">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 transition hover:text-[#0787cf]"><ArrowLeft className="h-4 w-4" /> Back to store</Link>
          <div className="inline-flex h-11 items-center rounded-[8px] border border-slate-200 bg-white p-1 shadow-sm">
            <button type="button" onClick={() => switchMode('login')} className={`h-9 min-w-[90px] rounded-[6px] px-4 text-sm font-bold transition ${mode === 'login' ? 'bg-[#0787cf] text-white' : 'text-slate-500 hover:text-slate-900'}`}>Login</button>
            <button type="button" onClick={() => switchMode('register')} className={`h-9 min-w-[90px] rounded-[6px] px-4 text-sm font-bold transition ${mode === 'register' ? 'bg-[#0787cf] text-white' : 'text-slate-500 hover:text-slate-900'}`}>Register</button>
          </div>
        </div>
        <main className="grid min-h-[680px] overflow-hidden rounded-[8px] border border-slate-200 bg-white shadow-[0_20px_55px_rgba(15,23,42,0.10)] lg:grid-cols-[0.82fr_1.18fr]">
          <aside className="hidden bg-[#08283f] px-10 py-11 text-white lg:flex lg:flex-col lg:justify-between">
            <div>
              <img src={buyyTechLogo} alt="BuyyTech" className="h-12 w-auto object-contain brightness-0 invert" />
              <div className="mt-16 h-1 w-12 bg-[#f4c542]" />
              <h2 className="mt-6 max-w-[360px] text-4xl font-bold leading-tight">One account for every BuyyTech order.</h2>
              <p className="mt-5 max-w-[360px] text-sm leading-7 text-sky-100/80">Your identity is confirmed by email before account access is granted.</p>
            </div>
            <div className="border-t border-white/15 pt-7">
              {[
                ['Verified access', 'Password and email OTP protection'],
                ['Account ready', 'Orders, wishlist and saved details'],
                ['Private by design', 'Securely stored customer information'],
              ].map(([title, description], index) => (
                <div key={title} className={`flex gap-4 py-3 ${index ? 'border-t border-white/10' : ''}`}>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-[#f4c542] text-[#08283f]"><Check className="h-4 w-4" /></span>
                  <span><strong className="block text-sm">{title}</strong><span className="mt-1 block text-xs text-sky-100/65">{description}</span></span>
                </div>
              ))}
            </div>
          </aside>
          <section className="flex items-center px-5 py-9 sm:px-10 lg:px-14 lg:py-12">{mode === 'login' ? renderLogin() : renderRegister()}</section>
        </main>
        <p className="mt-4 text-center text-xs text-slate-400">Protected by secure password hashing and time-limited email verification.</p>
      </div>
      {toast ? <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} /> : null}
    </div>
  )
}
