// routes/purchaseOrderRoutes.js

const express = require('express');
const router = express.Router();
const { 
    createOrder, 
    updateOrder, 
    approveOrder, 
    getOrders,
    getOrderById
} = require('../controllers/purchaseOrderController');
const protect = require('../middleware/authMiddleware');
const admin = require('../middleware/adminMiddleware'); // Admin middleware

router.route('/')
    // GET /api/orders - Admin hi sab orders dekhega
    .get(protect, admin, getOrders)
    // POST /api/orders - Admin order create karega
    .post(protect, admin, createOrder);

router.route('/:id')
    .get(protect, getOrderById)
    .put(protect, admin, updateOrder); // Cancel ya other updates

// Approval ka dedicated route
router.route('/:id/approve')
    // PUT /api/orders/:id/approve - Stock update ka trigger
    .put(protect, admin, approveOrder); 

module.exports = router;