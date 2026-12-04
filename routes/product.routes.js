const express = require("express");

const pool = require("../config/database");
const { authenticate, isAdmin } = require("../middleware/auth.middleware");

const router = express.Router();

router.get("/", async (req, res) => {
    try {
        const { search, category_id } = req.query;

        let sql = `
            SELECT products.*, categories.name AS category_name
            FROM products
            JOIN categories ON products.category_id = categories.id
        `;
        const conditions = [];
        const params = [];

        if (search) {
            conditions.push("products.name LIKE ?");
            params.push(`%${search}%`);
        }

        if (category_id) {
            conditions.push("products.category_id = ?");
            params.push(Number(category_id));
        }

        if (conditions.length > 0) {
            sql += " WHERE " + conditions.join(" AND ");
        }

        const [rows] = await pool.query(sql, params);

        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Database error"
        });
    }
});

router.get("/:id", async (req, res) => {
    try {
        const productId = Number(req.params.id);

        const [rows] = await pool.query(
            `SELECT products.*, categories.name AS category_name
             FROM products
             JOIN categories ON products.category_id = categories.id
             WHERE products.id = ?`,
            [productId]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json(rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Database error"
        });
    }
});

router.post("/", authenticate, isAdmin, async (req, res) => {
    try {
        const { name, description, price, stock, image, category_id } = req.body;

        if (!name || price === undefined || stock === undefined || !category_id) {
            return res.status(400).json({
                message: "Name, price, stock, and category_id are required"
            });
        }

        if (Number(price) < 0 || Number(stock) < 0) {
            return res.status(400).json({
                message: "Price and stock cannot be negative"
            });
        }

        const [categories] = await pool.query(
            "SELECT id FROM categories WHERE id = ?",
            [Number(category_id)]
        );

        if (categories.length === 0) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        const [result] = await pool.query(
            `INSERT INTO products (name, description, price, stock, image, category_id)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [name.trim(), description || "", Number(price), Number(stock), image || null, Number(category_id)]
        );

        res.status(201).json({
            message: "Product created successfully",
            productId: result.insertId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Database error"
        });
    }
});

router.put("/:id", authenticate, isAdmin, async (req, res) => {
    try {
        const productId = Number(req.params.id);
        const { name, description, price, stock, image, category_id } = req.body;

        const [existing] = await pool.query(
            "SELECT * FROM products WHERE id = ?",
            [productId]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        const oldProduct = existing[0];
        const newName = name !== undefined ? name.trim() : oldProduct.name;
        const newDescription = description !== undefined ? description : oldProduct.description;
        const newPrice = price !== undefined ? Number(price) : oldProduct.price;
        const newStock = stock !== undefined ? Number(stock) : oldProduct.stock;
        const newImage = image !== undefined ? image : oldProduct.image;
        const newCategoryId = category_id !== undefined ? Number(category_id) : oldProduct.category_id;

        if (!newName || newPrice < 0 || newStock < 0) {
            return res.status(400).json({
                message: "Invalid product name, price, or stock"
            });
        }

        if (category_id !== undefined) {
            const [categories] = await pool.query(
                "SELECT id FROM categories WHERE id = ?",
                [newCategoryId]
            );
            if (categories.length === 0) {
                return res.status(404).json({
                    message: "Category not found"
                });
            }
        }

        await pool.query(
            `UPDATE products
             SET name = ?, description = ?, price = ?, stock = ?, image = ?, category_id = ?
             WHERE id = ?`,
            [newName, newDescription, newPrice, newStock, newImage, newCategoryId, productId]
        );

        res.status(200).json({
            message: "Product updated successfully"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Database error"
        });
    }
});

router.delete("/:id", authenticate, isAdmin, async (req, res) => {
    try {
        const productId = Number(req.params.id);

        const [result] = await pool.query(
            "DELETE FROM products WHERE id = ?",
            [productId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product deleted successfully"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Database error"
        });
    }
});

module.exports = router;