const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    customerName: {
        type: String,
        required: [true, "Customer name is required"],
        trim: true
    },

    userEmail: {
        type: String,
        required: [true, "User email is required"],
        lowercase: true,
        trim: true
    },

    products: {
        type: [
            {
                productId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Product"
                },
                name: String,
                price: Number,
                quantity: {
                    type: Number,
                    default: 1
                },
                image: String
            }
        ],
        validate: [
            arr => arr.length > 0,
            "Order must have at least one product"
        ]
    },

    totalAmount: {
        type: Number,
        required: true
    },

    status: {
        type: String,
        enum: [
            "pending",
            "confirmed",
            "shipped",
            "delivered",
            "cancelled"
        ],
        default: "pending"
    },

    paymentMethod: {
        type: String,
        enum: ["cod", "online", "wallet"],
        default: "cod"
    },

    shippingAddress: {
        street: String,
        city: String,
        state: String,
        pincode: String
    }

}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);