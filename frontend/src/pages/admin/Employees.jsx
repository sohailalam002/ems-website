import { useEffect, useState } from "react";
import API from "../../api/axios";
import Sidebar from "../../components/Sidebar";
import Spinner from "../../components/Spinner";
import { toast } from "react-toastify";

const defaultForm = {
  name: "", email: "", password: "", department: "", designation: "",
  phone: "", address: "", dateOfJoining: "", baseSalary: "",
  allowances: { hra: "", da: "", travel: "", medical: "", washing: "" },
  deductions: { pf: "", tax: "", other: "" },
};

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  const fetchEmployees = async () => {
    try {
      const { data } = await API.get("employees");
      setEmployees(data);
    } catch {
      toast.error("Failed to load employees");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEmployees(); }, []);

  const openAdd = () => { setEditId(null); setForm(defaultForm); setShowModal(true); };

  const openEdit = (emp) => {
    setEditId(emp._id);
    setForm({
      name: emp.user?.name || "",
      email: emp.user?.email || "",
      password: "",
      department: emp.department,
      designation: emp.designation,
      phone: emp.phone || "",
      address: emp.address || "",
      dateOfJoining: emp.dateOfJoining?.split("T")[0] || "",
      baseSalary: emp.baseSalary,
      allowances: { ...emp.allowances },
      deductions: { ...emp.deductions },
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    console.log("Deleting employee with ID:", id);
    if (!window.confirm("Delete this employee? This action cannot be undone.")) return;
    try {
      const { data } = await API.delete(`employees/${id}`);
      toast.success(data.message || "Employee deleted");
      fetchEmployees();
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      baseSalary: parseFloat(form.baseSalary),
      allowances: Object.fromEntries(Object.entries(form.allowances).map(([k, v]) => [k, parseFloat(v) || 0])),
      deductions: Object.fromEntries(Object.entries(form.deductions).map(([k, v]) => [k, parseFloat(v) || 0])),
    };
    try {
      if (editId) {
        await API.put(`employees/${editId}`, payload);
        toast.success("Employee updated!");
      } else {
        await API.post("employees", payload);
        toast.success("Employee created!");
      }
      setShowModal(false);
      fetchEmployees();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save employee");
    } finally {
      setSaving(false);
    }
  };

  const setNested = (parent, key, val) => {
    setForm((prev) => ({ ...prev, [parent]: { ...prev[parent], [key]: val } }));
  };

  const filtered = employees.filter((e) =>
    e.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    e.department?.toLowerCase().includes(search.toLowerCase()) ||
    e.employeeId?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">Employee Management</h1>
            <p className="page-subtitle">{employees.length} total employees</p>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>+ Add Employee</button>
        </div>

        <div className="search-bar">
          <input
            type="text"
            className="form-input"
            placeholder="🔍 Search by name, department, or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? <Spinner /> : (
          <div className="table-card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th><th>Name</th><th>Department</th>
                  <th>Designation</th><th>Base Salary</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan="7" className="no-data">No employees found</td></tr>
                ) : filtered.map((emp) => (
                  <tr key={emp._id}>
                    <td><span className="badge badge-blue">{emp.employeeId}</span></td>
                    <td>
                      <div className="emp-name-cell">
                        <div className="emp-avatar">{emp.user?.name?.charAt(0)}</div>
                        <div>
                          <p className="emp-name">{emp.user?.name}</p>
                          <p className="emp-email">{emp.user?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>{emp.department}</td>
                    <td>{emp.designation}</td>
                    <td>₹{emp.baseSalary?.toLocaleString()}</td>
                    <td>
                      <span className={`badge ${emp.isActive ? "badge-green" : "badge-red"}`}>
                        {emp.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <div className="action-btns">
                        <button className="btn btn-sm btn-outline" onClick={() => openEdit(emp)}>Edit</button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(emp._id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div 
            className="modal-overlay" 
            onMouseDown={(e) => {
              // Only close if the background overlay itself was clicked
              if (e.target.classList.contains("modal-overlay")) {
                setShowModal(false);
              }
            }}
          >
            <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>{editId ? "Edit Employee" : "Add New Employee"}</h2>
                <button type="button" className="modal-close" onClick={() => setShowModal(false)}>✕</button>
              </div>

              <form onSubmit={handleSubmit} className="modal-body">
                <div className="form-section-title">Personal Info</div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input className="form-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email *</label>
                    <input type="email" className="form-input" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  </div>
                  {!editId && (
                    <div className="form-group">
                      <label className="form-label">Password *</label>
                      <input type="password" className="form-input" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                    </div>
                  )}
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input className="form-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                  </div>
                </div>

                <div className="form-section-title">Work Info</div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Department *</label>
                    <input className="form-input" required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Designation *</label>
                    <input className="form-input" required value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Date of Joining</label>
                    <input type="date" className="form-input" value={form.dateOfJoining} onChange={(e) => setForm({ ...form, dateOfJoining: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Base Salary (₹) *</label>
                    <input type="number" className="form-input" required value={form.baseSalary} onChange={(e) => setForm({ ...form, baseSalary: e.target.value })} />
                  </div>
                </div>

                <div className="form-section-title">Allowances (₹)</div>
                <div className="form-grid-3">
                  {["hra", "da", "travel", "medical", "washing"].map((key) => (
                    <div className="form-group" key={key}>
                      <label className="form-label">{key.toUpperCase()}</label>
                      <input type="number" className="form-input" value={form.allowances[key]} onChange={(e) => setNested("allowances", key, e.target.value)} />
                    </div>
                  ))}
                </div>

                <div className="form-section-title">Deductions (₹)</div>
                <div className="form-grid-3">
                  {["pf", "tax", "other"].map((key) => (
                    <div className="form-group" key={key}>
                      <label className="form-label">{key.toUpperCase()}</label>
                      <input type="number" className="form-input" value={form.deductions[key]} onChange={(e) => setNested("deductions", key, e.target.value)} />
                    </div>
                  ))}
                </div>

                <div className="form-group">
                  <label className="form-label">Address</label>
                  <textarea className="form-input" rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? "Saving..." : editId ? "Update Employee" : "Create Employee"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Employees;
