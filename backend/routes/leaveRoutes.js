import express from "express";
import {
  applyLeave,
  getAllLeaves,
  getMyLeaves,
  updateLeaveStatus,
  deleteLeave,
} from "../controllers/leaveController.js";
import { protect, adminOnly, employeeOrAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Employee routes
router.post("/", protect, employeeOrAdmin, applyLeave);
router.get("/my", protect, employeeOrAdmin, getMyLeaves);

// Admin routes
router.get("/", protect, adminOnly, getAllLeaves);
router.put("/:id", protect, adminOnly, updateLeaveStatus);
router.delete("/:id", protect, adminOnly, deleteLeave);

export default router;
