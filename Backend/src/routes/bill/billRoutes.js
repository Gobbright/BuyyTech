import { Router } from 'express'
import * as Bill from '../../controllers/Bill/BillController.js'

const router = Router()

router.route('/').get(Bill.getAll).post(Bill.create)
router.route('/:id/send').post(Bill.sendBillEmail)
router.route('/:id').get(Bill.getById).put(Bill.update).delete(Bill.remove)

export default router
