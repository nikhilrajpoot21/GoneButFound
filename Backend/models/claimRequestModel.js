const mongoose = require("mongoose");

const claimRequestSchema = new mongoose.Schema({
  // Item and Post Information
  postId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Post",
    required: true
  },
  itemName: {
    type: String,
    required: true,
    trim: true
  },
  
  // Claimant Information (Person making the claim)
  claimantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  
  // Academic Details
  enrollmentNumber: {
    type: String,
    required: true,
    trim: true,
    uppercase: true
  },
  course: {
    type: String,
    required: true,
    enum: ["B.Tech", "M.Tech", "BCA", "MCA", "B.Sc", "M.Sc", "MBA", "Other"],
    trim: true
  },
  branch: {
    type: String,
    required: true,
    enum: ["CSE", "IT", "ECE", "EE", "ME", "CE", "Chemical", "Other"],
    trim: true
  },
  semester: {
    type: Number,
    required: true,
    min: 1,
    max: 8
  },
  section: {
    type: String,
    required: true,
    trim: true,
    uppercase: true
  },
  
  // Contact Information
  phoneNumber: {
    type: String,
    required: true,
    match: [/^[6-9]\d{9}$/, "Please enter a valid Indian phone number"]
  },
  alternatePhone: {
    type: String,
    match: [/^[6-9]\d{9}$/, "Please enter a valid Indian phone number"]
  },
  
  // Item Identification Details
  itemDescription: {
    type: String,
    required: true,
    maxlength: 1000
  },
  specificDetails: {
    type: String,
    required: true,
    maxlength: 500
  },
  locationDetails: {
    type: String,
    required: true,
    maxlength: 500
  },
  
  // ID Proof
  idCardImage: {
    type: String,
    required: true
  },
  
  // Additional Verification
  additionalProof: {
    type: String, // Optional additional document
  },
  
  // Status and Communication
  status: {
    type: String,
    enum: ["Pending", "Approved", "Rejected", "Under Review"],
    default: "Pending"
  },
  adminNotes: {
    type: String,
    maxlength: 500
  },
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

claimRequestSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model("ClaimRequest", claimRequestSchema);