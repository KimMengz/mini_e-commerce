const express = require("express");
const bcrypt = require("bcrypt");

const pool = require("../config/database");
const { authenticate, isAdmin } = require("../middleware/auth.middleware");

const router = express.Router();

router.get("/profile", authenticate, async (req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT id, name, email, role, created_at FROM users WHERE id = ?",
            [req.user.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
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

router.get("/", authenticate, isAdmin, async (req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT id, name, email, role, created_at FROM users"
        );

        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Database error"
        });
    }
});

router.get("/:id", authenticate, async (req, res) => {
    try {
        const userId = Number(req.params.id);

        if (req.user.role !== "admin" && req.user.id !== userId) {
            return res.status(403).json({
                message: "Forbidden"
            });
        }

        const [rows] = await pool.query(
            "SELECT id, name, email, role, created_at FROM users WHERE id = ?",
            [userId]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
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

router.put("/:id", authenticate, async (req, res) => {
    try {
        const userId = Number(req.params.id);

        if (req.user.role !== "admin" && req.user.id !== userId) {
            return res.status(403).json({
                message: "Forbidden"
            });
        }

        const [rows] = await pool.query(
            "SELECT * FROM users WHERE id = ?",
            [userId]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const existingUser = rows[0];
        const { name, email, password, role } = req.body;

        const newName = name || existingUser.name;
        const newEmail = email || existingUser.email;
        const newRole = req.user.role === "admin" && role ? role : existingUser.role;

        if (email && email !== existingUser.email) {
            const [duplicates] = await pool.query(
                "SELECT id FROM users WHERE email = ? AND id != ?",
                [email, userId]
            );
            if (duplicates.length > 0) {
                return res.status(409).json({
                    message: "Email already registered"
                });
            }
        }

        let newPassword = existingUser.password;
        if (password) {
            newPassword = await bcrypt.hash(password, 10);
        }

        await pool.query(
            "UPDATE users SET name = ?, email = ?, password = ?, role = ? WHERE id = ?",
            [newName, newEmail, newPassword, newRole, userId]
        );

        res.status(200).json({
            message: "User updated successfully"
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
        const userId = Number(req.params.id);

        const [result] = await pool.query(
            "DELETE FROM users WHERE id = ?",
            [userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "User deleted successfully"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Database error"
        });
    }
});

module.exports = router;