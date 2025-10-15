// models/supplier.js

const mongoose = require('mongoose');

const supplierSchema = mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Supplier name is required'],
        trim: true,
        unique: true // Supplier ka naam unique hona chahiye
    },
    contact: {
        type: String,
        required: [true, 'Contact person or number is required']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        match: [/.+\@.+\..+/, 'Please fill a valid email address'] // Basic email validation
    },
    phone: {
        type: String,
        required: false // Optional field
    },
    address: {
        type: String,
        required: false
    }
}, {
    timestamps: true
});

const Supplier = mongoose.model('Supplier', supplierSchema);

module.exports = Supplier;