import express from "express";
import {
  getAllEmployees,
  getEmployeeById,
  getMyProfile,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} from "../controllers/employeeController.js";
import { protect, adminOnly, employeeOrAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Employee access
router.get("/me", protect, employeeOrAdmin, getMyProfile);

// Admin only
router.get("/", protect, adminOnly, getAllEmployees);
router.get("/:id", protect, adminOnly, getEmployeeById);
router.post("/", protect, adminOnly, createEmployee);
router.put("/:id", protect, adminOnly, updateEmployee);
router.delete("/:id", protect, adminOnly, deleteEmployee);

export default router;