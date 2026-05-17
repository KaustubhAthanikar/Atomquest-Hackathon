const express = require("express");
const {
  getUsers,
  getManagers,
  createUser,
  updateUser,
  assignManager,
  deactivateUser,
  getAuditLogs,
  getManagerTeam
} = require("../controllers/adminController");
const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(protect);

// Admin-only routes
router.get("/users", authorizeRoles("admin"), getUsers);
router.get("/managers", authorizeRoles("admin"), getManagers);
router.post("/users", authorizeRoles("admin"), createUser);
router.put("/users/:id", authorizeRoles("admin"), updateUser);
router.put("/users/:id/assign-manager", authorizeRoles("admin"), assignManager);
router.put("/users/:id/deactivate", authorizeRoles("admin"), deactivateUser);
router.get("/audit-logs", authorizeRoles("admin"), getAuditLogs);

// Manager can see their own team
router.get("/my-team", authorizeRoles("manager"), getManagerTeam);

// Admin can view any manager's team
router.get("/team/:id", authorizeRoles("admin"), getManagerTeam);

module.exports = router;
