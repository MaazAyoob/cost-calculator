import path from 'path';
import fs from 'fs';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { ENV } from './config/env';
import apiRoutes from './routes';
import { getDynamicSitemap } from './controllers/blog.controller';
import { errorHandler } from './middlewares/error.middleware';

const app = express();

const configuredOrigins = (ENV.CORS_ORIGIN || '*')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (curl, mobile apps, server-to-server)
      if (!origin) return callback(null, true);

      // In non-production, allow wildcard if configured
      if (ENV.NODE_ENV !== 'production' && configuredOrigins.includes('*')) {
        return callback(null, true);
      }

      // Explicitly allow Hutty production domains, Vercel frontend, Render frontend, and configured origins
      const isAllowedDomain =
        origin === 'https://hutty.in' ||
        origin === 'https://www.hutty.in' ||
        origin === 'https://cost-calculator-ten-kappa.vercel.app' ||
        origin.endsWith('.vercel.app') ||
        origin === 'https://hutty-frontend.onrender.com' ||
        origin.endsWith('.onrender.com') ||
        configuredOrigins.includes(origin);

      if (isAllowedDomain) {
        return callback(null, true);
      }

      // Local development origins
      if (
        ENV.NODE_ENV !== 'production' &&
        (origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:'))
      ) {
        return callback(null, true);
      }

      return callback(new Error(`CORS origin not allowed: ${origin}`), false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Razorpay-Signature',
      'X-Idempotency-Key',
      'x-webhook-signature',
      'x-webhook-timestamp',
      'x-client-id',
      'x-api-version',
      'x-cashfree-signature',
    ],
  })
);
// Allow 8mb base64 payloads specifically for admin blog featured-image upload validation (5MB binary cap)
app.use('/api/v1/admin/blogs/upload-image', express.json({ limit: '8mb' }));

app.use(
  express.json({
    limit: '2mb',
    verify: (req: any, _res, buf) => {
      req.rawBody = buf.toString();
    },
  })
);
app.use(
  express.urlencoded({
    extended: true,
    limit: '2mb',
    verify: (req: any, _res, buf) => {
      if (!req.rawBody) {
        req.rawBody = buf.toString('utf8');
      }
    },
  })
);
app.use(morgan('dev'));

// Serve uploaded images statically
const uploadsDir = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.resolve(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  try {
    fs.mkdirSync(uploadsDir, { recursive: true });
  } catch {}
}
app.use('/uploads', express.static(uploadsDir));

// Dynamic SEO XML Sitemap (published articles + core routes)
app.get('/sitemap.xml', getDynamicSitemap);

// Mount API routes under /api/v1
app.use('/api/v1', apiRoutes);

// Serve frontend static build in production if present
const clientDistPath = path.resolve(__dirname, '../../dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

// Global Error Handler
app.use(errorHandler);

async function startServer() {
  if (process.env.INIT_DB_ON_STARTUP === 'true') {
    console.log('[Server Startup] INIT_DB_ON_STARTUP=true detected. Executing one-time database initialization...');
    try {
      const { runInitAndVerifyPipeline } = await import('./services/initDb.service');
      const { pricingService } = await import('./services/pricing.service');
      const result = await runInitAndVerifyPipeline();
      console.log('[Server Startup] Database initialization finished with status:', result.success ? 'SUCCESS' : 'FAILED');
      await pricingService.reconnectDatabase();
    } catch (err: any) {
      console.error('[Server Startup] Database initialization error:', err.message);
    }
  }

  if (process.env.NODE_ENV !== 'test') {
    app.listen(ENV.PORT, () => {
      console.log(`[Cost Calculator API Engine] Running at http://localhost:${ENV.PORT}/api/v1/health`);
    });
  }
}

startServer();

export default app;
