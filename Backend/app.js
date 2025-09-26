const express = require("express");
const path = require("path");
const app = express();

// Middleware to parse JSON and URL-encoded form data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use(express.static(path.join(__dirname, "public")));

// EJS setup
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Auth routes
const authRoutes = require("./routes/auth");
app.use("/api/auth", authRoutes);

// Page routes
app.get("/", (req, res) => res.render("landing_page"));
app.get("/about", (req, res) => res.render("learn_more"));
app.get("/login", (req, res) => res.render("login"));
app.get("/signup", (req, res) => res.render("signup"));
app.get("/dashboard", (req, res) => {
  const user = req.query.user || "User";
  res.render("dashboard", { user });
});

// 404 fallback
app.use((req, res) => res.status(404).send("Page not found"));

module.exports = app;
