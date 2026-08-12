/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react'
import { createItem, fetchItems, updateItem } from '../../api'
import { STORAGE_KEYS } from '../../constants/storageKeys'
import { buildOrderId, parsePrice } from '../utils/commerce'

const UserContext = createContext()

function readStoredJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback))
  } catch {
    return fallback
  }
}

function readStoredLocation() {
  return readStoredJson(STORAGE_KEYS.LOCATION, null)
}

function mergeStoredLocation(user) {
  const storedLocation = readStoredLocation()
  if (!storedLocation || !user) return user

  return {
    ...user,
    savedLocation: storedLocation,
  }
}

function persistSession(user) {
  const nextUser = user?.token ? user : null

  if (!nextUser) {
    localStorage.removeItem(STORAGE_KEYS.USER)
    localStorage.removeItem(STORAGE_KEYS.TOKEN)
    return
  }

  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(nextUser))
  localStorage.setItem(STORAGE_KEYS.TOKEN, nextUser.token)
}

export function UserProvider({ children }) {
  const [user, setUser] = useState(null)
  const [savedLocation, setSavedLocation] = useState(() => readStoredLocation())
  const [cart, setCart] = useState(() => readStoredJson(STORAGE_KEYS.CART, []))
  const [orders, setOrders] = useState(() => readStoredJson(STORAGE_KEYS.ORDERS, []))
  const [wishlist, setWishlist] = useState(() => readStoredJson(STORAGE_KEYS.WISHLIST, []))
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const bootstrapSession = async () => {
      try {
        const savedUser = localStorage.getItem(STORAGE_KEYS.USER)
        if (!savedUser) {
          setIsLoading(false)
          return
        }

        const parsedUser = JSON.parse(savedUser)
        if (!parsedUser?.token) {
          persistSession(null)
          setIsLoading(false)
          return
        }

        const profile = await fetchItems('/auth/me')
        const sessionUser = mergeStoredLocation({ ...profile, token: parsedUser.token })
        setUser(sessionUser)
        persistSession(sessionUser)
      } catch {
        persistSession(null)
        setUser(null)
      } finally {
        setIsLoading(false)
      }
    }

    bootstrapSession()
  }, [])

  const login = async (email, password) => {
    const sessionUser = mergeStoredLocation(await createItem('/auth/login', {
      email: email.trim(),
      password,
    }))
    setUser(sessionUser)
    persistSession(sessionUser)
    return sessionUser
  }

  const sendRegistrationOtp = (payload) =>
    createItem('/auth/send-otp', payload)

  const verifyRegistrationOtp = ({ email, otp }) =>
    createItem('/auth/verify-otp', {
      email: email.trim(),
      otp: otp.trim(),
    })

  const register = async ({ registrationToken, password }) => {
    const sessionUser = mergeStoredLocation(await createItem('/auth/register', {
      registrationToken,
      password,
    }))
    setUser(sessionUser)
    persistSession(sessionUser)
    return sessionUser
  }

  const refreshProfile = async () => {
    const savedUser = JSON.parse(localStorage.getItem(STORAGE_KEYS.USER) || 'null')
    if (!savedUser?.token) return null

    const profile = await fetchItems('/auth/me')
    const sessionUser = mergeStoredLocation({ ...profile, token: savedUser.token })
    setUser(sessionUser)
    persistSession(sessionUser)
    return sessionUser
  }

  const updateUserLocation = async (nextLocation) => {
    localStorage.setItem(STORAGE_KEYS.LOCATION, JSON.stringify(nextLocation))
    setSavedLocation(nextLocation)

    let sessionSnapshot = null
    setUser((currentUser) => {
      if (!currentUser?.token) return currentUser

      sessionSnapshot = {
        ...currentUser,
        savedLocation: nextLocation,
      }
      persistSession(sessionSnapshot)
      return sessionSnapshot
    })

    if (sessionSnapshot?.token) {
      try {
        const updatedProfile = await updateItem('/auth/update-profile', null, {
          savedLocation: nextLocation,
        })
        const nextUser = { ...updatedProfile, token: sessionSnapshot.token }
        setUser(nextUser)
        persistSession(nextUser)
      } catch (error) {
        console.error('Failed to persist location:', error)
      }
    }
  }

  const addToCart = (product, quantity = 1) => {
    setCart((prev) => {
      const exists = prev.find((item) => item.name === product.name)
      const updated = exists
        ? prev.map((item) =>
            item.name === product.name
              ? { ...item, quantity: item.quantity + quantity }
              : item,
          )
        : [...prev, { ...product, quantity }]

      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(updated))
      return updated
    })
  }

  const updateCartQuantity = (productName, quantity) => {
    setCart((prev) => {
      const updated = prev
        .map((item) => (item.name === productName ? { ...item, quantity } : item))
        .filter((item) => item.quantity > 0)

      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(updated))
      return updated
    })
  }

  const removeFromCart = (productName) => {
    setCart((prev) => {
      const updated = prev.filter((item) => item.name !== productName)
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(updated))
      return updated
    })
  }

  const clearCart = () => {
    setCart([])
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify([]))
  }

  const placeOrder = ({ items, paymentMethod = 'UPI / Card', billingName, billingEmail }) => {
    const nextOrder = {
      id: buildOrderId(),
      date: new Date().toISOString().slice(0, 10),
      status: 'processing',
      paymentMethod,
      customerName: billingName || user?.name || 'Guest User',
      customerEmail: billingEmail || user?.email || 'guest@buyytech.com',
      location: savedLocation?.label || user?.savedLocation?.label || user?.address || 'Location not added',
      estimatedDelivery: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      items,
    }

    const totalValue = items.reduce((sum, item) => sum + parsePrice(item.price) * (item.quantity || 1), 0)
    nextOrder.total = `$${totalValue.toFixed(2)}`

    setOrders((prev) => {
      const updated = [nextOrder, ...prev]
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated))
      return updated
    })

    setCart((prev) => {
      const purchasedNames = new Set(items.map((item) => item.name))
      const updated = prev.filter((item) => !purchasedNames.has(item.name))
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(updated))
      return updated
    })

    return nextOrder
  }

  const logout = () => {
    setUser(null)
    persistSession(null)
  }

  const addToWishlist = (product) => {
    setWishlist((prev) => {
      const exists = prev.find((item) => item.name === product.name)
      if (exists) return prev
      const updated = [...prev, product]
      localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(updated))
      return updated
    })
  }

  const removeFromWishlist = (productName) => {
    setWishlist((prev) => {
      const updated = prev.filter((item) => item.name !== productName)
      localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(updated))
      return updated
    })
  }

  const isInWishlist = (productName) =>
    wishlist.some((item) => item.name === productName)

  return (
    <UserContext.Provider
      value={{
        user,
        savedLocation,
        cart,
        orders,
        wishlist,
        isLoading,
        login,
        logout,
        register,
        refreshProfile,
        updateUserLocation,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        placeOrder,
        sendRegistrationOtp,
        verifyRegistrationOtp,
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
      }}
    >
      {children}
    </UserContext.Provider>
  )
}

export function useUser() {
  const context = useContext(UserContext)
  if (!context) {
    throw new Error('useUser must be used within UserProvider')
  }
  return context
}
