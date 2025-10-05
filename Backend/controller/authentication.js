const User = require("../models/userModel");

exports.signup = async (req, res) => {
  const { name, email, password } = req.body;
  
  if (!name || !email || !password) {
    return res.render("signup", { error: "All fields are required" });
  }

  try {
    const exists = await User.findOne({ email });
    if (exists) return res.render("signup", { error: "Email already exists" });

    const user = await User.create({ name, email, password });

    req.session.userId = user._id;
    req.session.userName = user.name;
    
    res.redirect(`/dashboard?user=${user.name}`);
  } catch (err) {
    console.error("Signup error:", err);
    res.render("signup", { error: "Server error" });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.render("login", { error: "Email and password are required" });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) return res.render("login", { error: "Invalid email or password" });

    const isMatch = await user.matchPassword(password);
    if (!isMatch) return res.render("login", { error: "Invalid email or password" });

    req.session.userId = user._id;
    req.session.userName = user.name;

    res.redirect(`/dashboard?user=${user.name}`);
  } catch (err) {
    console.error("Login error:", err);
    res.render("login", { error: "Server error. Try again." });
  }
};