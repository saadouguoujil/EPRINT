const express = require("express");
const router = express.Router();
const {
  getUsers, updateUserRole, deleteUser,
  createBackup, getBackups, getBackupById,
  getHourlyBackups, getHourlyBackupById, triggerHourlyBackup,
} = require("../controllers/adminController");
const { authenticate, requireAdmin } = require("../middleware/authMiddleware");

router.use(authenticate, requireAdmin);

router.get("/users", getUsers);
router.put("/users/:id/role", updateUserRole);
router.delete("/users/:id", deleteUser);

router.post("/backups", createBackup);
router.get("/backups", getBackups);
router.get("/backups/:id", getBackupById);

router.get("/backups-horaires", getHourlyBackups);
router.get("/backups-horaires/:id", getHourlyBackupById);
router.post("/backups-horaires/trigger", triggerHourlyBackup);

module.exports = router;