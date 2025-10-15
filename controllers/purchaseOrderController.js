// controllers/purchaseOrderController.js

const asyncHandler = require('express-async-handler');
const PurchaseOrder = require('../models/purchaseOrder');
const Supplier = require('../models/supplier');
const Item = require('../models/item');

// @desc    Create a new purchase order
// @route   POST /api/orders
// @access  Private/Admin
const createOrder = asyncHandler(async (req, res) => {
    const { supplierId, orderItems } = req.body; // orderItems = [{ itemId, orderQuantity, unitPrice }]

    // 1. Supplier existence check
    const supplier = await Supplier.findById(supplierId);
    if (!supplier) {
        res.status(404);
        throw new Error('Supplier not found');
    }

    let totalCost = 0;
    const itemsArray = [];

    // 2. Har item ko validate karna aur total cost calculate karna
    for (const orderItem of orderItems) {
        const item = await Item.findById(orderItem.itemId);
        
        if (!item) {
            res.status(404);
            throw new Error(`Item ID ${orderItem.itemId} not found`);
        }
        
        const subtotal = orderItem.orderQuantity * orderItem.unitPrice;
        totalCost += subtotal;

        itemsArray.push({
            item: orderItem.itemId,
            SKU: item.SKU,
            name: item.name,
            orderQuantity: orderItem.orderQuantity,
            unitPrice: orderItem.unitPrice,
            subtotal: subtotal,
        });
    }

    // 3. Purchase Order create karna
    const order = await PurchaseOrder.create({
        user: req.user._id, // Creator ID
        supplier: supplierId,
        items: itemsArray,
        totalCost: totalCost,
        status: 'Pending',
    });

    res.status(201).json(order);
});


// @desc    Update a purchase order (Only if status is Pending)
// @route   PUT /api/orders/:id
// @access  Private/Admin
const updateOrder = asyncHandler(async (req, res) => {
    const order = await PurchaseOrder.findById(req.params.id);

    if (!order) {
        res.status(404);
        throw new Error('Order not found');
    }

    // Sirf 'Pending' orders ko hi update kar sakte hain
    if (order.status !== 'Pending') {
        res.status(400);
        throw new Error(`Cannot update order with status: ${order.status}.`);
    }

    // Yahan order update logic (supplier, items, etc.) add karein. 
    // Complexity kam rakhne ke liye, hum sirf status change allow karte hain is project mein.
    // Aap yahan orderItems aur totalCost ko re-calculate kar sakte hain.

    // Agar update request mein sirf status 'Cancelled' aaya hai to
    if (req.body.status && req.body.status === 'Cancelled') {
        order.status = 'Cancelled';
        const updatedOrder = await order.save();
        return res.json(updatedOrder);
    }
    
    res.status(400).json({ message: "Only 'Cancelled' status update or full item update is allowed." });
});


// @desc    Approve a purchase order and update stock
// @route   PUT /api/orders/:id/approve
// @access  Private/Admin (Approval sirf Admin hi kar sakta hai)
const approveOrder = asyncHandler(async (req, res) => {
    const order = await PurchaseOrder.findById(req.params.id);

    if (!order) {
        res.status(404);
        throw new Error('Order not found');
    }

    // Order pehle se hi Approved ya Cancelled nahi hona chahiye
    if (order.status !== 'Pending') {
        res.status(400);
        throw new Error(`Order is already ${order.status}. Stock update skipped.`);
    }

    // Transaction ka use karna chahiye taaki agar koi ek update fail ho to sab rollback ho jaye.
    // Simple implementation:

    // 1. Stock levels update karna
    for (const orderItem of order.items) {
        const item = await Item.findById(orderItem.item);
        
        if (!item) {
             console.error(`Item ID ${orderItem.item} not found during stock update.`);
             // Production mein, yahan transaction rollback karna zaroori hai
             continue; // Ya error throw karein
        }
        
        // Stock increase karna
        item.quantity += orderItem.orderQuantity;
        await item.save();
    }

    // 2. Order status update karna
    order.status = 'Approved';
    order.approvedBy = req.user._id;
    order.approvalDate = Date.now();
    const approvedOrder = await order.save();

    res.json({
        message: 'Purchase Order approved successfully and stock levels updated.',
        order: approvedOrder,
    });
});


// @desc    Get all purchase orders
// @route   GET /api/orders
// @access  Private/Admin (Staff sirf apne orders dekh sakte hain - complexity avoid karne ke liye abhi Admin only)
const getOrders = asyncHandler(async (req, res) => {
    const { status, fromDate, toDate } = req.query;
    const query = {};

    // 1. Status Filter (e.g., Pending, Approved, Cancelled)
    if (status) {
        query.status = status;
    }

    // 2. Date Filter (createdAt field par)
    if (fromDate || toDate) {
        query.createdAt = {};
        if (fromDate) {
            // $gte: Greater Than or Equal To
            query.createdAt.$gte = new Date(fromDate);
        }
        if (toDate) {
            // $lte: Less Than or Equal To (end of the day ke liye +1 day use karein)
            // Lekin simplicity ke liye sirf date use karenge
            query.createdAt.$lte = new Date(toDate);
        }
    }

    const orders = await PurchaseOrder.find(query)
        .populate('supplier', 'name email')
        .populate('user', 'name')
        .sort({ createdAt: -1 });
    
    // Basic Report Summary
    const totalOrders = orders.length;
    const totalCost = orders.reduce((acc, order) => acc + order.totalCost, 0);

    res.json({
        data: orders,
        summary: {
            totalOrders: totalOrders,
            totalExpenditure: totalCost.toFixed(2),
            // Aur bhi metrics yahan add ki ja sakti hain
        }
    });
});


// @desc    Get single purchase order
// @route   GET /api/orders/:id
// @access  Private/User
const getOrderById = asyncHandler(async (req, res) => {
    const order = await PurchaseOrder.findById(req.params.id)
        .populate('supplier', 'name email')
        .populate('user', 'name');

    if (order) {
        res.json(order);
    } else {
        res.status(404);
        throw new Error('Order not found');
    }
});


module.exports = {
    createOrder,
    updateOrder,
    approveOrder,
    getOrders,
    getOrderById,
};