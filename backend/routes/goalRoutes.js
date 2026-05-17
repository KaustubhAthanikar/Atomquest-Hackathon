const express = require("express");

const {
    createGoal,
    getGoals,
    getGoalById,
    updateGoal,
    deleteGoal,
    submitGoals,
    approveGoal,
    rejectGoal,
    addQuarterlyUpdate,
    getQuarterlyUpdates,
    addManagerCheckinComment
} = require("../controllers/goalController");

const protect = require("../middleware/authMiddleware");

const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.post(
    "/",
    protect,
    authorizeRoles("employee"),
    createGoal
);

router.get(
    "/",
    protect,
    authorizeRoles("employee", "manager", "admin"),
    getGoals
);

router.put(
    "/submit",
    protect,
    authorizeRoles("employee"),
    submitGoals
);

router.get(
    "/:id",
    protect,
    getGoalById
);

router.put(
    "/:id",
    protect,
    authorizeRoles("employee", "manager"),
    updateGoal
);

router.delete(
    "/:id",
    protect,
    authorizeRoles("employee"),
    deleteGoal
);

router.put(
    "/:id/approve",
    protect,
    authorizeRoles("manager"),
    approveGoal
);

router.put(
    "/:id/reject",
    protect,
    authorizeRoles("manager"),
    rejectGoal
);

router.post(
  "/:id/checkin",
  protect,
  authorizeRoles("employee"),
  addQuarterlyUpdate
);

router.get(
  "/:id/checkins",
  protect,
  getQuarterlyUpdates
);

router.put(
  "/:id/checkin/comment",
  protect,
  authorizeRoles("manager"),
  addManagerCheckinComment
);

module.exports = router;