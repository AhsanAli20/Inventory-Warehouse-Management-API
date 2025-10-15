// models/item.js

const mongoose = require('mongoose');

const itemSchema = mongoose.Schema({
    user: {
        // Jis user ne item create kiya (tracking ke liye)
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    name: {
        type: String,
        required: [true, 'Item name is required'],
        trim: true,
    },
    SKU: {
        // Stock Keeping Unit - Unique identifier for the item
        type: String,
        required: [true, 'SKU is required'],
        unique: true,
        trim: true,
    },
    quantity: {
        type: Number,
        required: [true, 'Quantity is required'],
        default: 0
    },
    supplier: {
        // Foreign Key: Supplier model ka reference
        type: mongoose.Schema.Types.ObjectId,
        required: [true, 'Supplier is required'],
        ref: 'Supplier'
    },
    reorderLevel: {
        // Jab stock is level se neeche jaye to naya order place karna hai
        type: Number,
        required: [true, 'Reorder level is required'],
        default: 10
    }
}, {
    timestamps: true
});

const Item = mongoose.model('Item', itemSchema);

module.exports = Item;