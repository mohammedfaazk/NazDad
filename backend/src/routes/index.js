const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('../utils/swagger');

const authRoutes = require('./auth');
const userRoutes = require('./users');
const brandRoutes = require('./brands');
const modelRoutes = require('./models');
const sparePartRoutes = require('./spareParts');
const categoryRoutes = require('./categories');
const cartRoutes = require('./cart');
const orderRoutes = require('./orders');
const paymentRoutes = require('./payments');
const reviewRoutes = require('./reviews');
const wishlistRoutes = require('./wishlist');
const uploadRoutes = require('./upload');
const analyticsRoutes = require('./analytics');

const router = express.Router();

router.get('/', (req, res) => {
  res.json({
    message: 'eAutoSpares API v1.0',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      brands: '/api/brands',
      models: '/api/models',
      spareParts: '/api/spare-parts',
      categories: '/api/categories',
      cart: '/api/cart',
      orders: '/api/orders',
      payments: '/api/payments',
      reviews: '/api/reviews',
      wishlist: '/api/wishlist',
      upload: '/api/upload',
      analytics: '/api/analytics',
      docs: '/api/docs',
    },
  });
});

router.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'eAutoSpares API Documentation',
}));

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/brands', brandRoutes);
router.use('/models', modelRoutes);
router.use('/spare-parts', sparePartRoutes);
router.use('/categories', categoryRoutes);
router.use('/cart', cartRoutes);
router.use('/orders', orderRoutes);
router.use('/payments', paymentRoutes);
router.use('/reviews', reviewRoutes);
router.use('/wishlist', wishlistRoutes);
router.use('/upload', uploadRoutes);
router.use('/analytics', analyticsRoutes);

module.exports = router;