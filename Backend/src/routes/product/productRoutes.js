import { Router } from 'express'
import productController from '../../controllers/Product/ProductController.js'
import { uploadProductImages } from '../../middleware/uploadMiddleware.js'

const router = Router()

router.route('/')
  .get(productController.getAll)
  .post(uploadProductImages, productController.create)

router.route('/deleted')
  .get(productController.getDeleted)

router.route('/:id/permanent')
  .delete(productController.permanentRemove)

router.route('/:id')
  .get(productController.getById)
  .put(uploadProductImages, productController.update)
  .delete(productController.remove)

export default router
