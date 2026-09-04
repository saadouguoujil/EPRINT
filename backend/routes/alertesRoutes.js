const express = require("express");
const router = express.Router();
const { getAlertes, getAlerteById, createAlerte, deleteAlerte } = require("../controllers/alertesController");
const { authenticate, requireAdmin } = require("../middleware/authMiddleware");

router.get("/", authenticate, getAlertes);
router.get("/:id", authenticate, getAlerteById);
router.post("/", authenticate, requireAdmin, createAlerte);
router.delete("/:id", authenticate, requireAdmin, deleteAlerte);

module.exports = router;