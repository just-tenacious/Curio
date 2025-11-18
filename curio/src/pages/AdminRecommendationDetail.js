import React, { useEffect, useState } from "react";
import axios from "axios";

const ICONS = [
  "👗", "👚", "👖", "👕", "👟", "👜", "👒", "👠", "👡", "🧢",
  "🧥", "🩳", "🧤", "🧦", "👢", "🎽", "👔", "🩱", "🩲", "🩴"
];

const AdminRecommendationDetail = () => {
  const [details, setDetails] = useState([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    category: "",
    icon: "",
    name: "",
    img: "",
    desc: "",
    gender: "",
    bodyType: [],
    occasion: "",
    footwearPairing: [],
    season: [],
    accessories: []
  });

  const rowsPerPage = 5;

  const fetchDetails = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:3001/recommendation-details");
      setDetails(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, []);

  const handleEdit = (row) => {
    setEditing(row._id);
    setFormData({ ...row });
    setShowModal(true);
  };

  const handleDelete = async (_id) => {
    if (window.confirm("Are you sure you want to delete this record?")) {
      try {
        await axios.delete(`http://localhost:3001/recommendation-details/${_id}`);
        fetchDetails();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await axios.put(`http://localhost:3001/recommendation-details/${editing}`, formData);
      } else {
        await axios.post(`http://localhost:3001/recommendation-details`, formData);
      }
      resetForm();
      fetchDetails();
    } catch (err) {
      console.error(err);
    }
  };

  const resetForm = () => {
    setFormData({
      category: "",
      icon: "",
      name: "",
      img: "",
      desc: "",
      gender: "",
      bodyType: [],
      occasion: "",
      footwearPairing: [],
      season: [],
      accessories: []
    });
    setEditing(null);
    setShowModal(false);
  };

  // Filter and pagination
  const filtered = details.filter(
    (row) =>
      row.category?.toLowerCase().includes(search.toLowerCase()) ||
      row.name?.toLowerCase().includes(search.toLowerCase()) ||
      row.desc?.toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = Math.ceil(filtered.length / rowsPerPage);
  const displayedRows = filtered.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  return (
    <div style={{ padding: "20px", marginLeft: "120px" }}>
      <h2>Recommendation Details</h2>

      {/* Search and Add */}
      <div style={{ marginBottom: "20px", display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
        <input
          type="text"
          placeholder="Search by category, name, or description"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
          style={inputStyle}
        />
        <button style={addBtn} onClick={() => setShowModal(true)}>Add New</button>
      </div>

      {/* Table */}
      {loading ? <p>Loading...</p> : (
        <div style={{ overflowX: "auto" }}>
          <table style={tableStyle}>
            <thead style={theadStyle}>
              <tr>
                {["#", "Category", "Icon", "Name", "Image", "Description", "Gender", "Body Type", "Occasion", "Footwear", "Season", "Accessories", "Actions"].map(header => (
                  <th key={header} style={thStyle}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayedRows.length > 0 ? (
                displayedRows.map((row, idx) => (
                  <tr key={row._id} style={trStyle}>
                    <td style={tdStyle}>{idx + 1 + (currentPage - 1) * rowsPerPage}</td>
                    <td style={tdStyle}>{row.category}</td>
                    <td style={tdStyle}>{row.icon}</td>
                    <td style={tdStyle}>{row.name}</td>
                    <td style={tdStyle}>
                      {row.img ? <img src={row.img} alt={row.name} style={{ width: 40, height: 40, objectFit: "cover", borderRadius: "4px" }} /> : "—"}
                    </td>
                    <td style={tdStyle}>{row.desc}</td>
                    <td style={tdStyle}>{row.gender}</td>
                    <td style={tdStyle}>{row.bodyType?.join(", ") || "—"}</td>
                    <td style={tdStyle}>{row.occasion || "—"}</td>
                    <td style={tdStyle}>{row.footwearPairing?.join(", ") || "—"}</td>
                    <td style={tdStyle}>{row.season?.join(", ") || "—"}</td>
                    <td style={tdStyle}>{row.accessories?.join(", ") || "—"}</td>
                    <td style={tdStyle}>
                      <button style={actionBtn} onClick={() => handleEdit(row)}>Edit</button>
                      <button style={deleteBtn} onClick={() => handleDelete(row._id)}>Delete</button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="13" style={{ textAlign: "center", padding: "10px" }}>No records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ marginTop: "10px" }}>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setCurrentPage(p)}
              style={{ ...pageBtn, backgroundColor: p === currentPage ? "#4e73df" : "#eee", color: p === currentPage ? "#fff" : "#000" }}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div style={modalOverlay}>
          <div style={modalContent}>
            <h3 style={{ marginBottom: "20px", textAlign: "center" }}>{editing ? "Edit Detail" : "Add New Detail"}</h3>
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <input type="text" placeholder="Category" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} required style={inputStyle} />
              <select value={formData.icon} onChange={e => setFormData({ ...formData, icon: e.target.value })} style={inputStyle}>
                <option value="">Select Icon</option>
                {ICONS.map(icon => <option key={icon} value={icon}>{icon}</option>)}
              </select>
              <input type="text" placeholder="Name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required style={inputStyle} />
              <input type="text" placeholder="Image URL" value={formData.img} onChange={e => setFormData({ ...formData, img: e.target.value })} style={inputStyle} />
              <textarea placeholder="Description" value={formData.desc} onChange={e => setFormData({ ...formData, desc: e.target.value })} style={{ ...inputStyle, height: "60px" }} />
              <select value={formData.gender} onChange={e => setFormData({ ...formData, gender: e.target.value })} style={inputStyle}>
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="unisex">Unisex</option>
              </select>
              <input type="text" placeholder="Occasion" value={formData.occasion} onChange={e => setFormData({ ...formData, occasion: e.target.value })} style={inputStyle} />
              <input type="text" placeholder="Body Type (comma separated)" value={formData.bodyType.join(", ")} onChange={e => setFormData({ ...formData, bodyType: e.target.value.split(",").map(s => s.trim()) })} style={inputStyle} />
              <input type="text" placeholder="Footwear (comma separated)" value={formData.footwearPairing.join(", ")} onChange={e => setFormData({ ...formData, footwearPairing: e.target.value.split(",").map(s => s.trim()) })} style={inputStyle} />
              <input type="text" placeholder="Season (comma separated)" value={formData.season.join(", ")} onChange={e => setFormData({ ...formData, season: e.target.value.split(",").map(s => s.trim()) })} style={inputStyle} />
              <input type="text" placeholder="Accessories (comma separated)" value={formData.accessories.join(", ")} onChange={e => setFormData({ ...formData, accessories: e.target.value.split(",").map(s => s.trim()) })} style={inputStyle} />
              
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "10px" }}>
                <button type="submit" style={submitBtnStyle}>{editing ? "Update" : "Add"}</button>
                <button type="button" style={cancelBtnStyle} onClick={resetForm}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// Styles
const inputStyle = { padding: "8px", border: "1px solid #ccc", borderRadius: "4px", width: "100%" };
const tableStyle = { width: "100%", borderCollapse: "collapse", minWidth: "1000px" };
const theadStyle = { backgroundColor: "#4e73df", color: "#fff" };
const thStyle = { padding: "10px", textAlign: "left", borderBottom: "1px solid #ddd" };
const tdStyle = { padding: "8px", borderBottom: "1px solid #ddd" };
const trStyle = { transition: "background 0.3s", cursor: "pointer" };
const pageBtn = { marginRight: "5px", padding: "5px 10px", border: "none", borderRadius: "4px", cursor: "pointer" };
const actionBtn = { padding: "5px 10px", marginRight: "5px", border: "none", borderRadius: "4px", cursor: "pointer", backgroundColor: "#4e73df", color: "#fff" };
const deleteBtn = { ...actionBtn, backgroundColor: "#e74a3b" };
const addBtn = { padding: "8px 16px", background: "#1cc88a", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" };
const submitBtnStyle = { padding: "8px 16px", background: "#4e73df", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" };
const cancelBtnStyle = { padding: "8px 16px", background: "#888", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" };
const modalOverlay = { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 };
const modalContent = { backgroundColor: "#fff", padding: "20px", borderRadius: "6px", width: "600px", maxHeight: "90vh", overflowY: "auto" };

export default AdminRecommendationDetail;