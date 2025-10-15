// controllers/itemController.js

const asyncHandler = require('express-async-handler');
const Item = require('../models/item');
const Supplier = require('../models/supplier');

// @desc    Create a new item
// @route   POST /api/inventory
// @access  Private/Admin
const createItem = asyncHandler(async (req, res) => {
    const { name, SKU, quantity, supplierId, reorderLevel } = req.body;

    // 1. Supplier ki validity check karna
    const supplier = await Supplier.findById(supplierId);
    if (!supplier) {
        res.status(404);
        throw new Error('Invalid supplier ID');
    }

    // 2. SKU uniqueness check karna
    const itemExists = await Item.findOne({ SKU });
    if (itemExists) {
        res.status(400);
        throw new Error('Item with this SKU already exists');
    }

    // 3. Item create karna
    const item = await Item.create({
        user: req.user._id, // Auth middleware se aaya
        name,
        SKU,
        quantity,
        supplier: supplierId, // ObjectId store karna
        reorderLevel
    });

    res.status(201).json(item);
});

// @desc    Get all items (with supplier info)
// @route   GET /api/inventory
// @access  Private/User
const getItems = asyncHandler(async (req, res) => {
    const { keyword, supplier: supplierId, lowStock } = req.query;
    const query = {};

    // 1. Keyword Search (Item Name ya SKU mein search)
    if (keyword) {
        query.$or = [
            { name: { $regex: keyword, $options: 'i' } }, // Case-insensitive search
            { SKU: { $regex: keyword, $options: 'i' } },
        ];
    }

    // 2. Filter by Supplier ID
    if (supplierId) {
        // Mongoose automatically checks if the ID is valid before querying
        query.supplier = supplierId; 
    }

    // 3. Low Stock Filter (Reports)
    // Low stock ka matlab: quantity <= reorderLevel
    if (lowStock === 'true') {
        // $lte: Less Than or Equal To
        query.$expr = { $lte: ['$quantity', '$reorderLevel'] };
    }

    // Items ko database se fetch karna
    const items = await Item.find(query)
        .populate('supplier', 'name email') 
        .sort({ name: 1 });
        
    // Basic Report Summary
    const totalStockValue = items.reduce((acc, item) => acc + (item.quantity * 10), 0); // Assuming average cost of 10
    const lowStockCount = items.filter(item => item.quantity <= item.reorderLevel).length;


    res.json({
        data: items,
        summary: {
            totalItems: items.length,
            lowStockCount: lowStockCount,
            totalStockValueEstimate: totalStockValue.toFixed(2),
            // NOTE: Ismein aur reports bhi add ki ja sakti hain
        }
    });
});

// @desc    Get single item by ID
// @route   GET /api/inventory/:id
// @access  Private/User
const getItemById = asyncHandler(async (req, res) => {
    const item = await Item.findById(req.params.id)
        .populate('supplier', 'name email');

    if (item) {
        res.json(item);
    } else {
        res.status(404);
        throw new Error('Item not found');
    }
});

// @desc    Update an item (excluding quantity/SKU changes)
// @route   PUT /api/inventory/:id
// @access  Private/Admin
const updateItem = asyncHandler(async (req, res) => {
    const { name, quantity, supplierId, reorderLevel } = req.body; // SKU ko change nahi karte generally

    const item = await Item.findById(req.params.id);

    if (item) {
        // Supplier check, agar supplierId provide ki gayi ho
        if (supplierId && supplierId.toString() !== item.supplier.toString()) {
            const newSupplier = await Supplier.findById(supplierId);
            if (!newSupplier) {
                res.status(404);
                throw new Error('Invalid new supplier ID');
            }
            item.supplier = supplierId;
        }

        item.name = name || item.name;
        // NOTE: Quantity update logic Day 3 mein Purchase Order ke through hoga. Yahan sirf basic update.
        item.reorderLevel = reorderLevel || item.reorderLevel;

        const updatedItem = await item.save();
        res.json(updatedItem);

    } else {
        res.status(404);
        throw new Error('Item not found');
    }
});

// @desc    Delete an item
// @route   DELETE /api/inventory/:id
// @access  Private/Admin
const deleteItem = asyncHandler(async (req, res) => {
    const item = await Item.findById(req.params.id);

    if (item) {
        await Item.deleteOne({ _id: req.params.id });
        res.json({ message: 'Item removed from inventory' });
    } else {
        res.status(404);
        throw new Error('Item not found');
    }
});

module.exports = {
    createItem,
    getItems,
    getItemById,
    updateItem,
    deleteItem
};