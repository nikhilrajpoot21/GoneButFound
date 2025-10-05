const express = require("express");
const path = require("path");
const session = require("express-session");

const app = express();

// Models
const Post = require("./models/postModel");

// Session middleware (ADD THIS)
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key-here',
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: false, // Set to true in production with HTTPS
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// EJS setup
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Authentication middleware
const requireAuth = (req, res, next) => {
  if (req.session.userId) {
    next();
  } else {
    res.redirect('/login');
  }
};

// Routes
const authRoutes = require("./routes/authRoute");
const postRoutes = require("./routes/postRoute");
const { getUserPosts } = require("./controller/postController");
const claimRequestRoutes = require("./routes/claimRequestRoute");
app.use("/api/auth", authRoutes);
app.use("/api/post", postRoutes);
app.use("/api/claim", claimRequestRoutes);

// Static pages
app.get("/", (req, res) => res.render("landing_page"));
app.get("/about", (req, res) => res.render("learn_more"));
app.get("/login", (req, res) => res.render("login"));
app.get("/signup", (req, res) => res.render("signup"));

// Protected routes
app.get("/createpost", requireAuth, (req, res) => {
  res.render("createPost", { 
    userId: req.session.userId,
    error: null // Initialize error as null
  });
});
app.get("/account", requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId;
    const userName = req.session.userName || "User";
    
    // Fetch user's posts from database
    const userPosts = await Post.find({ userId }).sort({ createdAt: -1 });
    
    res.render("account", { 
      userId: userId,
      user: userName,
      userPosts: userPosts,
      error: null
    });
  } catch (err) {
    console.error("Error loading account:", err);
    res.render("account", { 
      userId: req.session.userId,
      user: req.session.userName || "User",
      userPosts: [],
      error: "Failed to load your posts. Please try again."
    });
  }
});

app.patch("/api/post/resolve/:id", requireAuth, async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.session.userId;
    
    const post = await Post.findOneAndUpdate(
      { _id: postId, userId: userId }, // Only allow users to update their own posts
      { status: 'Resolved' },
      { new: true }
    );
    
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found or unauthorized' });
    }
    
    res.json({ success: true, post });
  } catch (err) {
    console.error("Error resolving post:", err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.delete("/api/post/delete/:id", requireAuth, async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.session.userId;
    
    const post = await Post.findOneAndDelete({
      _id: postId, 
      userId: userId // Only allow users to delete their own posts
    });
    
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found or unauthorized' });
    }
    
    res.json({ success: true });
  } catch (err) {
    console.error("Error deleting post:", err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});


app.get("/term&condition", (req, res) => res.render("termsAndCondition"));
app.get("/history", requireAuth, (req, res) => res.render("history"));

// Dashboard – show active posts
app.get("/dashboard", async (req, res) => {
  try {
    const activePosts = await Post.find({ status: "Active" })
      .populate('userId', 'name')
      .sort({ createdAt: -1 });
    const user = req.query.user || req.session?.userName || "User";
    res.render("dashboard", { activePosts, user });
  } catch (err) {
    console.error("Error loading dashboard:", err);
    res.status(500).send("Server error");
  }
});

app.get("/claim/:postId", requireAuth, (req, res) => {
  res.redirect(`/api/claim/claim/${req.params.postId}`);
});

app.get("/claims", requireAuth, (req, res) => {
  res.redirect("/api/claim/claims");
});

// Logout route
app.post("/logout", (req, res) => {
  req.session.destroy();
  res.redirect("/");
});

// 404 fallback
app.use((req, res) => res.status(404).send("Page not found"));

module.exports = app;
