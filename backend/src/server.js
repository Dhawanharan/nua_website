const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const { getJwtSecret } = require('./config/jwt');

// Fail fast if JWT_SECRET is not configured
getJwtSecret();

const eventsRoutes = require('./routes/eventsRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const authRoutes = require('./routes/authRoutes');
const adminUsersRoutes = require('./routes/adminUsersRoutes');
const committeeRoutes = require('./routes/committeeRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const contactRoutes = require('./routes/contactRoutes');
const socialPostsRoutes = require('./routes/socialPostsRoutes');
const documentsRoutes = require('./routes/documentsRoutes');
const { processDueScheduledPosts } = require('./services/socialPublisher');

const app = express();
const PORT = process.env.PORT || 5000;

// Trust first proxy (Render/reverse proxy) for accurate rate-limit IPs
app.set('trust proxy', 1);

// Security & utility middleware
app.use(helmet());

// Strict CORS allowlist for Localhost, Production Vercel domain, and Preview deployments
const envOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);

const allowedOrigins = new Set([
  'http://localhost:3000',
  'https://nua-ug.vercel.app',
  ...envOrigins,
]);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow server-to-server or tools with no origin (curl, postman, health checks)
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/$/, '');
      if (allowedOrigins.has(cleanOrigin) || cleanOrigin.endsWith('.vercel.app')) {
        return callback(null, true);
      }
      const corsErr = new Error('Not allowed by CORS');
      corsErr.status = 403;
      return callback(corsErr);
    },
    credentials: true,
  })
);
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root & Health Check Endpoints
app.get('/', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'NUA Backend API',
    version: '2.0.0',
    message: 'NUA Backend API is running live and healthy.',
    endpoints: ['/api/events', '/api/committee', '/api/settings', '/api/auth/login'],
  });
});

app.get(['/health', '/api/health'], (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'NUA Backend API',
    version: '2.0.0',
    timestamp: new Date().toISOString(),
  });
});

// Mount API Routes (on both /api/path and /path to prevent 404 from missing prefix)
const routeList = [
  ['/auth', authRoutes],
  ['/admins', adminUsersRoutes],
  ['/events', eventsRoutes],
  ['/committee', committeeRoutes],
  ['/settings', settingsRoutes],
  ['/contact', contactRoutes],
  ['/social-posts', socialPostsRoutes],
  ['/documents', documentsRoutes],
  ['/upload', uploadRoutes],
];

routeList.forEach(([path, router]) => {
  app.use(`/api${path}`, router);
  app.use(path, router); // Fail-safe
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Global Error]', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

app.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(`🚀 NUA Backend Server running on port ${PORT}`);
  console.log(`📡 Health Check: http://localhost:${PORT}/api/health`);
  console.log(`===============================================`);

  // Check due scheduled social posts every 10 minutes while awake
  if (process.env.NODE_ENV !== 'test') {
    setInterval(() => {
      processDueScheduledPosts().catch((err) => {
        console.warn('[Social Scheduler Warning]', err.message);
      });
    }, 10 * 60 * 1000);
  }
});
