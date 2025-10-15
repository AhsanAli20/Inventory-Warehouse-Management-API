// routes/supplierRoutes.js

const express = require('express');
const router = express.Router();
const { 
    createSupplier, 
    getSuppliers, 
    getSupplierById, 
    updateSupplier, 
    deleteSupplier 
} = require('../controllers/supplierController');
const protect = require('../middleware/authMiddleware');
const admin = require('../middleware/adminMiddleware'); 
const validationMiddleware = require('../middleware/validationMiddleware'); // Import the validation middleware
const { supplierSchema } = require('../validation/schemas'); // Import the supplier schema

router.route('/')
    // GET /api/suppliers - Staff/Admin dono dekh sakte hain
    .get(protect, getSuppliers)
    // POST /api/suppliers - Validation middleware added
    // Sirf Admin naya supplier add kar sakta hai
    .post(
        protect, 
        admin, 
        validationMiddleware(supplierSchema), // ✅ Joi Validation added here
        createSupplier
    );

router.route('/:id')
    // GET /api/suppliers/:id - Staff/Admin dono dekh sakte hain
    .get(protect, getSupplierById)
    // PUT /api/suppliers/:id - Validation middleware added
    // Sirf Admin update kar sakta hai
    .put(
        protect, 
        admin, 
        validationMiddleware(supplierSchema), // ✅ Joi Validation added here
        updateSupplier
    )
    // DELETE /api/suppliers/:id - Sirf Admin delete kar sakta hai
    .delete(protect, admin, deleteSupplier);

module.exports = router;