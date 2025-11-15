import { useState } from "react";
import UploadForm from "./components/UploadForm.jsx";
import TrackMap from "./components/TrackMap.jsx";

function App() {
  const [deviceId, setDeviceId] = useState("");
  const [activeDeviceId, setActiveDeviceId] = useState("");

  const handleUploaded = (id) => {
    setActiveDeviceId(id);
  };

  return (
    <div style={{ display: "flex", height: "100vh" }}>
      <div
        style={{
          width: "350px",
          padding: "1rem",
          borderRight: "1px solid #ddd",
          boxSizing: "border-box",
        }}
      >
        <h2>CDR Tracker</h2>
        <label>
          Device / Case ID:
          <input
            type="text"
            value={deviceId}
            onChange={(e) => setDeviceId(e.target.value)}
            style={{ width: "100%", marginTop: "4px", marginBottom: "8px" }}
          />
        </label>

        <UploadForm deviceId={deviceId} onUploaded={handleUploaded} />

        <button
          onClick={() => setActiveDeviceId(deviceId)}
          style={{ marginTop: "12px" }}
          disabled={!deviceId}
        >
          Load Track
        </button>

        <p style={{ marginTop: "8px", fontSize: "0.85rem", color: "#555" }}>
          CSV/Excel columns required: <b>timestamp, mcc, mnc, lac, cell_id</b>
        </p>
      </div>

      <div style={{ flex: 1 }}>
        {activeDeviceId ? (
          <TrackMap deviceId={activeDeviceId} />
        ) : (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              color: "#777",
            }}
          >
            No device selected. Upload CDR and click "Load Track".
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
