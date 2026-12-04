const express = require("express");

const pool = require("../config/database");
const { authenticate, isAdmin } = require("../middleware/auth.middleware");

const router = express.Router();

router.get("/", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM categories");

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
        const categoryId = Number(req.params.id);

        const [rows] = await pool.query(
            "SELECT * FROM categories WHERE id = ?",
            [categoryId]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: "Category not found"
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
        const { name, description } = req.body;

        if (!name || name.trim() === "") {
            return res.status(400).json({
                message: "Category name is required"
            });
        }

        const [result] = await pool.query(
            "INSERT INTO categories (name, description) VALUES (?, ?)",
            [name.trim(), description || ""]
        );

        res.status(201).json({
            message: "Category created successfully",
            categoryId: result.insertId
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
        const categoryId = Number(req.params.id);
        const { name, description } = req.body;

        const [existing] = await pool.query(
            "SELECT * FROM categories WHERE id = ?",
            [categoryId]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        const newName = name !== undefined ? name.trim() : existing[0].name;
        const newDescription =
            description !== undefined ? description : existing[0].description;

        if (!newName) {
            return res.status(400).json({
                message: "Category name cannot be empty"
            });
        }

        await pool.query(
            "UPDATE categories SET name = ?, description = ? WHERE id = ?",
            [newName, newDescription, categoryId]
        );

        res.status(200).json({
            message: "Category updated successfully"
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
        const categoryId = Number(req.params.id);

        const [existing] = await pool.query(
            "SELECT id FROM categories WHERE id = ?",
            [categoryId]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        const [products] = await pool.query(
            "SELECT id FROM products WHERE category_id = ?",
            [categoryId]
        );

        if (products.length > 0) {
            return res.status(409).json({
                message: "Cannot delete category because it still has products"
            });
        }

        await pool.query(
            "DELETE FROM categories WHERE id = ?",
            [categoryId]
        );

        res.status(200).json({
            message: "Category deleted successfully"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Database error"
        });
    }
});

module.exports = router;