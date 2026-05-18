import Employee from "../models/Employee.js";
import User from "../models/User.js";
import Leave from "../models/Leave.js";
import Salary from "../models/Salary.js";

// Helper to generate employee ID by finding the maximum existing ID
const generateEmployeeId = async () => {
  const lastEmployee = await Employee.findOne({}, { employeeId: 1 }).sort({ employeeId: -1 });
  
  if (!lastEmployee) return "EMP0001";
  
  // Extract number from "EMP0001" and increment
  const lastIdNumber = parseInt(lastEmployee.employeeId.replace("EMP", ""), 10);
  return `EMP${String(lastIdNumber + 1).padStart(4, "0")}`;
};

// @desc    Get all employees
// @route   GET /api/employees
// @access  Admin
export const getAllEmployees = async (req, res) => {
  try {
    const employees = await Employee.find().populate("user", "-password").sort({ createdAt: -1 });
    res.json(employees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single employee
// @route   GET /api/employees/:id
// @access  Admin
export const getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id).populate("user", "-password");
    if (!employee) return res.status(404).json({ message: "Employee not found" });
    res.json(employee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged-in employee's own profile
// @route   GET /api/employees/me
// @access  Employee
export const getMyProfile = async (req, res) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id }).populate("user", "-password");
    if (!employee) return res.status(200).json(null);
    res.json(employee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create employee (also creates User account)
// @route   POST /api/employees
// @access  Admin
export const createEmployee = async (req, res) => {
  try {
    const {
      name, email, password,
      department, designation, phone, address,
      dateOfJoining, baseSalary, allowances, deductions,
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User with this email already exists" });
    }

    // Create linked user account
    const user = await User.create({ name, email, password, role: "employee" });

    // Auto-generate employee ID
    const employeeId = await generateEmployeeId();

    // Create employee profile
    const employee = await Employee.create({
      user: user._id,
      employeeId,
      department,
      designation,
      phone,
      address,
      dateOfJoining,
      baseSalary,
      allowances: allowances || {},
      deductions: deductions || {},
    });

    const populated = await Employee.findById(employee._id).populate("user", "-password");
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update employee
// @route   PUT /api/employees/:id
// @access  Admin
export const updateEmployee = async (req, res) => {
  try {
    const { name, email, department, designation, phone, address, dateOfJoining,
      baseSalary, allowances, deductions, isActive } = req.body;

    const employee = await Employee.findById(req.params.id);
    if (!employee) return res.status(404).json({ message: "Employee not found" });

    // Update linked user info
    await User.findByIdAndUpdate(employee.user, { name, email });

    // Update employee fields
    employee.department = department ?? employee.department;
    employee.designation = designation ?? employee.designation;
    employee.phone = phone ?? employee.phone;
    employee.address = address ?? employee.address;
    employee.dateOfJoining = dateOfJoining ?? employee.dateOfJoining;
    employee.baseSalary = baseSalary ?? employee.baseSalary;
    employee.allowances = allowances ?? employee.allowances;
    employee.deductions = deductions ?? employee.deductions;
    employee.isActive = isActive ?? employee.isActive;

    await employee.save();
    const updated = await Employee.findById(employee._id).populate("user", "-password");
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete employee
// @route   DELETE /api/employees/:id
// @access  Admin
export const deleteEmployee = async (req, res) => {
  try {
    console.log(`Attempting to delete employee with ID: ${req.params.id}`);
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      console.log("Employee not found in database");
      return res.status(404).json({ message: "Employee not found" });
    }

    console.log(`Found employee: ${employee.employeeId}, linked user: ${employee.user}`);

    // Cascading delete: Remove associated User account
    if (employee.user) {
      const deletedUser = await User.findByIdAndDelete(employee.user);
      console.log(`Deleted user: ${deletedUser ? "Success" : "Not found"}`);
    }

    // Cascading delete: Remove all Leave records for this employee
    const leaveRes = await Leave.deleteMany({ employee: req.params.id });
    console.log(`Deleted leaves: ${leaveRes.deletedCount}`);

    // Cascading delete: Remove all Salary records for this employee
    const salaryRes = await Salary.deleteMany({ employee: req.params.id });
    console.log(`Deleted salaries: ${salaryRes.deletedCount}`);

    // Finally, delete the employee record
    const deletedEmp = await Employee.findByIdAndDelete(req.params.id);
    console.log(`Deleted employee record: ${deletedEmp ? "Success" : "Failed"}`);

    res.json({ message: "Employee and all associated records deleted successfully" });
  } catch (error) {
    console.error("Delete Error:", error);
    res.status(500).json({ message: error.message });
  }
};
