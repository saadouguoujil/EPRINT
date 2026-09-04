const express = require("express");
const router = express.Router();
const { register, login, getProfile, updateProfile, deleteAccount } = require("../controllers/authController");
const { authenticate } = require("../middleware/authMiddleware");

router.post("/register", register);
router.post("/login", login);
router.get("/profile", authenticate, getProfile);
router.put("/profile", authenticate, updateProfile);
router.delete("/profile", authenticate, deleteAccount);

module.exports = router;