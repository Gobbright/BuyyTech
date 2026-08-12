import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Admin from './Admin/Admin'

function AdminBodyOverride() {
  useEffect(() => {
    const body = document.body
    const prevOverflow = body.style.overflow
    const prevHeight = body.style.height
    const prevWidth = body.style.width
    const prevBg = body.style.backgroundColor

    body.style.overflow = 'auto'
    body.style.height = 'auto'
    body.style.width = 'auto'
    body.style.backgroundColor = '#f8fafc'

    return () => {
      body.style.overflow = prevOverflow
      body.style.height = prevHeight
      body.style.width = prevWidth
      body.style.backgroundColor = prevBg
    }
  }, [])

  return null
}

export default function AdminApp() {
  return (
    <>
      <AdminBodyOverride />
      <Routes>
        <Route path="/admin/*" element={<Admin />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </>
  )
}
