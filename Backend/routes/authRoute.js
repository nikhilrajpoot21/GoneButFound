// routes/auth.js
const express = require("express");
const router = express.Router();
const {login,signup} = require("../controller/authentication")

// Signup
router.post("/signup",signup);

// Login
router.post("/login",login);

module.exports = router;
