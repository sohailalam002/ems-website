import mongoose from "mongoose";

// Leave request model
const leaveSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    leaveType: {
      type: String,
      enum: ["sick", "casual", "earned", "maternity", "other"],
      required: true,
    },
    reason: {
      type: String,
      required: [true, "Reason is required"],
      trim: true,
    },
    startDate: {
      type: Date,
      required: [true, "Start date is required"],
    },
    endDate: {
      type: Date,
      required: [true, "End date is required"],
    },
    // Number of leave days (calculated)
    totalDays: {
      type: Number,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    // Admin remarks on approval/rejection
    adminRemark: {
      type: String,
      trim: true,
    },
    // Whether this leave is paid or unpaid (set by admin on approval)
    isPaid: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Auto-calculate totalDays before saving
leaveSchema.pre("save", function (next) {
  if (this.startDate && this.endDate) {
    const diff = this.endDate - this.startDate;
    this.totalDays = Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
  }
  next();
});

const Leave = mongoose.model("Leave", leaveSchema);
export default Leave;
