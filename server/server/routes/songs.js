const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../db");

const router = express.Router();

// Signup route
router.post("/signup", async (req, res) => {
  try {
    const { name, email, user_id, password } = req.body;

    if (!name || !email || !user_id || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users (name, email, user_id, password_hash)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, user_id`,
      [name, email, user_id, passwordHash]
    );

    const user = result.rows[0];

    const token = jwt.sign(
      { id: user.id, user_id: user.user_id },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.status(201).json({ user, token });
  } catch (error) {
    res.status(500).json({ message: "Signup failed", error: error.message });
  }
});

// Signin route
router.post("/signin", async (req, res) => {
  try {
    const { user_id, password } = req.body;

    const result = await pool.query(
      "SELECT * FROM users WHERE user_id = $1",
      [user_id]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ message: "Invalid login" });
    }

    const user = result.rows[0];
    const passwordMatch = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatch) {
      return res.status(401).json({ message: "Invalid login" });
    }

    const token = jwt.sign(
      { id: user.id, user_id: user.user_id },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        user_id: user.user_id,
      },
      token,
    });
  } catch (error) {
    res.status(500).json({ message: "Signin failed", error: error.message });
  }
});

module.exports = router;