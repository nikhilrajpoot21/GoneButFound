const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const {
  showClaimForm,
  submitClaimRequest,
  getClaimRequests,
  updateClaimStatus
} = require("../controller/claimRequestController");

// Ensure upload directories exist
const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

ensureDir("public/uploads/id_cards");
ensureDir("public/uploads/additional_proof");

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === 'idCardImage') {
      cb(null, "public/uploads/id_cards");
    } else if (file.fieldname === 'additionalProof') {
      cb(null, "public/uploads/additional_proof");
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Routes
router.get("/claim/:postId", showClaimForm);
router.post("/claim/submit", 
  upload.fields([
    { name: 'idCardImage', maxCount: 1 },
    { name: 'additionalProof', maxCount: 1 }
  ]), 
  submitClaimRequest
);
router.get("/claims", getClaimRequests);
router.patch("/claim/status/:claimId", updateClaimStatus);

module.exports = router;