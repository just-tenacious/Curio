// import React, { useEffect, useState } from "react";
// import AdminNavbar from "../components/AdminNavbar";
// import axios from "axios";
// import "../styles/AdminDashboard.css";

// const AdminUsers = () => {
//   const [users, setUsers] = useState([]);
//   const [sidebarOpen, setSidebarOpen] = useState(true);
//   const [search, setSearch] = useState("");
//   const [currentPage, setCurrentPage] = useState(1);
//   const [rowsPerPage] = useState(5);

//   // Fetch users
//   const fetchUsers = async () => {
//     try {
//       const token = localStorage.getItem("token");
//       const res = await axios.get("http://localhost:3001/users", {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       if (res.data.status === "ok") setUsers(res.data.users);
//     } catch (err) {
//       console.error("Error fetching users:", err);
//     }
//   };

//   useEffect(() => {
//     fetchUsers();
//   }, []);

//   // Delete user
//   const handleDelete = async (id) => {
//     if (!window.confirm("Are you sure you want to delete this user?")) return;
//     try {
//       const token = localStorage.getItem("token");
//       await axios.delete(`http://localhost:3001/users/${id}`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       setUsers((prev) => prev.filter((user) => user._id !== id));
//     } catch (err) {
//       console.error("Error deleting user:", err);
//     }
//   };

//   // Edit user - simple prompt for demo
//   const handleEdit = async (id) => {
//     const user = users.find((u) => u._id === id);
//     const newName = window.prompt("Enter new username:", user.username);
//     if (!newName) return;

