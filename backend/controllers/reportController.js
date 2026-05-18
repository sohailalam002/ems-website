import Employee from "../models/Employee.js";
import Leave from "../models/Leave.js";
import Salary from "../models/Salary.js";

// @desc    Employee report - all employees with stats
// @route   GET /api/reports/employees
// @access  Admin
export const employeeReport = async (req, res) => {
  try {
    const employees = await Employee.find()
      .populate("user", "name email role")
      .sort({ createdAt: -1 });

    const report = employees.map((emp) => ({
      employeeId: emp.employeeId,
      name: emp.user?.name,
      email: emp.user?.email,
      department: emp.department,
      designation: emp.designation,
      baseSalary: emp.baseSalary,
      dateOfJoining: emp.dateOfJoining,
      isActive: emp.isActive,
    }));

    res.json({ total: report.length, employees: report });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Leave report - filter by status/month/year
// @route   GET /api/reports/leaves
// @access  Admin
export const leaveReport = async (req, res) => {
  try {
    const { status, month, year } = req.query;
    let filter = {};

    if (status) filter.status = status;
    if (month && year) {
      filter.startDate = {
        $gte: new Date(year, month - 1, 1),
        $lte: new Date(year, month, 0, 23, 59, 59),
      };
    } else if (year) {
      filter.startDate = {
        $gte: new Date(year, 0, 1),
        $lte: new Date(year, 11, 31, 23, 59, 59),
      };
    }

    const leaves = await Leave.find(filter)
      .populate({ path: "employee", populate: { path: "user", select: "name email" } })
      .sort({ startDate: -1 });

    // Aggregate stats
    const stats = {
      total: leaves.length,
      pending: leaves.filter((l) => l.status === "pending").length,
      approved: leaves.filter((l) => l.status === "approved").length,
      rejected: leaves.filter((l) => l.status === "rejected").length,
    };

    res.json({ stats, leaves });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Salary report - monthly/yearly totals
// @route   GET /api/reports/salary
// @access  Admin
export const salaryReport = async (req, res) => {
  try {
    const { month, year } = req.query;
    let filter = {};

    if (month) filter.month = parseInt(month);
    if (year) filter.year = parseInt(year);

    const salaries = await Salary.find(filter)
      .populate({ path: "employee", populate: { path: "user", select: "name email" } })
      .sort({ year: -1, month: -1 });

    // Compute aggregate totals
    const totalNetSalary = salaries.reduce((sum, s) => sum + s.netSalary, 0);
    const totalAllowances = salaries.reduce((sum, s) => sum + s.totalAllowances, 0);
    const totalDeductions = salaries.reduce((sum, s) => sum + s.totalDeductions, 0);
    const totalLeaveDeductions = salaries.reduce((sum, s) => sum + s.leaveDeduction, 0);

    // Monthly breakdown (aggregate by month/year)
    const monthlyBreakdown = {};
    salaries.forEach((s) => {
      const key = `${s.year}-${String(s.month).padStart(2, "0")}`;
      if (!monthlyBreakdown[key]) {
        monthlyBreakdown[key] = { month: s.month, year: s.year, totalNetSalary: 0, count: 0 };
      }
      monthlyBreakdown[key].totalNetSalary += s.netSalary;
      monthlyBreakdown[key].count++;
    });

    res.json({
      summary: {
        totalRecords: salaries.length,
        totalNetSalary: parseFloat(totalNetSalary.toFixed(2)),
        totalAllowances: parseFloat(totalAllowances.toFixed(2)),
        totalDeductions: parseFloat(totalDeductions.toFixed(2)),
        totalLeaveDeductions: parseFloat(totalLeaveDeductions.toFixed(2)),
      },
      monthlyBreakdown: Object.values(monthlyBreakdown),
      records: salaries,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
