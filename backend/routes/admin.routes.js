// /api/admin/* — the admin panel. Every route needs a staff account.
import { Router } from 'express';
import multer from 'multer';
import * as categories from '../controllers/admin/category.controller.js';
import * as content from '../controllers/admin/content.controller.js';
import { dashboard } from '../controllers/admin/dashboard.controller.js';
import * as orders from '../controllers/admin/order.controller.js';
import * as products from '../controllers/admin/product.controller.js';
import * as users from '../controllers/admin/user.controller.js';
import { requireAdmin } from '../middleware/auth.middleware.js';
import { MAX_PHOTO_BYTES, MAX_PHOTOS_PER_UPLOAD } from '../utils/uploads.js';

const router = Router();
const photos = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_PHOTO_BYTES, files: MAX_PHOTOS_PER_UPLOAD } });
const spreadsheet = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } });

router.use(requireAdmin);

router.get('/dashboard', dashboard);

router.get('/products', products.list);
router.post('/products', products.create);
router.post('/products/import', spreadsheet.single('file'), products.importExcel);
router.get('/products/:id', products.one);
router.put('/products/:id', products.update);
router.delete('/products/:id', products.remove);

router.get('/categories', categories.list);
router.post('/categories', categories.create);
router.put('/categories/:id', categories.update);
router.delete('/categories/:id', categories.remove);

router.get('/orders', orders.list);
router.get('/orders/:id', orders.one);
router.patch('/orders/:id/status', orders.setStatus);
router.post('/orders/:id/collect', orders.collectBalance);

router.get('/users', users.list);
router.patch('/users/:id/admin', users.setAdmin);

router.get('/pages', content.pages);
router.post('/pages', content.createPage);
router.get('/pages/:id', content.page);
router.put('/pages/:id', content.updatePage);
router.delete('/pages/:id', content.removePage);

router.get('/messages', content.messages);
router.post('/messages/:id/read', content.readMessage);
router.delete('/messages/:id', content.removeMessage);

router.post('/uploads', photos.array('photos', MAX_PHOTOS_PER_UPLOAD), content.upload);

export default router;
