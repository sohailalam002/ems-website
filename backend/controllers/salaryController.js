import Salary from "../models/Salary.js";
import Employee from "../models/Employee.js";
import Leave from "../models/Leave.js";
import generatePayslip from "../utils/generatePayslip.js";

// @desc    Generate monthly salary for an employee
// @route   POST /api/salary/generate
// @access  Admin
export const generateSalary = async (req, res) => {
  try {
    const { employeeId, month, year } = req.body;

    // Check if salary already generated for this period
    const existing = await Salary.findOne({
      employee: employeeId,
      month: parseInt(month),
      year: parseInt(year),
    });
    if (existing) {
      return res.status(400).json({ message: "Salary already generated for this period" });
    }

    const employee = await Employee.findById(employeeId).populate("user", "name email");
    if (!employee) return res.status(404).json({ message: "Employee not found" });

    // ── Calculate leave deduction ────────────────────────────────────────
    // Find approved UNPAID leaves in this month/year
    const monthStart = new Date(year, month - 1, 1);
    const monthEnd = new Date(year, month, 0, 23, 59, 59);

    const unpaidLeaves = await Leave.find({
      employee: employeeId,
      status: "approved",
      isPaid: false,
      startDate: { $gte: monthStart, $lte: monthEnd },
    });

    let unpaidLeaveDays = 0;
    const leaveIds = [];
    unpaidLeaves.forEach((leave) => {
      unpaidLeaveDays += leave.totalDays || 0;
      leaveIds.push(leave._id);
    });

    // Leave deduction formula: (baseSalary / 30) × unpaid days
    const leaveDeduction = parseFloat(
      ((employee.baseSalary / 30) * unpaidLeaveDays).toFixed(2)
    );

    // ── Compute totals ────────────────────────────────────────────────────
    const allowances = employee.allowances;
    const deductions = employee.deductions;

    const totalAllowances =
      (allowances.hra || 0) +
      (allowances.da || 0) +
      (allowances.travel || 0) +
      (allowances.medical || 0) +
      (allowances.washing || 0);

    const totalDeductions =
      (deductions.pf || 0) +
      (deductions.tax || 0) +
      (deductions.other || 0) +
      leaveDeduction;

    const netSalary = parseFloat(
      (employee.baseSalary + totalAllowances - totalDeductions).toFixed(2)
    );

    // ── Save salary record ────────────────────────────────────────────────
    const salary = await Salary.create({
      employee: employeeId,
      month: parseInt(month),
      year: parseInt(year),
      baseSalary: employee.baseSalary,
      allowances: {
        hra: allowances.hra || 0,
        da: allowances.da || 0,
        travel: allowances.travel || 0,
        medical: allowances.medical || 0,
        washing: allowances.washing || 0,
      },
      totalAllowances,
      deductions: {
        pf: deductions.pf || 0,
        tax: deductions.tax || 0,
        other: deductions.other || 0,
      },
      leaveDeduction,
      unpaidLeaveDays,
      totalDeductions,
      netSalary,
      leaves: leaveIds,
      generatedBy: req.user._id,
    });

    const populated = await Salary.findById(salary._id)
      .populate({ path: "employee", populate: { path: "user", select: "name email" } });

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all salary records (Admin) / my records (Employee)
// @route   GET /api/salary
// @access  Private
export const getSalaries = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "employee") {
      const emp = await Employee.findOne({ user: req.user._id });
      if (!emp) return res.status(200).json([]);
      filter.employee = emp._id;
    }

    const { month, year, employeeId } = req.query;
    if (month) filter.month = parseInt(month);
    if (year) filter.year = parseInt(year);
    if (employeeId && req.user.role === "admin") filter.employee = employeeId;

    const salaries = await Salary.find(filter)
      .populate({ path: "employee", populate: { path: "user", select: "name email" } })
      .sort({ year: -1, month: -1 });

    res.json(salaries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single salary record by ID
// @route   GET /api/salary/:id
// @access  Private
export const getSalaryById = async (req, res) => {
  try {
    const salary = await Salary.findById(req.params.id)
      .populate({ path: "employee", populate: { path: "user", select: "name email" } });

    if (!salary) return res.status(404).json({ message: "Salary record not found" });

    // Employees can only see their own
    if (req.user.role === "employee") {
      const emp = await Employee.findOne({ user: req.user._id });
      if (!emp || salary.employee._id.toString() !== emp._id.toString()) {
        return res.status(403).json({ message: "Access denied" });
      }
    }

    res.json(salary);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Download payslip as PDF
// @route   GET /api/salary/:id/pdf
// @access  Private
export const downloadPayslip = async (req, res) => {
  try {
    const salary = await Salary.findById(req.params.id)
      .populate({ path: "employee", populate: { path: "user", select: "name email" } });

    if (!salary) return res.status(404).json({ message: "Salary record not found" });

    // Employees can only download their own payslip
    if (req.user.role === "employee") {
      const emp = await Employee.findOne({ user: req.user._id });
      if (!emp || salary.employee._id.toString() !== emp._id.toString()) {
        return res.status(403).json({ message: "Access denied" });
      }
    }

    generatePayslip(res, salary);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete salary record
// @route   DELETE /api/salary/:id
// @access  Admin
export const deleteSalary = async (req, res) => {
  try {
    const salary = await Salary.findByIdAndDelete(req.params.id);
    if (!salary) return res.status(404).json({ message: "Salary record not found" });
    res.json({ message: "Salary record deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
