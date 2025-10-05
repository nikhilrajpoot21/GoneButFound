const Post = require("../models/postModel");

exports.createPost = async (req, res) => {
  try {
    const { itemName, description, category, userId } = req.body;

    if (!itemName || !description || !category || !userId) {
      return res.status(400).render("createPost", { 
        error: "All fields are required including user authentication" 
      });
    }

    const imageUrl = req.file
      ? `/uploads/${req.file.filename}`
      : "/images/default-item.png";

    const post = new Post({
      itemName,
      description,
      imageUrl,
      category,
      userId 
    });

    await post.save();
    res.redirect("/dashboard");
  } catch (err) {
    console.error("Error creating post:", err);
    res.status(500).render("createPost", { 
      error: "Server error. Please try again." 
    });
  }
};

exports.getActivePosts = async (req, res) => {
  try {
    const activePosts = await Post.find({ status: "Active" })
      .populate('userId', 'name') 
      .sort({ createdAt: -1 });
    const user = req.query.user || "User";
    res.render("dashboard", { activePosts, user });
  } catch (err) {
    console.error("Error loading dashboard:", err);
    res.status(500).send("Error loading dashboard");
  }
};

exports.getUserPosts = async (req, res) => {
  try {
  
    const userId = req.session?.userId;
    
    if (!userId) {
      return res.redirect('/login');
    }

    const user = req.query.user || "User";
    const userPosts = await Post.find({ userId }).sort({ createdAt: -1 });
    res.render("account", { user, userPosts });
  } catch (err) {
    console.error("Error loading account:", err);
    res.status(500).send("Error loading account");
  }
};