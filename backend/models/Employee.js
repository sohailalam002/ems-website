import mongoose from "mongoose";

// Employee profile linked to a User account
const employeeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    employeeId: {
      type: String,
      unique: true,
      required: true,
    },
    department: {
      type: String,
      required: [true, "Department is required"],
      trim: true,
    },
    designation: {
      type: String,
      required: [true, "Designation is required"],
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    address: {
      type: String,
      trim: true,
    },
    dateOfJoining: {
      type: Date,
      default: Date.now,
    },
    // Base salary (per month)
    baseSalary: {
      type: Number,
      required: [true, "Base salary is required"],
      min: 0,
    },
    // Allowances
    allowances: {
      hra: { type: Number, default: 0 },       // House Rent Allowance
      da: { type: Number, default: 0 },         // Dearness Allowance
      travel: { type: Number, default: 0 },     // Travel Allowance
      medical: { type: Number, default: 0 },    // Medical Allowance
      washing: { type: Number, default: 0 },    // Washing Allowance
    },
    // Manual fixed deductions (PF, tax, etc.)
    deductions: {
      pf: { type: Number, default: 0 },         // Provident Fund
      tax: { type: Number, default: 0 },        // Income Tax
      other: { type: Number, default: 0 },      // Other deductions
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const Employee = mongoose.model("Employee", employeeSchema);
export default Employee;