const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const { protect, adminOnly } = require("../middleware/authMiddleware");

// ================= GET ALL PRODUCTS (with search & filter) =================
router.get("/", async (req, res) => {
    try {
        const { search, category, minPrice, maxPrice, sort } = req.query;

        let filter = { isActive: true };

        // Search by name/description
        if (search) {
            filter.$text = { $search: search };
        }

        // Filter by category
        if (category) {
            filter.category = { $regex: category, $options: "i" };
        }

        // Filter by price range
        if (minPrice || maxPrice) {
            filter.price = {};
            if (minPrice) filter.price.$gte = Number(minPrice);
            if (maxPrice) filter.price.$lte = Number(maxPrice);
        }

        // Sort options
        let sortOption = {};
        if (sort === "price_asc") sortOption = { price: 1 };
        else if (sort === "price_desc") sortOption = { price: -1 };
        else if (sort === "newest") sortOption = { createdAt: -1 };
        else if (sort === "rating") sortOption = { rating: -1 };

        const products = await Product.find(filter).sort(sortOption);
        res.json(products);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ================= GET SINGLE PRODUCT =================
router.get("/:id", async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: "Product not found" });
        res.json(product);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ================= ADD PRODUCT (Admin only) =================
router.post("/", protect, adminOnly, async (req, res) => {
    try {
        const { name, price, category, image, description, stock } = req.body;

        if (!name || !price || !category) {
            return res.status(400).json({ message: "Name, price, and category are required" });
        }

        const product = new Product({ name, price, category, image, description, stock });
        await product.save();

        res.status(201).json({ message: "Product added successfully", product });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ================= UPDATE PRODUCT (Admin only) =================
router.put("/:id", protect, adminOnly, async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!product) return res.status(404).json({ message: "Product not found" });

        res.json({ message: "Product updated", product });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ================= DELETE PRODUCT (Admin only) =================
router.delete("/:id", protect, adminOnly, async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            { isActive: false }, // Soft delete
            { new: true }
        );

        if (!product) return res.status(404).json({ message: "Product not found" });

        res.json({ message: "Product deleted successfully" });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;