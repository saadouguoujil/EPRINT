const express = require("express");
const router = express.Router();
const { scanNetwork, addPrinter } = require("../controllers/discoveryController");
const { authenticate, requireAdmin } = require("../middleware/authMiddleware");

router.use(authenticate, requireAdmin);
router.post("/scan", scanNetwork);
router.post("/printers", addPrinter);

module.exports = router;