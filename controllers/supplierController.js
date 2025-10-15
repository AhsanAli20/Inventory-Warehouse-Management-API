// controllers/supplierController.js

const asyncHandler = require('express-async-handler');
const Supplier = require('../models/supplier');

// @desc    Create a new supplier
// @route   POST /api/suppliers
// @access  Private/Admin
const createSupplier = asyncHandler(async (req, res) => {
    const { name, contact, email, phone, address } = req.body;

    const supplierExists = await Supplier.findOne({ email });

    if (supplierExists) {
        res.status(400);
        throw new Error('Supplier with this email already exists');
    }

    const supplier = await Supplier.create({ name, contact, email, phone, address });

    res.status(201).json(supplier);
});

// @desc    Get all suppliers
// @route   GET /api/suppliers
// @access  Private/User (Staff can view suppliers)
const getSuppliers = asyncHandler(async (req, res) => {
    // Basic filtering and sorting yahan add kiya ja sakta hai
    const suppliers = await Supplier.find({}).sort({ name: 1 });
    res.json(suppliers);
});

// @desc    Get single supplier by ID
// @route   GET /api/suppliers/:id
// @access  Private/User
const getSupplierById = asyncHandler(async (req, res) => {
    const supplier = await Supplier.findById(req.params.id);

    if (supplier) {
        res.json(supplier);
    } else {
        res.status(404);
        throw new Error('Supplier not found');
    }
});

// @desc    Update a supplier
// @route   PUT /api/suppliers/:id
// @access  Private/Admin
const updateSupplier = asyncHandler(async (req, res) => {
    const { name, contact, email, phone, address } = req.body;

    const supplier = await Supplier.findById(req.params.id);

    if (supplier) {
        // Name, contact, email ko update karna
        supplier.name = name || supplier.name;
        supplier.contact = contact || supplier.contact;

        // Email update karte waqt check karna ki woh kisi aur ke paas toh nahi hai
        if (email && email !== supplier.email) {
            const emailExists = await Supplier.findOne({ email });
            if (emailExists) {
                 res.status(400);
                 throw new Error('This email is already linked to another supplier.');
            }
            supplier.email = email;
        }

        supplier.phone = phone || supplier.phone;
        supplier.address = address || supplier.address;

        const updatedSupplier = await supplier.save();
        res.json(updatedSupplier);

    } else {
        res.status(404);
        throw new Error('Supplier not found');
    }
});

// @desc    Delete a supplier
// @route   DELETE /api/suppliers/:id
// @access  Private/Admin
const deleteSupplier = asyncHandler(async (req, res) => {
    const supplier = await Supplier.findById(req.params.id);

    if (supplier) {
        // NOTE: Agar is supplier se linked koi Item hai, toh pehle woh check karna chahiye.
        // For simplicity, abhi hum sirf delete kar rahe hain.
        await Supplier.deleteOne({ _id: req.params.id }); 
        res.json({ message: 'Supplier removed' });
    } else {
        res.status(404);
        throw new Error('Supplier not found');
    }
});

module.exports = {
    createSupplier,
    getSuppliers,
    getSupplierById,
    updateSupplier,
    deleteSupplier
};