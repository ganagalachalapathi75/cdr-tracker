import { useState } from "react";

const BACKEND_URL = "http://localhost:8000";

export default function UploadForm({ deviceId, onUploaded }) {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!deviceId) {
      alert("Please enter Device / Case ID first");
      return;
    }
    if (!file) {
      alert("Select a CSV or Excel file");
      return;
    }

    const formData = new FormData();
    formData.append("device_id", deviceId);
    formData.append("file", file);

    setStatus("Uploading...");

    try {
      const res = await fetch(`${BACKEND_URL}/upload_cdr`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Upload failed");
      }
      setStatus(`Uploaded. Inserted ${data.inserted} points.`);
      if (onUploaded) onUploaded(deviceId);
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="file"
        accept=".csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
        onChange={(e) => setFile(e.target.files[0])}
        style={{ marginBottom: "8px" }}
      />
      <button type="submit">Upload CDR</button>
      <div style={{ marginTop: "4px", fontSize: "0.8rem" }}>{status}</div>
    </form>
  );
}
