import { useState } from "react";

import StudentQRFlow from "./StudentQRFlow";
import NurseDashboard from "./NurseDashboard";
import DoctorDashboard from "./DoctorDashboard";

export default function App() {
  const [screen, setScreen] = useState("student");

  return (
    <>
      <div
        style={{
          position: "fixed",
          top: 10,
          left: 10,
          zIndex: 9999,
          display: "flex",
          gap: "10px",
        }}
      >
        <button onClick={() => setScreen("student")}>
          Student Flow
        </button>

        <button onClick={() => setScreen("nurse")}>
          Nurse Dashboard
        </button>

        <button onClick={() => setScreen("doctor")}>
          Doctor Dashboard
        </button>
      </div>

      {screen === "student" && <StudentQRFlow />}
      {screen === "nurse" && <NurseDashboard />}
      {screen === "doctor" && <DoctorDashboard />}
    </>
  );
}