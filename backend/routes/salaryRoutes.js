import express from "express";
import {
  generateSalary,
  getSalaries,
  getSalaryById,
  downloadPayslip,
  deleteSalary,
} from "../controllers/salaryController.js";
import { protect, adminOnly, employeeOrAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Admin: generate salary
router.post("/generate", protect, adminOnly, generateSalary);

// Both: view salary records
router.get("/", protect, employeeOrAdmin, getSalaries);
router.get("/:id", protect, employeeOrAdmin, getSalaryById);

// Both: download payslip PDF
router.get("/:id/pdf", protect, employeeOrAdmin, downloadPayslip);

// Admin: delete salary record
router.delete("/:id", protect, adminOnly, deleteSalary);

export default router;
