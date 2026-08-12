import { useEffect, useState } from 'react'
import { Check, AlertCircle, Info, X } from 'lucide-react'

const Toast = ({ type = 'success', message, duration = 4000, onClose }) => {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false)
      onClose?.()
    }, duration)

    return () => clearTimeout(timer)
  }, [duration, onClose])

  if (!isVisible) return null

  const styles = {
    success: {
      bg: 'bg-emerald-50',
      border: 'border-emerald-200',
      icon: 'text-emerald-600',
      text: 'text-emerald-800',
      Icon: Check,
    },
    error: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      icon: 'text-red-600',
      text: 'text-red-800',
      Icon: AlertCircle,
    },
    info: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      icon: 'text-blue-600',
      text: 'text-blue-800',
      Icon: Info,
    },
  }

  const style = styles[type] || styles.info
  const Icon = style.Icon

  return (
    <div
      className={`fixed bottom-4 right-4 flex max-w-sm items-center gap-3 rounded-[14px] border ${style.border} ${style.bg} px-4 py-3 shadow-lg sm:max-w-md md:bottom-6 md:right-6 md:max-w-lg`}
      role="alert"
    >
      <Icon className={`h-5 w-5 shrink-0 ${style.icon}`} />
      <p className={`text-sm font-medium ${style.text}`}>{message}</p>
      <button
        onClick={() => {
          setIsVisible(false)
          onClose?.()
        }}
        className={`ml-auto shrink-0 ${style.icon} transition hover:opacity-70`}
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}

export default Toast
