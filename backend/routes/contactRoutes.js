const express = require("express");
const router = express.Router();
const { sendMessage, getMessages } = require("../controllers/contactController");
const { authenticate, requireAdmin } = require("../middleware/authMiddleware");

router.post("/", sendMessage); // public, pas d'authentification
router.get("/", authenticate, requireAdmin, getMessages); // admin uniquement

module.exports = router;