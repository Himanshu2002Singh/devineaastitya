// Every API endpoint, mounted under /api by app.js.
import { Router } from 'express';
import { razorpayWebhook } from '../controllers/payment.controller.js';
import { blogs, contact, page } from '../controllers/page.controller.js';
import { config } from '../controllers/store.controller.js';
import { rateLimit } from '../middleware/rateLimit.middleware.js';
import adminRoutes from './admin.routes.js';
import authRoutes from './auth.routes.js';
import { categoryRoutes, productRoutes } from './catalog.routes.js';
import orderRoutes from './order.routes.js';

const router = Router();

router.get('/health', (request, response) => response.json({ ok: true }));
router.get('/store/config', config);
router.use('/auth', authRoutes);
router.use('/categories', categoryRoutes);
router.use('/products', productRoutes);
router.use('/orders', orderRoutes);
router.get('/blogs', blogs);
router.get('/pages/:slug', page);
router.post('/contact', rateLimit({ limit: 5, windowMs: 10 * 60_000, key: request => request.ip }), contact);
router.post('/payments/razorpay/webhook', razorpayWebhook);
router.use('/admin', adminRoutes);

export default router;
