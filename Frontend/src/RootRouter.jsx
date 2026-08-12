import { useLocation } from 'react-router-dom'
import App from './App.jsx'
import AdminApp from './AdminApp.jsx'

export default function RootRouter() {
  const { pathname } = useLocation()
  return pathname.startsWith('/admin') ? <AdminApp /> : <App />
}
