// validation/schemas.js

const Joi = require('joi');

// Joi Schema for creating/updating a Supplier
const supplierSchema = Joi.object({
    name: Joi.string().trim().min(3).max(100).required(),
    contact: Joi.string().trim().min(3).max(100).required(),
    email: Joi.string().email().required(),
    phone: Joi.string().trim().allow(null, ''), // Optional
    address: Joi.string().trim().allow(null, ''), // Optional
});

// Joi Schema for creating/updating an Item
const itemSchema = Joi.object({
    name: Joi.string().trim().min(3).max(100).required(),
    SKU: Joi.string().trim().alphanum().min(3).max(30).required(),
    quantity: Joi.number().integer().min(0).required(), // Basic check
    supplierId: Joi.string().hex().length(24).required(), // Must be a valid MongoDB ObjectId format
    reorderLevel: Joi.number().integer().min(1).required(),
});

// Joi Schema for creating a Purchase Order
const orderSchema = Joi.object({
    supplierId: Joi.string().hex().length(24).required(),
    orderItems: Joi.array().items(Joi.object({
        itemId: Joi.string().hex().length(24).required(),
        orderQuantity: Joi.number().integer().min(1).required(),
        unitPrice: Joi.number().min(0.01).required(),
    })).min(1).required(),
});


module.exports = {
    supplierSchema,
    itemSchema,
    orderSchema,
};