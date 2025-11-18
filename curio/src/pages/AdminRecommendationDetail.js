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
                    <td style={tdStyle}>{