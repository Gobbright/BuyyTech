export function toastSuccess(message) {
  const el = document.createElement('div')
  el.textContent = message
  Object.assign(el.style, {
    position: 'fixed', bottom: '24px', left: '50%', transform: 'translateX(-50%)',
    background: '#10b981', color: '#fff', padding: '10px 20px',
    borderRadius: '10px', fontSize: '14px', fontWeight: '600',
    boxShadow: '0 4px 16px rgba(0,0,0,0.18)', zIndex: '9999',
    pointerEvents: 'none', whiteSpace: 'nowrap',
    animation: 'fadeInUp 0.25s ease',
  })
  document.body.appendChild(el)
  setTimeout(() => el.remove(), 2500)
}
