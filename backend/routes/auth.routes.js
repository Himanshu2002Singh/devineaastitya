import { Router } from 'express';
import { login, logout, me, register } from '../controllers/auth.controller.js';
import { loadUser } from '../middleware/auth.middleware.js';
import { rateLimit } from '../middleware/rateLimit.middleware.js';

const router = Router();
// Counted per email address (behind a proxy many customers share an IP).
const perEmail = rateLimit({ limit: 10, windowMs: 15 * 60_000, key: request => String(request.body?.email ?? '').toLowerCase() });

router.post('/register', perEmail, register);
router.post('/login', perEmail, login);
router.post('/logout', logout);
router.get('/me', loadUser, me);

export default router;
