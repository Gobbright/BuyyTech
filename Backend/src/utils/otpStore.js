const store = new Map()

const OTP_TTL_MS = 10 * 60 * 1000 // 10 minutes

export function setOtp(email, otp) {
  store.set(email.toLowerCase(), { otp, expiresAt: Date.now() + OTP_TTL_MS })
}

export function verifyOtp(email, otp) {
  const record = store.get(email.toLowerCase())
  if (!record) return false
  if (Date.now() > record.expiresAt) {
    store.delete(email.toLowerCase())
    return false
  }
  if (record.otp !== otp) return false
  store.delete(email.toLowerCase())
  return true
}
