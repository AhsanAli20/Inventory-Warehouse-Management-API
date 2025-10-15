// routes/itemRoutes.js

const express = require('express');
const router = express.Router();
const { 
    createItem, 
    getItems, 
    getItemById, 
    updateItem, 
    deleteItem 
} = require('../controllers/itemController');
const protect = require('../middleware/authMiddleware');
const admin = require('../middleware/adminMiddleware'); // Assume this middleware exists

router.route('/')
    // GET /api/inventory - Staff/Admin dono dekh sakte hain
    .get(protect, getItems)
    // POST /api/inventory - Sirf Admin naya item add kar sakta hai
    .post(protect, admin, createItem);

router.route('/:id')
    // GET /api/inventory/:id - Staff/Admin dono dekh sakte hain
    .get(protect, getItemById)
    // PUT /api/inventory/:id - Sirf Admin update kar sakta hai
    .put(protect, admin, updateItem)
    // DELETE /api/inventory/:id - Sirf Admin delete kar sakta hai
    .delete(protect, admin, deleteItem);

module.exports = router;