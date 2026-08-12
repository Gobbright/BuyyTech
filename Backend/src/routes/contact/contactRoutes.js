import { Router } from 'express'
import { sendContactMail } from '../../controllers/Contact/ContactController.js'

const router = Router()

router.post('/', sendContactMail)

export default router
