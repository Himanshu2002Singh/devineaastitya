import { Router } from 'express';
import { cancel, confirm, mine, one, pay, place } from '../controllers/order.controller.js';
import { requireUser } from '../middleware/auth.middleware.js';
import { rateLimit } from '../middleware/rateLimit.middleware.js';

const router = Router();
router.use(requireUser);

router.get('/', mine);
router.post('/', rateLimit({ limit: 10, windowMs: 10 * 60_000 }), place);
router.get('/:id', one);
router.post('/:id/pay', pay);
router.post('/:id/pay/confirm', confirm);
router.post('/:id/cancel', cancel);

export default router;
