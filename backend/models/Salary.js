import mongoose from "mongoose";

// Monthly Salary record
const salarySchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    month: {
      type: Number, // 1-12
      required: true,
    },
    year: {
      type: Number,
      required: true,
    },
    // Snapshot of base salary at time of generation
    baseSalary: {
      type: Number,
      required: true,
    },
    // Allowances snapshot
    allowances: {
      hra: { type: Number, default: 0 },
      da: { type: Number, default: 0 },
      travel: { type: Number, default: 0 },
      medical: { type: Number, default: 0 },
      washing: { type: Number, default: 0 },
    },
    totalAllowances: { type: Number, default: 0 },

    // Deductions
    deductions: {
      pf: { type: Number, default: 0 },
      tax: { type: Number, default: 0 },
      other: { type: Number, default: 0 },
    },
    // Leave deduction = (baseSalary / 30) * unpaid leave days
    leaveDeduction: { type: Number, default: 0 },
    unpaidLeaveDays: { type: Number, default: 0 },
    totalDeductions: { type: Number, default: 0 },

    // Net Salary = baseSalary + totalAllowances - totalDeductions
    netSalary: {
      type: Number,
      required: true,
    },

    // Reference to approved leaves in this month
    leaves: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Leave",
      },
    ],

    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

// Prevent duplicate salary for same employee/month/year
salarySchema.index({ employee: 1, month: 1, year: 1 }, { unique: true });

const Salary = mongoose.model("Salary", salarySchema);
export default Salary;
