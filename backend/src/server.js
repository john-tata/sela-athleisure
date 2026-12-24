require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const errorHandler = require('./middleware/errorHandler');
const paymentService = require('./modules/payments/payment.service');

const app = express();
const PORT = process.env.PORT || 3000;

// ==========================================
// CORS
// ==========================================

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:4173',
  'http://localhost:5174',
  'http://localhost:5175',

  // Production storefront
  'https://selaathleisure.com',
  'https://www.selaathleisure.com',

  // Existing Vercel storefront
  'https://sela-storefront-lac.vercel.app',

  // Production admin
  process.env.ADMIN_URL,

  // Any additional frontend URL configured in Render
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests without an Origin header
      // e.g. Postman/server-to-server requests
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(
        new Error(`CORS blocked origin: ${origin}`)
      );
    },

    credentials: true,

    methods: [
      'GET',
      'POST',
      'PUT',
      'PATCH',
      'DELETE',
      'OPTIONS',
    ],

    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'x-guest-token',
    ],
  })
);

// ==========================================
// GENERAL MIDDLEWARE
// ==========================================

app.use(helmet());
app.use(compression());
app.use(morgan('dev'));

// Paystack webhook needs raw body for signature verification
app.post(
  '/api/v1/payments/webhook',
  express.raw({ type: 'application/json' }),
  async (req, res, next) => {
    try {
      await paymentService.handleWebhook(
        req.body,
        req.headers['x-paystack-signature']
      );
      res.sendStatus(200);
    } catch (err) {
      next(err);
    }
  }
);

app.use(express.json());

// ==========================================
// ROUTES
// ==========================================

const productRoutes = require('./modules/products/product.routes');
const favoriteRoutes = require('./modules/favorites/favorite.routes');
const categoryRoutes = require('./modules/categories/category.routes');
const cartRoutes = require('./modules/cart/cart.routes');
const orderRoutes = require('./modules/orders/order.routes');
const shippingRoutes = require('./modules/shipping/shipping.routes');
const paymentRoutes = require('./modules/payments/payment.routes');
const contentRoutes = require('./modules/content/content.routes');
const uploadRoutes = require('./modules/uploads/upload.routes');
const authRoutes = require('./modules/auth/auth.routes');
const dashboardRoutes = require('./modules/dashboard/dashboard.routes');
const contactRoutes = require('./modules/contact/contact.routes');
// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    time: new Date().toISOString(),
  });
});

// Stop browsers reusing one site's cached response on another
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

// API Routes
app.use('/api/v1/favorites', favoriteRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/cart', cartRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/shipping', shippingRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/content', contentRoutes);
app.use('/api/v1/uploads', uploadRoutes);

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/contact', contactRoutes);
// ==========================================
// 404 HANDLER
// ==========================================

app.use((req, res, next) => {
  const error = new (require('./utils/AppError'))(
    `Route ${req.originalUrl} not found`,
    404,
    'NOT_FOUND'
  );

  next(error);
});

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.use(errorHandler);

// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, () => {
  console.log(`Sela Backend running on port ${PORT}`);
  console.log('Allowed CORS origins:', allowedOrigins);
});