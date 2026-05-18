import Leave from "../models/Leave.js";
import Employee from "../models/Employee.js";

// @desc    Apply for leave (Employee)
// @route   POST /api/leaves
// @access  Employee
export const applyLeave = async (req, res) => {
  try {
    const { leaveType, reason, startDate, endDate } = req.body;

    // Find employee profile of logged-in user
    const employee = await Employee.findOne({ user: req.user._id });
    if (!employee) return res.status(404).json({ message: "Employee profile not found" });

    const leave = await Leave.create({
      employee: employee._id,
      leaveType,
      reason,
      startDate,
      endDate,
    });

    res.status(201).json(leave);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all leaves (Admin)
// @route   GET /api/leaves
// @access  Admin
export const getAllLeaves = async (req, res) => {
  try {
    const { status, month, year } = req.query;
    let filter = {};

    if (status) filter.status = status;

    // Filter by month/year on startDate
    if (month && year) {
      const start = new Date(year, month - 1, 1);
      const end = new Date(year, month, 0);
      filter.startDate = { $gte: start, $lte: end };
    }

    const leaves = await Leave.find(filter)
      .populate({ path: "employee", populate: { path: "user", select: "name email" } })
      .sort({ createdAt: -1 });

    res.json(leaves);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get my leave requests (Employee)
// @route   GET /api/leaves/my
// @access  Employee
export const getMyLeaves = async (req, res) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id });
    if (!employee) return res.status(200).json([]);

    const leaves = await Leave.find({ employee: employee._id }).sort({ createdAt: -1 });
    res.json(leaves);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve or Reject leave (Admin)
// @route   PUT /api/leaves/:id
// @access  Admin
export const updateLeaveStatus = async (req, res) => {
  try {
    const { status, adminRemark, isPaid } = req.body;

    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ message: "Leave not found" });

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Status must be 'approved' or 'rejected'" });
    }

    leave.status = status;
    leave.adminRemark = adminRemark || "";
    // isPaid determines if salary deduction applies (unpaid leave = deduction)
    leave.isPaid = isPaid ?? false;

    await leave.save();
    res.json(leave);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete leave request
// @route   DELETE /api/leaves/:id
// @access  Admin
export const deleteLeave = async (req, res) => {
  try {
    const leave = await Leave.findByIdAndDelete(req.params.id);
    if (!leave) return res.status(404).json({ message: "Leave not found" });
    res.json({ message: "Leave deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
