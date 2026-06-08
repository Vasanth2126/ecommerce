const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const Product = require("../models/Product");
const { protect, adminOnly } = require("../middleware/authMiddleware");

// ================= PLACE ORDER =================
router.post("/", protect, async (req, res) => {
    try {
        const { products, totalAmount, paymentMethod, shippingAddress } = req.body;

        if (!products || products.length === 0) {
            return res.status(400).json({ message: "Order must have at least one product" });
        }

        if (!shippingAddress) {
            return res.status(400).json({ message: "Shipping address is required" });
        }

        const order = new Order({
            userId: req.user.id,
            customerName: req.user.name || req.body.customerName,
            userEmail: req.user.email,
            products,
            totalAmount,
            paymentMethod,
            shippingAddress
        });

        await order.save();

        res.status(201).json({ message: "Order Placed Successfully", order });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ================= GET MY ORDERS =================
router.get("/my-orders", protect, async (req, res) => {
    try {
        const orders = await Order.find({userId: req.user.id}).sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ================= GET ORDER BY ID =================
router.get("/:id", protect, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) return res.status(404).json({ message: "Order not found" });

        // Only owner or admin can view
       if (order.userId.toString() !== req.user.id && req.user.role !== "admin"){
            return res.status(403).json({
                message: "Access denied"
            });
        }

        res.json(order);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ================= UPDATE ORDER STATUS (Admin only) =================
router.put("/:id/status", protect, adminOnly, async (req, res) => {
    try {
        const { status } = req.body;

        const validStatuses = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: "Invalid status" });
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!order) return res.status(404).json({ message: "Order not found" });

        res.json({ message: "Order status updated", order });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ================= CANCEL ORDER (User) =================
router.put("/:id/cancel", protect, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) return res.status(404).json({ message: "Order not found" });

        if (order.userId.toString() !== req.user.id){
        return res.status(403).json({
            message: "Access denied"
        });
}

        if (["shipped", "delivered"].includes(order.status)) {
            return res.status(400).json({ message: "Cannot cancel a shipped or delivered order" });
        }

        order.status = "cancelled";
        await order.save();

        res.json({ message: "Order cancelled successfully", order });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ================= GET ALL ORDERS (Admin only) =================
router.get("/", protect, adminOnly, async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;