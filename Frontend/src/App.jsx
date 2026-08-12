import { Route, Routes } from 'react-router-dom'
import { UserProvider } from './Website/context/UserContext'
import Home from './Website/pages/Home/Home'
import Collections from './Website/pages/Collections/Collections'
import CategoryPage from './Website/pages/Categories/CategoryPage'
import Shop from './Website/pages/Shop/Shop'
import Deals from './Website/pages/Deals/Deals'
import Brands from './Website/pages/Brands/Brands'
import Blog from './Website/pages/Blog/Blog'
import Support from './Website/pages/Support/Support'
import Faq from './Website/pages/Support/Faq'
import PrivacyPolicy from './Website/pages/Support/PrivacyPolicy'
import TermsConditions from './Website/pages/Support/TermsConditions'
import Orders from './Website/pages/Orders/Orders'
import ProductDetail from './Website/pages/ProductDetail/ProductDetail'
import Login from './Website/pages/Account/Login'
import Register from './Website/pages/Account/Register'
import MyAccount from './Website/pages/Account/MyAccount'
import TrackOrders from './Website/pages/Orders/TrackOrders'
import Cart from './Website/pages/Cart/Cart'
import Payment from './Website/pages/Payment/Payment'
import WebsiteLayout from './Website/layout/WebsiteLayout'

export default function App() {
  return (
    <UserProvider>
      <div className="website-theme min-h-screen">
        <Routes>
          <Route element={<WebsiteLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/account" element={<MyAccount />} />
            <Route path="/track-orders" element={<TrackOrders />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/faq" element={<Faq />} />
            <Route path="/payment" element={<Payment />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms-conditions" element={<TermsConditions />} />
            <Route path="/collections" element={<Collections />} />
            <Route path="/categories/:categoryName" element={<CategoryPage />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/deals" element={<Deals />} />
            <Route path="/brands" element={<Brands />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/support" element={<Support />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/product/:productSlug" element={<ProductDetail />} />
            <Route path="*" element={<Home />} />
          </Route>
        </Routes>
      </div>
    </UserProvider>
  )
}
