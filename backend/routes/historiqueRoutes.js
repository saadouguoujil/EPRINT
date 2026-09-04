const express = require("express");
const router = express.Router();
const { getToday, getByDate } = require("../controllers/historiqueController");
const { authenticate } = require("../middleware/authMiddleware");

router.get("/today", authenticate, getToday);
router.get("/", authenticate, getByDate);

module.exports = router;