// routes/postRoute.js
const express = require("express");
const router = express.Router();
const multer = require("multer");
const {createPost,getActivePosts,getUserPosts} = require("../controller/postController");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "public/uploads");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });

router.post("/createPost", upload.single("imageUrl"),createPost);
router.get("/dashboard",getActivePosts );
router.get("/account", getUserPosts);

module.exports = router;
