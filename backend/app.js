import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { errorHandler, notFound } from './middleware/error.middleware.js';
import { jsonOnly } from './middleware/jsonOnly.middleware.js';
import routes from './routes/index.js';
import { UPLOAD_DIR, UPLOAD_URL } from './utils/uploads.js';

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
// The exact body bytes are kept for the Razorpay webhook signature (services/payment.service.js).
app.use(express.json({ limit: '1mb', verify: (request, response, body) => { request.rawBody = body; } }));

app.use(UPLOAD_URL, express.static(UPLOAD_DIR, { index: false, maxAge: '30d', setHeaders: response => response.set('X-Content-Type-Options', 'nosniff') }));
app.use('/api', jsonOnly, routes, notFound);

// In production the built storefront (frontend/dist) is served from here too; every other path is the React app.
const FRONTEND_DIST = fileURLToPath(new URL('../frontend/dist', import.meta.url));
if (existsSync(FRONTEND_DIST)) {
  app.use(express.static(FRONTEND_DIST, { index: false, maxAge: '1h' }));
  app.get('/{*path}', (request, response) => response.sendFile(path.join(FRONTEND_DIST, 'index.html')));
}

app.use(errorHandler);

export default app;
