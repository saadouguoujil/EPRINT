const express = require("express");
const router = express.Router();
const { getConfig, updateMode } = require("../controllers/configController");
const { authenticate, requireAdmin } = require("../middleware/authMiddleware");

router.use(authenticate, requireAdmin);
router.get("/", getConfig);
router.put("/mode", updateMode);

module.exports = router;