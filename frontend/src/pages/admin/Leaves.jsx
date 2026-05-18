import { useEffect, useState } from "react";
import API from "../../api/axios";
import Sidebar from "../../components/Sidebar";
import Spinner from "../../components/Spinner";
import { toast } from "react-toastify";

const Leaves = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [remarkModal, setRemarkModal] = useState(null);
  const [remark, setRemark] = useState("");
  const [isPaid, setIsPaid] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchLeaves = async () => {
    try {
      const params = statusFilter ? { status: statusFilter } : {};
      const { data } = await API.get("leaves", { params });
      setLeaves(data);
    } catch {
      toast.error("Failed to load leaves");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLeaves(); }, [statusFilter]);

  const openRemark = (leave, newStatus) => {
    setRemarkModal({ leave, newStatus });
    setRemark("");
    setIsPaid(false);
  };

  const handleUpdateStatus = async () => {
    setSaving(true);
    try {
      await API.put(`leaves/${remarkModal.leave._id}`, {
        status: remarkModal.newStatus,
        adminRemark: remark,
        isPaid: remarkModal.newStatus === "approved" ? isPaid : false,
      });
      toast.success(`Leave ${remarkModal.newStatus}!`);
      setRemarkModal(null);
      fetchLeaves();
    } catch {
      toast.error("Update failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this leave record?")) return;
    try {
      await API.delete(`leaves/${id}`);
      toast.success("Leave deleted");
      fetchLeaves();
    } catch {
      toast.error("Delete failed");
    }
  };

  const statusBadge = (s) => {
    const map = { pending: "badge-orange", approved: "badge-green", rejected: "badge-red" };
    return <span className={`badge ${map[s]}`}>{s}</span>;
  };

  return (
    <div className="layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">Leave Management</h1>
            <p className="page-subtitle">Review and manage employee leave requests</p>
          </div>
          <select className="form-input" style={{ width: "auto" }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {loading ? <Spinner /> : (
          <div className="table-card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee</th><th>Type</th><th>Reason</th>
                  <th>Start</th><th>End</th><th>Days</th>
                  <th>Status</th><th>Paid</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leaves.length === 0 ? (
                  <tr><td colSpan="9" className="no-data">No leave requests found</td></tr>
                ) : leaves.map((leave) => (
                  <tr key={leave._id}>
                    <td>
                      <p className="emp-name">{leave.employee?.user?.name || "N/A"}</p>
                      <p className="emp-email">{leave.employee?.user?.email}</p>
                    </td>
                    <td><span className="badge badge-blue">{leave.leaveType}</span></td>
                    <td style={{ maxWidth: "150px" }}>{leave.reason}</td>
                    <td>{new Date(leave.startDate).toLocaleDateString()}</td>
                    <td>{new Date(leave.endDate).toLocaleDateString()}</td>
                    <td><strong>{leave.totalDays}</strong></td>
                    <td>{statusBadge(leave.status)}</td>
                    <td>
                      {leave.status === "approved"
                        ? <span className={`badge ${leave.isPaid ? "badge-green" : "badge-red"}`}>
                            {leave.isPaid ? "Paid" : "Unpaid"}
                          </span>
                        : "—"}
                    </td>
                    <td>
                      <div className="action-btns">
                        {leave.status === "pending" && (
                          <>
                            <button className="btn btn-sm btn-success" onClick={() => openRemark(leave, "approved")}>Approve</button>
                            <button className="btn btn-sm btn-danger" onClick={() => openRemark(leave, "rejected")}>Reject</button>
                          </>
                        )}
                        <button className="btn btn-sm btn-outline" onClick={() => handleDelete(leave._id)}>Del</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Remark Modal */}
        {remarkModal && (
          <div className="modal-overlay" onClick={(e) => e.target.className === "modal-overlay" && setRemarkModal(null)}>
            <div className="modal modal-sm">
              <div className="modal-header">
                <h2 style={{ textTransform: "capitalize" }}>{remarkModal.newStatus} Leave</h2>
                <button className="modal-close" onClick={() => setRemarkModal(null)}>✕</button>
              </div>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Admin Remark</label>
                  <textarea className="form-input" rows={3} placeholder="Optional remark..." value={remark} onChange={(e) => setRemark(e.target.value)} />
                </div>
                {remarkModal.newStatus === "approved" && (
                  <div className="form-group">
                    <label className="checkbox-label">
                      <input type="checkbox" checked={isPaid} onChange={(e) => setIsPaid(e.target.checked)} />
                      <span>Mark as Paid Leave (no salary deduction)</span>
                    </label>
                  </div>
                )}
                <div className="modal-footer">
                  <button className="btn btn-outline" onClick={() => setRemarkModal(null)}>Cancel</button>
                  <button
                    className={`btn ${remarkModal.newStatus === "approved" ? "btn-success" : "btn-danger"}`}
                    onClick={handleUpdateStatus}
                    disabled={saving}
                  >
                    {saving ? "Saving..." : `Confirm ${remarkModal.newStatus}`}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Leaves;
