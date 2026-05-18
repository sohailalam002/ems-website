import express from "express";
import {
  employeeReport,
  leaveReport,
  salaryReport,
} from "../controllers/reportController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// All report routes are admin-only
router.get("/employees", protect, adminOnly, employeeReport);
router.get("/leaves", protect, adminOnly, leaveReport);
router.get("/salary", protect, adminOnly, salaryReport);

export default router;
