import { useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { getAdminRelativeStartPath, getAdminSession, getAdminStartPath, hasAdminAccess, loginAdmin, logoutAdmin, quickLoginDeliveryPartner } from "./auth/jwtAuth";
import Category from "./Category/Category";
import Dashboard from "./Dashboard/Dashboard";
import AdminLayout from "./Layout/AdminLayout";
import AdminLogin from "./Login/AdminLogin";
import Billing from "./Billing/Billing";
import Orders from "./Orders/Orders";
import ProductAdd from "./Products/ProductAdd";
import ProductList from "./Products/ProductList";
import ReturnReplacement from "./Returns/ReturnReplacement";
import Enquiries from "./Enquiries/Enquiries";
import Payments from "./Payments/Payments";
import Reviews from "./Reviews/Reviews";
import Users from "./Users/Users";
import VideoCalls from "./VideoCalls/VideoCalls";
import DeliveryDashboard from "./Delivery/DeliveryDashboard";
import MediaBackup from "./MediaBackup/MediaBackup";
import Storage from "./Storage/Storage";
import Marketing from "./Marketing/Marketing";
import Coupons from "./Marketing/Coupons";
import { AdminToastProvider } from "./components/AdminToast";

function ProtectedAdminRoute({ user, permission, children }) {
  if (!hasAdminAccess(user, permission)) {
    return <Navigate to={getAdminStartPath(user)} replace />;
  }

  return children;
}

export default function Admin() {
  const [session, setSession] = useState(() => getAdminSession());
  const navigate = useNavigate();

  const handleLogin = async ({ email, password, loginType }) => {
    const result = await loginAdmin({ email, password, loginType });

    if (result.ok) {
      const nextSession = getAdminSession() || { token: result.token, user: result.user };
      setSession(nextSession);
      navigate(getAdminStartPath(nextSession?.user), { replace: true });
    }

    return result;
  };

  const handleDeliveryQuickLogin = async () => {
    const result = await quickLoginDeliveryPartner();

    if (result.ok) {
      const nextSession = getAdminSession() || { token: result.token, user: result.user };
      setSession(nextSession);
      navigate(getAdminStartPath(nextSession?.user), { replace: true });
    }

    return result;
  };

  const handleLogout = () => {
    logoutAdmin();
    setSession(null);
    navigate("/admin", { replace: true });
  };

  const handleUserUpdate = (nextSession) => {
    setSession(nextSession);
  };

  if (!session) {
    return <AdminToastProvider><AdminLogin onDeliveryQuickLogin={handleDeliveryQuickLogin} onLogin={handleLogin} /></AdminToastProvider>;
  }

  return (
    <AdminToastProvider>
      <Routes>
        <Route element={<AdminLayout onLogout={handleLogout} onUserUpdate={handleUserUpdate} user={session.user} />}>
        <Route index element={<Navigate to={getAdminRelativeStartPath(session.user)} replace />} />
        <Route path="dashboard" element={<ProtectedAdminRoute user={session.user} permission="dashboard"><Dashboard /></ProtectedAdminRoute>} />
        <Route path="orders" element={<ProtectedAdminRoute user={session.user} permission="orders"><Orders /></ProtectedAdminRoute>} />
        <Route path="orders/:status" element={<ProtectedAdminRoute user={session.user} permission="orders"><Orders /></ProtectedAdminRoute>} />
        <Route path="delivery" element={<Navigate to="/admin/delivery/dashboard" replace />} />
        <Route path="delivery/:view" element={<ProtectedAdminRoute user={session.user} permission="delivery"><DeliveryDashboard /></ProtectedAdminRoute>} />
        <Route path="returns" element={<ProtectedAdminRoute user={session.user} permission="orders"><ReturnReplacement /></ProtectedAdminRoute>} />
        <Route path="billing/online" element={<ProtectedAdminRoute user={session.user} permission="billing"><Billing mode="online" /></ProtectedAdminRoute>} />
        <Route path="billing/offline" element={<ProtectedAdminRoute user={session.user} permission="billing"><Billing mode="offline" /></ProtectedAdminRoute>} />
        <Route path="payments" element={<Navigate to="/admin/payments/all" replace />} />
        <Route path="payments/all" element={<ProtectedAdminRoute user={session.user} permission="payments"><Payments key="all-payments" view="all" /></ProtectedAdminRoute>} />
        <Route path="payments/refund" element={<ProtectedAdminRoute user={session.user} permission="payments"><Payments key="refund-payments" view="refund" /></ProtectedAdminRoute>} />
        <Route path="payments/failed" element={<ProtectedAdminRoute user={session.user} permission="payments"><Payments key="failed-payments" view="failed" /></ProtectedAdminRoute>} />
        <Route path="payments/pending" element={<ProtectedAdminRoute user={session.user} permission="payments"><Payments key="pending-payments" view="pending" /></ProtectedAdminRoute>} />
        <Route path="payments/confirmed" element={<ProtectedAdminRoute user={session.user} permission="payments"><Payments key="confirmed-payments" view="confirmed" /></ProtectedAdminRoute>} />
        <Route path="payments/cancelled" element={<Navigate to="/admin/payments/failed" replace />} />
        <Route path="category" element={<ProtectedAdminRoute user={session.user} permission="category"><Category /></ProtectedAdminRoute>} />
        <Route path="category/:categoryName" element={<ProtectedAdminRoute user={session.user} permission="category"><Category /></ProtectedAdminRoute>} />
        <Route path="products" element={<ProtectedAdminRoute user={session.user} permission="products"><ProductList /></ProtectedAdminRoute>} />
        <Route path="products/add" element={<ProtectedAdminRoute user={session.user} permission="product-add"><ProductAdd /></ProtectedAdminRoute>} />
        <Route path="products/add/:categoryName" element={<ProtectedAdminRoute user={session.user} permission="product-add"><ProductAdd /></ProtectedAdminRoute>} />
        <Route path="reviews" element={<ProtectedAdminRoute user={session.user} permission="reviews"><Reviews key="all-reviews" /></ProtectedAdminRoute>} />
        <Route path="reviews/new" element={<ProtectedAdminRoute user={session.user} permission="reviews"><Reviews key="new-reviews" view="new" /></ProtectedAdminRoute>} />
        <Route path="users" element={<ProtectedAdminRoute user={session.user} permission="users"><Users /></ProtectedAdminRoute>} />
        <Route path="video-calls" element={<ProtectedAdminRoute user={session.user} permission="video-calls"><VideoCalls /></ProtectedAdminRoute>} />
        <Route path="enquiries" element={<ProtectedAdminRoute user={session.user} permission="enquiries"><Enquiries /></ProtectedAdminRoute>} />
        <Route path="media-backup" element={<ProtectedAdminRoute user={session.user} permission="media-backup"><MediaBackup /></ProtectedAdminRoute>} />
        <Route path="storage" element={<ProtectedAdminRoute user={session.user} permission="media-backup"><Storage /></ProtectedAdminRoute>} />
        <Route path="marketing" element={<ProtectedAdminRoute user={session.user} permission="marketing"><Marketing /></ProtectedAdminRoute>} />
        <Route path="coupons" element={<ProtectedAdminRoute user={session.user} permission="marketing"><Coupons /></ProtectedAdminRoute>} />
        <Route path="*" element={<Navigate to={getAdminStartPath(session.user)} replace />} />
        </Route>
      </Routes>
    </AdminToastProvider>
  );
}