//     try {
//       const token = localStorage.getItem("token");
//       await axios.put(
//         `http://localhost:3001/users/${id}`,
//         { username: newName },
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       setUsers((prev) =>
//         prev.map((u) => (u._id === id ? { ...u, username: newName } : u))
//       );
//     } catch (err) {
//       console.error("Error editing user:", err);
//     }
//   };

//   // Search filter
//   const filteredUsers = users.filter(
//     (u) =>
//       u.username.toLowerCase().includes(search.toLowerCase()) ||
//       u.email.toLowerCase().includes(search.toLowerCase())
//   );

//   // Pagination
//   const indexOfLast = currentPage * rowsPerPage;
//   const indexOfFirst = indexOfLast - rowsPerPage;
//   const currentUsers = filteredUsers.slice(indexOfFirst, indexOfLast);
//   const totalPages = Math.ceil(filteredUsers.length / rowsPerPage);

//   return (
//     <div className="admin-dashboard">
//       <AdminNavbar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

//       <div
//         className="admin-main"
//         style={{
//           marginLeft: sidebarOpen ? "220px" : "60px",
//           transition: "margin-left 0.3s ease",
//         }}
//       >
//         <h2>User Management</h2>

//         {/* Search */}
//         <input
//           type="text"
//           placeholder="Search users..."
//           value={search}
//           onChange={(e) => setSearch(e.target.value)}
//           style={{ margin: "15px 0", padding: "8px", width: "300px", borderRadius: "6px", border: "1px solid #ccc" }}
//         />

//         {/* User Table */}
//         <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "10px" }}>
//           <thead>
//             <tr style={{ background: "#4e73df", color: "#fff" }}>
//               <th style={{ padding: "10px", textAlign: "left" }}>Username</th>
//               <th style={{ padding: "10px", textAlign: "left" }}>Email</th>
//               <th style={{ padding: "10px", textAlign: "center" }}>Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {currentUsers.map((user) => (
//               <tr key={user._id} style={{ borderBottom: "1px solid #ddd" }}>
//                 <td style={{ padding: "10px" }}>{user.username}</td>
//                 <td style={{ padding: "10px" }}>{user.email}</td>
//                 <td style={{ padding: "10px", textAlign: "center" }}>
//                   <button
//                     onClick={() => handleEdit(user._id)}
//                     style={{ marginRight: "10px", padding: "5px 10px", cursor: "pointer" }}
//                   >
//                     Edit
//                   </button>
//                   <button
//                     onClick={() => handleDelete(user._id)}
//                     style={{ padding: "5px 10px", cursor: "pointer" }}
//                   >
//                     Delete
//                   </button>
//                 </td>
//               </tr>
//             ))}
//             {currentUsers.length === 0 && (
//               <tr>
//                 <td colSpan={3} style={{ padding: "10px", textAlign: "center" }}>
//                   No users found
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>

//         {/* Pagination */}
//         <div style={{ marginTop: "15px", display: "flex", justifyContent: "center", gap: "10px" }}>
//           <button
//             onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
//             disabled={currentPage === 1}
//           >
//             Prev
//           </button>
//           <span>
//             Page {currentPage} / {totalPages}
//           </span>
//           <button
//             onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
//             disabled={currentPage === totalPages || totalPages === 0}
//           >
//             Next
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AdminUsers;

import React, { useEffect, useState } from "react";
import AdminNavbar from "../components/AdminNavbar";
import axios from "axios";
import "../styles/AdminDashboard.css";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(5);

  // Fetch users
  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:3001/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.status === "ok") setUsers(res.data.users);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Delete user
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:3001/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers((prev) => prev.filter((user) => user._id !== id));
    } catch (err) {
      console.error("Error deleting user:", err);
    }
  };

  // Edit user - simple prompt for demo
  const handleEdit = async (id) => {
    const user = users.find((u) => u._id === id);
    const newName = window.prompt("Enter new username:", user.username);
    if (!newName) return;

    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:3001/users/${id}`,
        { username: newName },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setUsers((prev) =>
        prev.map((u) => (u._id === id ? { ...u, username: newName } : u))
      );
    } catch (err) {
      console.error("Error editing user:", err);
    }
  };

  // Search filter
  const filteredUsers = users.filter(
    (u) =>
      u.username.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  // Pagination
  const indexOfLast = currentPage * rowsPerPage;
  const indexOfFirst = indexOfLast - rowsPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredUsers.length / rowsPerPage);

  return (
    <div className="admin-dashboard">
      <AdminNavbar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      <div
        className="admin-main"
        style={{
          marginLeft: sidebarOpen ? "220px" : "60px",
          transition: "margin-left 0.3s ease",
        }}
      >
        <h2>User Management</h2>

        {/* Search */}
        <input
          type="text"
          placeholder="Search users..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ margin: "15px 0", padding: "8px", width: "300px", borderRadius: "6px", border: "1px solid #ccc" }}
        />

        {/* User Table */}
        <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "10px" }}>
          <thead>
            <tr style={{ background: "#4e73df", color: "#fff" }}>
              <th style={{ padding: "10px", textAlign: "left" }}>Username</th>
              <th style={{ padding: "10px", textAlign: "left" }}>Email</th>
              <th style={{ padding: "10px", textAlign: "center" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentUsers.map((user) => (
              <tr key={user._id} style={{ borderBottom: "1px solid #ddd" }}>
                <td style={{ padding: "10px" }}>{user.username}</td>
                <td style={{ padding: "10px" }}>{user.email}</td>
                <td style={{ padding: "10px", textAlign: "center" }}>
                  <button
                    onClick={() => handleEdit(user._id)}
                    style={{ marginRight: "10px", padding: "5px 10px", cursor: "pointer" }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(user._id)}
                    style={{ padding: "5px 10px", cursor: "pointer" }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {currentUsers.length === 0 && (
              <tr>
                <td colSpan={3} style={{ padding: "10px", textAlign: "center" }}>
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Pagination */}
        <div style={{ marginTop: "15px", display: "flex", justifyContent: "center", gap: "10px" }}>
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
          >
            Prev
          </button>
          <span>
            Page {currentPage} / {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages || totalPages === 0}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminUsers;
