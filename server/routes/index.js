const express = require('express');
const router = express.Router();

// Import route modules
const customersRoutes = require('./customers');
const salesOrdersRoutes = require('./salesOrders');
const uadsRoutes = require('./uads');
const cyclesRoutes = require('./cycles');
const invoicesRoutes = require('./invoices');
const churnRoutes = require('./churn');

// Mount routes
router.use('/customers', customersRoutes);
router.use('/sales-orders', salesOrdersRoutes);
router.use('/uads', uadsRoutes);
router.use('/cycles', cyclesRoutes);
router.use('/invoices', invoicesRoutes);
router.use('/churn', churnRoutes);

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    service: 'Infinite Uptime Billing API v4.0'
  });
});

module.exports = router;


