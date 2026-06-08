const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({

    name: {
        type: String,
        required: [true, "Product name is required"],
        trim: true
    },

    price: {
        type: Number,
        required: [true, "Price is required"],
        min: [0, "Price cannot be negative"]
    },

    category: {
        type: String,
        required: [true, "Category is required"],
        trim: true
    },

    image: {
        type: String,
        default: ""
    },

    description: {
        type: String,
        trim: true,
        default: ""
    },

    stock: {
        type: Number,
        default: 0,
        min: [0, "Stock cannot be negative"]
    },

    rating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },

    numReviews: {
        type: Number,
        default: 0
    },

    isActive: {
        type: Boolean,
        default: true
    }

}, { timestamps: true });

// Index for faster search
productSchema.index({ name: "text", category: "text", description: "text" });

module.exports = mongoose.model("Product", productSchema);