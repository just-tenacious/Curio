import React, { useRef, useState, useEffect } from "react";
import { Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import jsPDF from "jspdf";
import "jspdf-autotable"; 

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const colors = ["#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0", "#9966FF", "#FF9F40", "#C9CBCF"];

const AdminReports = () => {
  const faceRef = useRef(null);
  const bodyRef = useRef(null);
  const heightRef = useRef(null);
  const totalUsersRef = useRef(null);
  const userStatusRef = useRef(null);

  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("http://localhost:3001/admin-counts"); 
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const result = await response.json();
        if (result.status === "ok") setData(result.counts);
        else throw new Error("Backend returned error status");
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, []);

  const downloadAsPDF = async (ref, filename, title) => {
    if (!ref.current) return;
    const html2canvas = (await import("html2canvas")).default;
    const canvas = await html2canvas(ref.current, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "pt", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    // Add Title and Border
    pdf.setFontSize(20);
    pdf.text(title, pdfWidth / 2, 30, { align: "center" });

    // Add Image
    pdf.addImage(imgData, "PNG", 20, 50, pdfWidth - 40, pdfHeight);

    // Add Data Table instead of Summary
    pdf.setFontSize(12);
    const yStart = pdfHeight + 100;
    pdf.text("Counts Summary:", 20, yStart);

    const tableData = [
      ["Category", "Male", "Female", "Total"],
      ["Registered Users", data.statusCounts?.registered || 0, data.statusCounts?.verified || 0, data.statusCounts?.blocked || 0],
      ["Verified Users", data.statusCounts?.verified || 0, data.statusCounts?.registered || 0, data.statusCounts?.blocked || 0],
      ["Blocked Users", data.statusCounts?.blocked || 0, 0, data.statusCounts?.blocked || 0],
      // Add any other counts here based on your data
    ];

    const tableYPosition = yStart + 20;
    pdf.autoTable({
      head: tableData.slice(0, 1),
      body: tableData.slice(1),
      startY: tableYPosition,
      theme: "grid",
      margin: { horizontal: 10 },
      styles: { fontSize: 10 },
    });

    // Add Page Number
    const pageCount = pdf.internal.pages.length;
    for (let i = 1; i <= pageCount; i++) {
      pdf.setPage(i);
      pdf.text(`Page ${i} of ${pageCount}`, pdfWidth / 2, pdfHeight + 120, { align: "center" });
    }

    pdf.save(`${filename}.pdf`);
  };

  const generateGenderData = (categories, maleCounts, femaleCounts) => ({
    labels: categories,
    datasets: [
      {
        label: "Male",
        data: categories.map((cat) => maleCounts[cat] || 0),
        backgroundColor: colors.slice(0, categories.length),
      },
      {
        label: "Female",
        data: categories.map((cat) => femaleCounts[cat] || 0),
        backgroundColor: colors.slice(categories.length, categories.length * 2),
      },
    ],
  });

  const generateGeneralData = (categories, counts) => ({
    labels: categories,
    datasets: [
      {
        label: "Count",
        data: categories.map((cat) => counts[cat] || 0),
        backgroundColor: colors.slice(0, categories.length),
      },
    ],
  });

  const renderSection = (title, chartGenderData, chartRef, categories, generalCounts, name) => (
    <div style={mainCardStyle} ref={chartRef}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
        <h3 style={{ margin: 0 }}>{title}</h3>
        <button
          style={{
            padding: "6px 14px",
            border: "none",
            borderRadius: "6px",
            background: "#36A2EB",
            color: "#fff",
            cursor: "pointer",
            alignSelf: "flex-start",  // Moves the button to the right
          }}
          onClick={() => downloadAsPDF(chartRef, name, title)}
        >
          Download
        </button>
      </div>
      <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 300px", minWidth: "300px", maxWidth: "40%", height: 300 }}>
          <h4>By Gender</h4>
          <div style={{ height: "250px" }}>
            <Bar data={chartGenderData} options={{ maintainAspectRatio: false }} />
          </div>
        </div>
        <div style={{ flex: "2 1 400px", minWidth: "300px", maxWidth: "60%", height: 300 }}>
          <h4>General</h4>
          <div style={{ height: "250px" }}>
            <Pie data={generateGeneralData(categories, generalCounts)} options={{ maintainAspectRatio: false }} />
          </div>
        </div>
      </div>
    </div>
  );

  const mainCardStyle = {
    background: "#f9f9f9",
    padding: "20px",
    borderRadius: "10px",
    boxShadow: "0 2px 12px rgba(0,0,0,0.1)",
    width: "100%",
    marginBottom: "30px",
    border: "2px solid #ccc", // Add border to sections
  };

  const smallCardStyle = {
    background: "#fff",
    padding: "20px",
    borderRadius: "8px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
    flex: "1",
    minWidth: "300px",
    maxWidth: "48%",
    height: 300,
  };

  if (!data) return <p>Loading data...</p>;

  // Prepare data for charts
  const faceShapes = Object.keys(data.faceCounts || {});
  const bodyTypes = Object.keys(data.bodyCounts || {});
  const heightBuilds = Object.keys(data.heightCounts || {});

  const totalUsersData = {
    labels: ["Total Users"],
    datasets: [
      { label: "Male", data: [data.genderCounts?.male || 0], backgroundColor: "#36A2EB" },
      { label: "Female", data: [data.genderCounts?.female || 0], backgroundColor: "#FF6384" },
    ],
  };

  const userStatusData = {
    labels: ["Registered", "Verified", "Blocked"],
    datasets: [
      {
        label: "Male",
        data: [
          data.statusCounts?.registered || 0,
          data.statusCounts?.verified || 0,
          data.statusCounts?.blocked || 0,
        ],
        backgroundColor: "#36A2EB",
      },
      {
        label: "Female",
        data: [
          data.statusCounts?.registered || 0,
          data.statusCounts?.verified || 0,
          data.statusCounts?.blocked || 0,
        ],
        backgroundColor: "#FF6384",
      },
    ],
  };

  return (
    <div style={{ padding: "20px", marginLeft: "120px" }}>
      <h2 style={{ marginBottom: "20px", textAlign: "center" }}>Admin Reports</h2>

      <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", marginBottom: "30px" }}>
        <div style={smallCardStyle} ref={totalUsersRef}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3>Total Users by Gender</h3>
          </div>
          <div style={{ height: "250px" }}>
            <Bar data={totalUsersData} options={{ maintainAspectRatio: false }} />
          </div>
        </div>

        <div style={smallCardStyle} ref={userStatusRef}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3>User Status by Gender</h3>
          </div>
          <div style={{ height: "250px" }}>
            <Bar data={userStatusData} options={{ maintainAspectRatio: false }} />
          </div>
        </div>
      </div>

      {renderSection(
        "Face Shape Distribution",
        generateGenderData(faceShapes, data.faceCountsMale, data.faceCountsFemale),
        faceRef,
        faceShapes,
        data.faceCounts,
        "face_distribution"
      )}

      {renderSection(
        "Body Type Distribution",
        generateGenderData(bodyTypes, data.bodyCountsMale, data.bodyCountsFemale),
        bodyRef,
        bodyTypes,
        data.bodyCounts,
        "body_distribution"
      )}

      {renderSection(
        "Height & Build Distribution",
        generateGenderData(heightBuilds, data.heightCountsMale, data.heightCountsFemale),
        heightRef,
        heightBuilds,
        data.heightCounts,
        "height_distribution"
      )}
    </div>
  );
};

export default AdminReports;
