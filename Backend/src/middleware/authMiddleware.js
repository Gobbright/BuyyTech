import jwt from 'jsonwebtoken'
import User from '../models/User/User.js'

export function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') {
    res.status(403)
    return next(new Error('Admin access required'))
  }
  next()
}

export async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401)
      throw new Error('Not authorised — no token')
    }

    const token = authHeader.split(' ')[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = await User.findById(decoded.id).select('-password')

    if (!req.user) {
      res.status(401)
      throw new Error('Not authorised — user not found')
    }

    next()
  } catch (error) {
    next(error)
  }
}
