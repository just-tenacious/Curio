import React, { useEffect, useState } from "react";
import axios from "axios";

const ManageAdmins = ({ type }) => {
  const [admins, setAdmins] = useState([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [formData, setFormData] = useState({
    fullname: "",
    username: "",
    email: "",
  });

  const rowsPerPage = 5;

  // Map type to backend filters
  const typeToFilter = {
    requests: { is_admin: 1 , acc_status:1 }, // pending admin requests
    approved: { is_admin: 2, acc_status: 1 }, // approved admins only
  };

  useEffect(() => {
    const fetchAdmins = async () => {
      try {
        const filters = typeToFilter[type];
        const query = new URLSearchParams(filters).toString(); // builds ?is_admin=2&acc_status=1
        const res = await axios.get(`http://localhost:3001/users?${query}`);
        setAdmins(res.data);
      } catch (err) {
        console.error("❌ Error fetching admins:", err);
      }
    };
    fetchAdmins();
  }, [type]);

  // Approve / Reject actions
  const handleRequestAction = async (id, action) => {
    try {
      if (action === "approve") {
        await axios.post("http://localhost:3001/users/update-status", {
          _id: id,
          status: 2,
        });
      } else {
        await axios.post("http://localhost:3001/users/delete", { _id: id });
      }
      setAdmins((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      console.error("❌ Error updating admin request:", err);
    }
  };

  // Edit modal functions
  const handleEdit = (admin) => {
    setEditingAdmin(admin);
    setFormData({
      fullname: admin.fullname,
      username: admin.username,
      email: admin.email,
    });
  };

  const handleSaveEdit = async () => {
    try {
      await axios.post("http://localhost:3001/update-profile", {
        _id: editingAdmin._id,
        ...formData,
      });
      setAdmins((prev) =>
        prev.map((a) =>
          a._id === editingAdmin._id ? { ...a, ...formData } : a
        )
      );
      setEditingAdmin(null);
    } catch (err) {
      console.error("❌ Error saving admin:", err);
    }
  };

  // Delete admin
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this admin?")) return;
    try {
      await axios.post("http://localhost:3001/users/delete", { _id: id });
      setAdmins((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      console.error("❌ Error deleting admin:", err);
    }
  };

  // Search & Pagination
  const filtered = admins.filter(
    (a) =>
      a.fullname.toLowerCase().includes(search.toLowerCase()) ||
      a.username.toLowerCase().includes(search.toLowerCase()) ||
      a.email.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filtered.length / rowsPerPage);
  const displayedRows = filtered.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  return (
    <div style={{ padding: "20px", marginLeft: "120px" }}>
      <h2>{type === "requests" ? "Admin Requests" : "Approved Admins"}</h2>

      <input
        type="text"
        placeholder="Search by name, username, or email"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setCurrentPage(1);
        }}
        style={inputStyle}
      />

      <table style={tableStyle}>
        <thead>
          <tr style={theadStyle}>
            <th style={thStyle}>ID</th>
            <th style={thStyle}>Fullname</th>
            <th style={thStyle}>Username</th>
            <th style={thStyle}>Email</th>
            <th style={thStyle}>Created At</th>
            <th style={thStyle}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {displayedRows.length ? (
            displayedRows.map((a, index) => (
              <tr key={a._id} style={trStyle}>
                <td style={tdStyle}>{index + 1}</td>
                <td style={tdStyle}>{a.fullname}</td>
                <td style={tdStyle}>{a.username}</td>
                <td style={tdStyle}>{a.email}</td>
                <td style={tdStyle}>
                  {new Date(a.createdAt).toLocaleString()}
                </td>
                <td style={tdStyle}>
                  {type === "requests" ? (
                    <>
                      <button
                        style={approveBtn}
                        onClick={() => handleRequestAction(a._id, "approve")}
                      >
                        Approve
                      </button>
                      <button
                        style={rejectBtn}
                        onClick={() => handleRequestAction(a._id, "reject")}
                      >
                        Reject
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        style={editBtn}
                        onClick={() => handleEdit(a)}
                      >
                        Edit
                      </button>
                      <button
                        style={deleteBtn}
                        onClick={() => handleDelete(a._id)}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" style={{ textAlign: "center", padding: "10px" }}>
                No records found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {totalPages > 1 && (
        <div>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setCurrentPage(p)}
              style={{
                ...pageBtn,
                backgroundColor:
                  p === currentPage ? "#4e73df" : "#eee",
                color: p === currentPage ? "#fff" : "#000",
              }}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {editingAdmin && (
        <div style={modalOverlay}>
          <div style={modalBox}>
            <h3>Edit Admin</h3>
            <input
              type="text"
              placeholder="Fullname"
              value={formData.fullname}
              onChange={(e) =>
                setFormData({ ...formData, fullname: e.target.value })
              }
              style={inputStyle}
            />
            <input
              type="text"
              placeholder="Username"
              value={formData.username}
              onChange={(e) =>
                setFormData({ ...formData, username: e.target.value })
              }
              style={inputStyle}
            />
            <input
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              style={inputStyle}
            />
            <div>
              <button style={saveBtn} onClick={handleSaveEdit}>
                Save
              </button>
              <button
                style={cancelBtn}
                onClick={() => setEditingAdmin(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Styles
const inputStyle = { marginBottom: "10px", padding: "8px", width: "250px" };
const tableStyle = { width: "100%", borderCollapse: "collapse", marginBottom: "15px" };
const theadStyle = { backgroundColor: "#4e73df", color: "#fff" };
const thStyle = { padding: "10px", textAlign: "left" };
const tdStyle = { padding: "8px", borderBottom: "1px solid #ddd" };
const trStyle = { transition: "background 0.3s" };
const approveBtn = { padding: "4px 8px", marginRight: "5px", background: "#28a745", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" };
const rejectBtn = { padding: "4px 8px", marginRight: "5px", background: "#dc3545", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" };
const editBtn = { padding: "4px 8px", marginRight: "5px", background: "#ffc107", color: "#000", border: "none", borderRadius: "4px", cursor: "pointer" };
const deleteBtn = { padding: "4px 8px", background: "#6c757d", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" };
const pageBtn = { marginRight: "5px", padding: "5px 10px", border: "none", borderRadius: "4px", cursor: "pointer" };
const modalOverlay = { position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center" };
const modalBox = { background: "#fff", padding: "20px", borderRadius: "8px", width: "300px", boxShadow: "0 0 10px rgba(0,0,0,0.2)" };
const saveBtn = { ...approveBtn, marginRight: "5px" };
const cancelBtn = { ...rejectBtn };

export default ManageAdmins;
