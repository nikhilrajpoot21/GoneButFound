const ClaimRequest = require("../models/claimRequestModel");
const Post = require("../models/postModel");
const User = require("../models/userModel");

// Show claim request form
exports.showClaimForm = async (req, res) => {
  try {
    const postId = req.params.postId;
    const post = await Post.findById(postId).populate('userId', 'name');
    
    if (!post) {
      return res.status(404).render("error", { message: "Post not found" });
    }
    
    if (post.status !== "Active") {
      return res.render("error", { message: "This item is no longer available for claiming" });
    }
    
    res.render("claimRequestForm", { 
      post: post,
      userId: req.session.userId,
      user: req.session.userName || "User",
      error: null 
    });
  } catch (err) {
    console.error("Error showing claim form:", err);
    res.status(500).render("error", { message: "Server error" });
  }
};

// Submit claim request
exports.submitClaimRequest = async (req, res) => {
  try {
    const {
      postId,
      itemName,
      enrollmentNumber,
      course,
      branch,
      semester,
      section,
      phoneNumber,
      alternatePhone,
      itemDescription,
      specificDetails,
      locationDetails
    } = req.body;

    // Validate required files
    if (!req.files || !req.files.idCardImage) {
      return res.render("claimRequestForm", { 
        error: "ID card image is required",
        post: await Post.findById(postId),
        userId: req.session.userId,
        user: req.session.userName || "User"
      });
    }

    const idCardImage = `/uploads/id_cards/${req.files.idCardImage[0].filename}`;
    const additionalProof = req.files.additionalProof ? 
      `/uploads/additional_proof/${req.files.additionalProof[0].filename}` : null;

    // Check if post exists and is active
    const post = await Post.findById(postId);
    if (!post || post.status !== "Active") {
      return res.render("claimRequestForm", { 
        error: "This item is no longer available for claiming",
        post: post,
        userId: req.session.userId,
        user: req.session.userName || "User"
      });
    }

    // Check if user already has a pending claim for this post
    const existingClaim = await ClaimRequest.findOne({
      postId: postId,
      claimantId: req.session.userId,
      status: { $in: ["Pending", "Under Review"] }
    });

    if (existingClaim) {
      return res.render("claimRequestForm", { 
        error: "You already have a pending claim request for this item",
        post: post,
        userId: req.session.userId,
        user: req.session.userName || "User"
      });
    }

    // Create new claim request
    const claimRequest = new ClaimRequest({
      postId,
      itemName,
      claimantId: req.session.userId,
      enrollmentNumber,
      course,
      branch,
      semester,
      section,
      phoneNumber,
      alternatePhone,
      itemDescription,
      specificDetails,
      locationDetails,
      idCardImage,
      additionalProof
    });

    await claimRequest.save();
    
    // Redirect to success page or dashboard with success message
    res.redirect(`/dashboard?success=Claim request submitted successfully`);
    
  } catch (err) {
    console.error("Error submitting claim request:", err);
    const post = await Post.findById(req.body.postId).catch(() => null);
    res.render("claimRequestForm", { 
      error: "Failed to submit claim request. Please try again.",
      post: post,
      userId: req.session.userId,
      user: req.session.userName || "User"
    });
  }
};

// Get all claim requests (for admin/found item owner)
exports.getClaimRequests = async (req, res) => {
  try {
    const userId = req.session.userId;
    if (!userId) {
      return res.render("claimRequest", {
        claimRequests: [],
        userId: null,
        user: "Guest",
        error: "You must be logged in to view claim requests"
      });
    }

    const userPosts = await Post.find({ userId }).select("_id");
    const postIds = userPosts.map(post => post._id);

    const claimRequests = await ClaimRequest.find({ postId: { $in: postIds } })
      .populate("postId", "itemName imageUrl category")
      .populate("claimantId", "name email")
      .sort({ createdAt: -1 });

    res.render("claimRequest", {
      claimRequests,
      userId,
      user: req.session.userName || "User",
      error: null
    });
  } catch (err) {
    console.error("Error loading claim requests:", err.message);
    res.render("claimRequest", {
      claimRequests: [],
      userId: req.session.userId,
      user: req.session.userName || "User",
      error: "Failed to load claim requests"
    });
  }
};

// Update claim request status
exports.updateClaimStatus = async (req, res) => {
  try {
    const { claimId } = req.params;
    const { status, adminNotes } = req.body;
    
    const claimRequest = await ClaimRequest.findById(claimId)
      .populate('postId');
    
    if (!claimRequest) {
      return res.status(404).json({ success: false, message: "Claim request not found" });
    }
    
    // Check if the current user owns the post
    if (claimRequest.postId.userId.toString() !== req.session.userId.toString()) {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }
    
    claimRequest.status = status;
    if (adminNotes) claimRequest.adminNotes = adminNotes;
    
    await claimRequest.save();
    
    // If approved, mark the post as resolved
    if (status === "Approved") {
      await Post.findByIdAndUpdate(claimRequest.postId._id, { status: "Resolved" });
    }
    
    res.json({ success: true, message: "Status updated successfully" });
    
  } catch (err) {
    console.error("Error updating claim status:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
