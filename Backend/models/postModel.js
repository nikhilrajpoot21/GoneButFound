const mongoose = require("mongoose");

const postSchema = new mongoose.Schema({
  itemName: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    maxlength: 1000
  },
  imageUrl: {
    type: String,
    required :true,
  },
  category: {
    type: String,
    enum: ["Lost", "Found"],
    required: true
  },
  status: {
    type: String,
    enum: ["Active", "Resolved"],
    default: "Active"
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
});

module.exports = mongoose.model("Post", postSchema);
