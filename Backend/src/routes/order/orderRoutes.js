import { Router } from 'express'
import * as Order from '../../controllers/Order/OrderController.js'

import { protect, adminOnly } from '../../middleware/authMiddleware.js'

const router = Router()

router.route('/')
  .get(protect, adminOnly, Order.getAll)
  .post(Order.create)                        // website checkout (no auth)

router.route('/by-email/:email')
  .get(Order.getByEmail)                       // public: user looks up own orders

router.route('/:id/status')
  .put(protect, adminOnly, Order.updateStatus)

router.route('/:id')
  .get(protect, adminOnly, Order.getById)
  .delete(protect, adminOnly, Order.remove)

export default router
