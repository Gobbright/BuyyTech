import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import WebsiteNav from '../components/nav/WebsiteNav'
import WebsiteFooter from '../components/footer/WebsiteFooter'
import SideNavBar from '../components/SideNavBar'
import { useUser } from '../context/UserContext'

function buildSeo(pathname) {
  if (pathname === '/') {
    return {
      title: 'Buyy Tech | Online Shopping for Electronics, Laptops and Accessories',
      description: 'Shop laptops, computer components, audio gear, smart devices and accessories online at Buyy Tech.',
    }
  }

  if (pathname === '/login') {
    return {
      title: 'Sign In | Buyy Tech Account Access',
      description: 'Sign in to your Buyy Tech account to manage orders, wishlist and saved details.',
    }
  }

  if (pathname === '/register') {
    return {
      title: 'Create Account | Buyy Tech Registration',
      description: 'Create your Buyy Tech account to shop faster, save your location and track orders easily.',
    }
  }

  if (pathname.startsWith('/categories/')) {
    return {
      title: 'Shop by Category | Buyy Tech',
      description: 'Browse category-based products including computers, accessories, storage devices and more at Buyy Tech.',
    }
  }

  if (pathname.startsWith('/product/')) {
    return {
      title: 'Product Details | Buyy Tech Online Store',
      description: 'View product specifications, pricing, offers and related tech products at Buyy Tech.',
    }
  }

  const seoMap = {
    '/account': ['My Account | Buyy Tech', 'View your Buyy Tech account profile, saved details and verification status.'],
    '/track-orders': ['Track Orders | Buyy Tech', 'Track delivery progress, order status and shipment updates on Buyy Tech.'],
    '/cart': ['Shopping Cart | Buyy Tech', 'Review your selected products, quantities and pricing in the Buyy Tech shopping cart.'],
    '/faq': ['FAQ | Buyy Tech Help Center', 'Read common questions about orders, delivery, account access and support at Buyy Tech.'],
    '/payment': ['Secure Payment | Buyy Tech', 'Complete your order with billing details, payment method and final order summary on Buyy Tech.'],
    '/privacy-policy': ['Privacy Policy | Buyy Tech', 'Learn how Buyy Tech collects, uses and protects account, order and location information.'],
    '/terms-conditions': ['Terms and Conditions | Buyy Tech', 'Review the terms for using Buyy Tech, placing orders and accessing customer support.'],
    '/collections': ['Featured Collections | Buyy Tech', 'Explore curated tech collections, premium picks and trending products at Buyy Tech.'],
    '/shop': ['Shop Online | Buyy Tech', 'Shop electronics, laptops, accessories and smart devices online from Buyy Tech.'],
    '/deals': ['Best Deals | Buyy Tech', 'Discover current offers, limited-time discounts and exclusive promotions at Buyy Tech.'],
    '/brands': ['Top Brands | Buyy Tech', 'Explore trusted tech brands and premium products available on Buyy Tech.'],
    '/blog': ['Tech Blog | Buyy Tech', 'Read product updates, buying guides and tech insights from Buyy Tech.'],
    '/support': ['Customer Support | Buyy Tech', 'Contact Buyy Tech support for help with orders, products, shipping and returns.'],
    '/orders': ['Orders | Buyy Tech', 'Manage your orders, purchases and order history at Buyy Tech.'],
  }

  const [title, description] = seoMap[pathname] || ['Buyy Tech | Electronics Online Store', 'Buyy Tech online store for electronics, laptops, accessories and smart devices.']
  return { title, description }
}

export default function WebsiteLayout() {
  const location = useLocation()
  const { wishlist, cart } = useUser()
  const isAuthPage = ['/login', '/register'].includes(location.pathname)

  useEffect(() => {
    const { title, description } = buildSeo(location.pathname)
    document.title = title
    window.scrollTo({ top: 0, behavior: 'smooth' })

    const descriptionTag = document.querySelector('meta[name="description"]')
    if (descriptionTag) {
      descriptionTag.setAttribute('content', description)
    }
  }, [location.pathname])

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden text-slate-950">
      <WebsiteNav hideMobileNavigation={isAuthPage} />
      <SideNavBar cartCount={cart.length} wishlistCount={wishlist.length} />
      <div className={isAuthPage ? "flex-1" : "flex-1 pb-24 xl:pb-0"}>
        <Outlet />
      </div>
      <WebsiteFooter />
    </div>
  )
}
