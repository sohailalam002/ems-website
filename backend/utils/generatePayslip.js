import PDFDocument from "pdfkit";

/**
 * Generate a professional payslip PDF and pipe it to the response
 * @param {Object} res - Express response object
 * @param {Object} salary - Salary document (populated with employee + user)
 */
const generatePayslip = (res, salary) => {
  const doc = new PDFDocument({ margin: 50, size: "A4" });

  // Set response headers for PDF download
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename=payslip_${salary.employee.employeeId}_${salary.month}_${salary.year}.pdf`
  );

  doc.pipe(res);

  const emp = salary.employee;
  const user = emp.user;

  // ── Header ──────────────────────────────────────────────────────────────
  doc
    .fillColor("#2563EB")
    .fontSize(22)
    .font("Helvetica-Bold")
    .text("PAYROLL MANAGEMENT SYSTEM", { align: "center" });

  doc
    .fillColor("#374151")
    .fontSize(12)
    .font("Helvetica")
    .text("SALARY SLIP", { align: "center" });

  doc.moveDown(0.5);

  // Month/Year
  const monthNames = [
    "", "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  doc
    .fillColor("#6B7280")
    .fontSize(10)
    .text(
      `Pay Period: ${monthNames[salary.month]} ${salary.year}`,
      { align: "center" }
    );

  doc.moveDown();
  doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor("#2563EB").stroke();
  doc.moveDown();

  // ── Employee Details ─────────────────────────────────────────────────────
  doc.fillColor("#111827").fontSize(12).font("Helvetica-Bold").text("Employee Details");
  doc.moveDown(0.5);

  const detailsLeft = [
    ["Employee ID", emp.employeeId],
    ["Name", user?.name || "N/A"],
    ["Department", emp.department],
    ["Designation", emp.designation],
  ];

  const detailsRight = [
    ["Date of Joining", new Date(emp.dateOfJoining).toLocaleDateString()],
    ["Email", user?.email || "N/A"],
    ["Phone", emp.phone || "N/A"],
    ["Pay Period", `${monthNames[salary.month]} ${salary.year}`],
  ];

  const startY = doc.y;
  detailsLeft.forEach(([label, value], i) => {
    doc
      .font("Helvetica-Bold").fillColor("#374151").fontSize(9)
      .text(`${label}:`, 50, startY + i * 18);
    doc
      .font("Helvetica").fillColor("#111827").fontSize(9)
      .text(value, 160, startY + i * 18);
  });

  detailsRight.forEach(([label, value], i) => {
    doc
      .font("Helvetica-Bold").fillColor("#374151").fontSize(9)
      .text(`${label}:`, 310, startY + i * 18);
    doc
      .font("Helvetica").fillColor("#111827").fontSize(9)
      .text(value, 420, startY + i * 18);
  });

  doc.moveDown(3.5);
  doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor("#E5E7EB").stroke();
  doc.moveDown();

  // ── Earnings & Deductions Table ──────────────────────────────────────────
  const tableTop = doc.y;
  const col1 = 50, col2 = 200, col3 = 310, col4 = 460;

  // Table Header
  doc.rect(50, tableTop, 245, 20).fill("#2563EB");
  doc.rect(305, tableTop, 240, 20).fill("#7C3AED");

  doc
    .fillColor("#FFFFFF").font("Helvetica-Bold").fontSize(10)
    .text("EARNINGS", col1 + 5, tableTop + 5)
    .text("AMOUNT (₹)", col2, tableTop + 5);

  doc
    .text("DEDUCTIONS", col3 + 5, tableTop + 5)
    .text("AMOUNT (₹)", col4, tableTop + 5);

  // Table Rows
  const earnings = [
    ["Basic Salary", salary.baseSalary],
    ["HRA", salary.allowances.hra],
    ["DA", salary.allowances.da],
    ["Travel Allowance", salary.allowances.travel],
    ["Medical Allowance", salary.allowances.medical],
    ["Washing Allowance", salary.allowances.washing],
  ];

  const deductions = [
    ["Provident Fund", salary.deductions.pf],
    ["Income Tax", salary.deductions.tax],
    ["Other Deductions", salary.deductions.other],
    ["Leave Deduction", salary.leaveDeduction],
    [`Unpaid Leaves (${salary.unpaidLeaveDays} days)`, ""],
    ["", ""],
  ];

  earnings.forEach(([label, amount], i) => {
    const rowY = tableTop + 22 + i * 18;
    const bg = i % 2 === 0 ? "#F9FAFB" : "#FFFFFF";
    doc.rect(50, rowY, 245, 18).fill(bg);
    doc.fillColor("#374151").font("Helvetica").fontSize(9)
      .text(label, col1 + 5, rowY + 4)
      .text(`₹ ${(amount || 0).toFixed(2)}`, col2, rowY + 4);
  });

  deductions.forEach(([label, amount], i) => {
    const rowY = tableTop + 22 + i * 18;
    const bg = i % 2 === 0 ? "#FFF7F7" : "#FFFFFF";
    doc.rect(305, rowY, 240, 18).fill(bg);
    if (label) {
      doc.fillColor("#374151").font("Helvetica").fontSize(9)
        .text(label, col3 + 5, rowY + 4)
        .text(amount !== "" ? `₹ ${(amount || 0).toFixed(2)}` : "", col4, rowY + 4);
    }
  });

  const tableEnd = tableTop + 22 + earnings.length * 18;
  doc.moveDown(earnings.length + 1.5);

  // Totals row
  doc.rect(50, tableEnd, 245, 20).fill("#DBEAFE");
  doc.rect(305, tableEnd, 240, 20).fill("#EDE9FE");

  doc
    .fillColor("#1D4ED8").font("Helvetica-Bold").fontSize(10)
    .text("Gross Earnings", col1 + 5, tableEnd + 5)
    .text(
      `₹ ${(salary.baseSalary + salary.totalAllowances).toFixed(2)}`,
      col2,
      tableEnd + 5
    );

  doc
    .fillColor("#6D28D9")
    .text("Total Deductions", col3 + 5, tableEnd + 5)
    .text(`₹ ${(salary.totalDeductions).toFixed(2)}`, col4, tableEnd + 5);

  doc.moveDown(2);

  // ── Net Salary Box ────────────────────────────────────────────────────────
  doc.rect(50, doc.y, 495, 35).fill("#2563EB");
  doc
    .fillColor("#FFFFFF")
    .font("Helvetica-Bold")
    .fontSize(14)
    .text(
      `NET SALARY:  ₹ ${salary.netSalary.toFixed(2)}`,
      55,
      doc.y - 30,
      { align: "center" }
    );

  doc.moveDown(3);

  // ── Footer ────────────────────────────────────────────────────────────────
  doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor("#E5E7EB").stroke();
  doc.moveDown(0.5);
  doc
    .fillColor("#9CA3AF")
    .font("Helvetica")
    .fontSize(8)
    .text(
      "This is a computer-generated payslip and does not require a signature.",
      { align: "center" }
    );
  doc
    .text(
      `Generated on: ${new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })}`,
      { align: "center" }
    );

  doc.end();
};

export default generatePayslip;
