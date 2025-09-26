// routes/auth.js
const express = require("express");
const router = express.Router();
const User = require("../models/user");
const jwt = require("jsonwebtoken");

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// Register
// Signup
router.post("/signup", async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const exists = await User.findOne({ email });
    if (exists) return res.render("signup", { error: "Email already exists" });

    const user = await User.create({ name, email, password });
    res.redirect(`/dashboard?user=${user.name}`);
  } catch (err) {
    res.render("signup", { error: "Server error" });
  }
});

// Login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.render("login", { error: "Invalid email or password" });

    const isMatch = await user.matchPassword(password);
    if (!isMatch) return res.render("login", { error: "Invalid email or password" });

    res.redirect(`/dashboard?user=${user.name}`); 
  } catch (err) {
    res.render("login", { error: "Server error. Try again." });
  }
});

module.exports = router;
