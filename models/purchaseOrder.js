// models/purchaseOrder.js

const mongoose = require('mongoose');

// Item details for the order (embedded schema)
const purchaseItemSchema = mongoose.Schema({
    item: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Item',
    },
    SKU: {
        type: String,
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    orderQuantity: {
        type: Number,
        required: true,
        min: 1, // Quantity kam se kam 1 honi chahiye
    },
    unitPrice: {
        type: Number,
        required: true,
        min: 0,
    },
    subtotal: {
        type: Number,
        required: true,
    },
});

const purchaseOrderSchema = mongoose.Schema({
    user: {
        // Jis Admin/Staff user ne order create kiya
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
    },
    supplier: {
        // Kis supplier se order place kiya gaya
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Supplier',
    },
    items: [purchaseItemSchema], // Array of ordered items
    totalCost: {
        type: Number,
        required: true,
        default: 0.0,
    },
    // Order Status: Pending, Approved (or Received), Cancelled
    status: {
        type: String,
        enum: ['Pending', 'Approved', 'Cancelled'],
        default: 'Pending',
    },
    approvedBy: {
        // Jis Admin ne order approve kiya
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: false,
    },
    approvalDate: {
        type: Date,
    },
}, {
    timestamps: true,
});

const PurchaseOrder = mongoose.model('PurchaseOrder', purchaseOrderSchema);

module.exports = PurchaseOrder;