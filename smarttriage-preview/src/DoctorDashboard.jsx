import { useState } from "react";
import {
  Hospital,
  CheckCircle2,
  Stethoscope,
  Hourglass,
  ClipboardList,
  CircleUser,
  Printer,
  HeartPulse,
  Wind,
  Thermometer,
  Activity,
  TriangleAlert,
  Circle,
  Bot,
  ChevronRight,
} from "lucide-react";

const C = {
  bg: "#F7F5F0",
  surface: "#FFFFFF",
  border: "#E4E1D8",
  borderStrong: "#CFCABA",
  primary: "#1B4F72",
  primaryDark: "#143D5A",
  accent: "#2E6DA4",
  accentLight: "#E8EEF4",
  warn: "#B8722E",
  warnLight: "#FCF3E2",
  critical: "#D64545",
  criticalLight: "#FBEAEA",
  text: "#1A1A1A",
  textMid: "#5C5C58",
  textLight: "#8A8780",
  purple: "#3D4A9E",
  purpleLight: "#EFF1FB",
  teal: "#2E6DA4",
  tealLight: "#E8EEF4",
};

const PATIENTS = [
  {
    id: "P-001", name: "Ama Boateng", age: 21, gender: "Female",
    studentId: "10234567", queue: "A-012", urgency: "critical",
    symptoms: ["Chest pain", "Difficulty breathing", "Dizziness / Fainting"],
    duration: "Just started (< 1 hour)", severity: 5,
    arrivalTime: "9:04 AM", nurseCleared: "9:21 AM",
    vitals: { bp: "142/94 mmHg", o2: "94%", temp: "37.2°C", pulse: "108 bpm" },
    nurseNotes: "Patient appears pale and anxious. Reported brief loss of consciousness earlier this morning. No known allergies. No current medications.",
    aiNote: "High-priority symptom cluster: chest pain + dyspnea + syncope. Differential includes acute coronary syndrome, pulmonary embolism, or severe anxiety/panic attack. Recommend 12-lead ECG, troponin level, and chest X-ray before ruling out cardiac cause.",
    aiDiff: ["Acute Coronary Syndrome", "Pulmonary Embolism", "Panic Disorder"],
    status: "ready",
  },
  {
    id: "P-002", name: "Kwame Asante", age: 20, gender: "Male",
    studentId: "10198234", queue: "B-031", urgency: "moderate",
    symptoms: ["Fever", "Nausea", "Stomach pain"],
    duration: "Since yesterday", severity: 3,
    arrivalTime: "9:11 AM", nurseCleared: "9:28 AM",
    vitals: { bp: "118/76 mmHg", o2: "98%", temp: "38.6°C", pulse: "92 bpm" },
    nurseNotes: "Temp elevated. Patient has not eaten since yesterday. Slightly dehydrated. No known allergies.",
    aiNote: "Fever with GI symptoms. Tropical context warrants malaria screen. Also consider typhoid, acute gastroenteritis. Stool test and malaria RDT recommended.",
    aiDiff: ["Malaria", "Typhoid Fever", "Gastroenteritis"],
    status: "ready",
  },
  {
    id: "P-003", name: "Abena Owusu", age: 22, gender: "Female",
    studentId: "10876512", queue: "B-032", urgency: "moderate",
    symptoms: ["Headache", "Fever", "Sore throat / Cough"],
    duration: "2–3 days", severity: 3,
    arrivalTime: "9:18 AM", nurseCleared: "9:31 AM",
    vitals: { bp: "110/72 mmHg", o2: "99%", temp: "38.1°C", pulse: "88 bpm" },
    nurseNotes: "Student has exams tomorrow. Anxious. Throat slightly inflamed on visual check.",
    aiNote: "Presentation consistent with upper respiratory tract infection. Rule out strep throat and early malaria. Paracetamol and hydration likely sufficient pending test results.",
    aiDiff: ["Upper Respiratory Infection", "Strep Throat", "Malaria (early)"],
    status: "in-consult",
  },
  {
    id: "P-004", name: "Yaw Mensah", age: 19, gender: "Male",
    studentId: "10654321", queue: "C-047", urgency: "mild",
    symptoms: ["Headache", "Sore throat"],
    duration: "A few hours", severity: 2,
    arrivalTime: "9:22 AM", nurseCleared: null,
    vitals: null,
    nurseNotes: "",
    aiNote: "Mild symptom load. Likely tension headache or early-stage common cold. Routine assessment. Low priority.",
    aiDiff: ["Tension Headache", "Common Cold"],
    status: "waiting-nurse",
  },
];

const URGENCY_CONFIG = {
  critical: { label: "Critical", color: C.critical, bg: C.criticalLight, dot: "#D64545" },
  moderate: { label: "Moderate", color: C.warn, bg: C.warnLight, dot: "#B8722E" },
  mild: { label: "Mild", color: C.accent, bg: C.accentLight, dot: "#2E6DA4" },
};

const STATUS_CONFIG = {
  ready: { label: "Ready for consult", color: C.accent, bg: C.accentLight },
  "in-consult": { label: "In consultation", color: C.teal, bg: C.tealLight },
  "waiting-nurse": { label: "Awaiting nurse", color: C.textLight, bg: C.bg },
};

const VITALS_DISPLAY = [
  { key: "bp", label: "Blood pressure", Icon: HeartPulse, flagWhen: (u) => u === "critical" },
  { key: "o2", label: "O₂ saturation", Icon: Wind, flagWhen: (u) => u === "critical" },
  { key: "temp", label: "Temperature", Icon: Thermometer, flagWhen: (u) => u !== "mild" },
  { key: "pulse", label: "Pulse rate", Icon: Activity, flagWhen: () => false },
];

export default function DoctorDashboard() {
  const [selected, setSelected] = useState("P-001");
  const [tab, setTab] = useState("overview");
  const [diagnosis, setDiagnosis] = useState("");
  const [prescription, setPrescription] = useState("");
  const [followUp, setFollowUp] = useState("");
  const [completed, setCompleted] = useState([]);

  const patient = PATIENTS.find((p) => p.id === selected);
  const urg = patient ? URGENCY_CONFIG[patient.urgency] : null;
  const stat = patient ? STATUS_CONFIG[patient.status] : null;

  const readyCount = PATIENTS.filter((p) => p.status === "ready").length;
  const consultCount = PATIENTS.filter((p) => p.status === "in-consult").length;

  const markComplete = () => setCompleted((prev) => (prev.includes(patient.id) ? prev : [...prev, patient.id]));

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif", color: C.text }}>
      {/* Top Nav */}
      <div style={{ background: C.primaryDark, padding: "0 28px", display: "flex", alignItems: "center", height: 56, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              background: C.accent,
              borderRadius: 8,
              width: 30,
              height: 30,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Hospital size={16} color="white" />
          </div>
          <span style={{ color: "#fff", fontWeight: 700, fontSize: 16, letterSpacing: "-0.02em" }}>SmartTriage</span>
          <span style={{ color: "rgba(255,255,255,0.35)", fontSize: 14, margin: "0 4px" }}>·</span>
          <span style={{ color: "rgba(255,255,255,0.6)", fontSize: 14 }}>Doctor's console</span>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: C.accent }} />
            <span style={{ color: "rgba(255,255,255,0.7)", fontSize: 13 }}>Live · {readyCount} ready</span>
          </div>
          <div
            style={{
              background: "rgba(255,255,255,0.1)",
              borderRadius: 20,
              padding: "4px 14px",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <CircleUser size={16} color="#fff" />
            <span style={{ color: "#fff", fontSize: 13, fontWeight: 600 }}>Dr. Osei</span>
          </div>
          <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>9:34 AM</span>
        </div>
      </div>

      {/* Stats Strip */}
      <div style={{ background: C.primary, padding: "10px 28px", display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
        {[
          { label: "Ready for consult", value: readyCount, color: "#8FC0E8", Icon: CheckCircle2 },
          { label: "In consultation", value: consultCount, color: "#B8CBDE", Icon: Stethoscope },
          { label: "Awaiting nurse", value: 1, color: "#C9C4B6", Icon: Hourglass },
          { label: "Seen today", value: 14, color: "#fff", Icon: ClipboardList },
        ].map((s) => {
          const Icon = s.Icon;
          return (
            <div
              key={s.label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                background: "rgba(255,255,255,0.08)",
                borderRadius: 10,
                padding: "7px 14px",
              }}
            >
              <Icon size={16} color={s.color} />
              <span style={{ color: s.color, fontWeight: 700, fontSize: 18 }}>{s.value}</span>
              <span style={{ color: "rgba(255,255,255,0.55)", fontSize: 12 }}>{s.label}</span>
            </div>
          );
        })}
      </div>

      {/* Main Layout */}
      <div style={{ display: "flex", height: "calc(100vh - 116px)" }}>
        {/* Left Sidebar — Patient List */}
        <div style={{ width: 300, background: C.surface, borderRight: `1px solid ${C.border}`, overflowY: "auto" }}>
          <div style={{ padding: "14px 16px", borderBottom: `1px solid ${C.border}` }}>
            <div
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: C.textLight,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
              }}
            >
              Patient queue
            </div>
            <div style={{ fontSize: 12, color: C.textMid, marginTop: 4 }}>Sorted by urgency · AI pre-assessed</div>
          </div>

          {PATIENTS.map((p) => {
            const u = URGENCY_CONFIG[p.urgency];
            const s = STATUS_CONFIG[p.status];
            const isSelected = selected === p.id;
            const isDone = completed.includes(p.id);
            return (
              <div
                key={p.id}
                onClick={() => setSelected(p.id)}
                style={{
                  padding: "14px 16px",
                  borderBottom: `1px solid ${C.border}`,
                  background: isSelected ? C.accentLight : isDone ? C.bg : C.surface,
                  borderLeft: `4px solid ${isSelected ? C.primary : isDone ? C.accent : u.dot}`,
                  cursor: "pointer",
                  transition: "background 0.15s",
                  opacity: isDone ? 0.6 : 1,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}>
                      {p.name}
                      {isDone && (
                        <span style={{ fontSize: 11, color: C.accent, display: "flex", alignItems: "center", gap: 3 }}>
                          <CheckCircle2 size={12} /> Done
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 11, color: C.textLight, marginTop: 2 }}>
                      {p.age}y · {p.gender} · {p.queue}
                    </div>
                  </div>
                  <span
                    style={{
                      background: u.bg,
                      color: u.color,
                      fontSize: 10,
                      fontWeight: 700,
                      padding: "2px 8px",
                      borderRadius: 10,
                      textTransform: "uppercase",
                    }}
                  >
                    {u.label}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 11, background: s.bg, color: s.color, padding: "2px 8px", borderRadius: 8, fontWeight: 600 }}>
                    {s.label}
                  </span>
                  <span style={{ fontSize: 11, color: C.textLight }}>{p.arrivalTime}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Main — Patient Detail */}
        {patient && (
          <div style={{ flex: 1, overflowY: "auto", padding: 24 }}>
            {/* Patient Header Card */}
            <div style={{ background: C.surface, borderRadius: 16, border: `1px solid ${C.border}`, padding: 20, marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14 }}>
                <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: "50%",
                      background: urg.bg,
                      border: `3px solid ${urg.color}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <CircleUser size={28} color={urg.color} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 22, letterSpacing: "-0.02em" }}>{patient.name}</div>
                    <div style={{ fontSize: 13, color: C.textLight, marginTop: 3 }}>
                      {patient.age} years · {patient.gender} · ID: {patient.studentId} · Queue: {patient.queue}
                    </div>
                    <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                      <span
                        style={{
                          background: urg.bg,
                          color: urg.color,
                          fontSize: 12,
                          fontWeight: 700,
                          padding: "4px 12px",
                          borderRadius: 12,
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                        }}
                      >
                        <Circle size={8} fill={urg.color} color={urg.color} /> {urg.label} priority
                      </span>
                      <span style={{ background: stat.bg, color: stat.color, fontSize: 12, fontWeight: 600, padding: "4px 12px", borderRadius: 12 }}>
                        {stat.label}
                      </span>
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    style={{
                      background: C.bg,
                      color: C.textMid,
                      border: `1.5px solid ${C.border}`,
                      borderRadius: 10,
                      padding: "10px 18px",
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <Printer size={15} /> Print summary
                  </button>
                  <button
                    onClick={markComplete}
                    style={{
                      background: C.accent,
                      color: "#fff",
                      border: "none",
                      borderRadius: 10,
                      padding: "10px 20px",
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <CheckCircle2 size={15} /> Mark complete
                  </button>
                </div>
              </div>
            </div>

            {/* Vitals Row */}
            {patient.vitals && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 16 }}>
                {VITALS_DISPLAY.map((v) => {
                  const flagged = v.flagWhen(patient.urgency);
                  const VIcon = v.Icon;
                  return (
                    <div
                      key={v.key}
                      style={{
                        background: flagged ? C.criticalLight : C.surface,
                        border: `1.5px solid ${flagged ? C.critical : C.border}`,
                        borderRadius: 14,
                        padding: "14px 16px",
                        textAlign: "center",
                      }}
                    >
                      <VIcon size={22} color={flagged ? C.critical : C.primary} style={{ marginBottom: 6 }} />
                      <div style={{ fontSize: 16, fontWeight: 700, color: flagged ? C.critical : C.text }}>{patient.vitals[v.key]}</div>
                      <div style={{ fontSize: 11, color: C.textLight, marginTop: 4 }}>{v.label}</div>
                      {flagged && (
                        <div
                          style={{
                            fontSize: 10,
                            color: C.critical,
                            fontWeight: 600,
                            marginTop: 4,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 3,
                          }}
                        >
                          <TriangleAlert size={11} /> Abnormal
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {!patient.vitals && (
              <div
                style={{
                  background: C.warnLight,
                  border: `1.5px solid ${C.warn}`,
                  borderRadius: 12,
                  padding: "12px 16px",
                  marginBottom: 16,
                  display: "flex",
                  gap: 10,
                  alignItems: "center",
                }}
              >
                <Hourglass size={18} color={C.warn} />
                <span style={{ fontSize: 14, color: C.warn, fontWeight: 600 }}>Nurse assessment not yet complete — vitals pending</span>
              </div>
            )}

            {/* Tabs */}
            <div style={{ display: "flex", gap: 0, marginBottom: 16, background: C.surface, borderRadius: 12, border: `1px solid ${C.border}`, padding: 4, flexWrap: "wrap" }}>
              {[
                { key: "overview", label: "Triage result" },
                { key: "symptoms", label: "Symptoms" },
                { key: "nurse", label: "Nurse notes" },
                { key: "prescription", label: "Prescription" },
              ].map((t) => (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  style={{
                    flex: 1,
                    minWidth: 110,
                    padding: "10px 0",
                    borderRadius: 10,
                    border: "none",
                    background: tab === t.key ? C.primary : "transparent",
                    color: tab === t.key ? "#fff" : C.textMid,
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Tab: Triage Result */}
            {tab === "overview" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ background: C.purpleLight, border: `2px solid ${C.purple}`, borderRadius: 14, padding: "16px 20px" }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 10 }}>
                    <Bot size={20} color={C.purple} />
                    <div style={{ fontSize: 12, fontWeight: 600, color: C.purple, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                      Triage result
                    </div>
                  </div>
                  <div style={{ fontSize: 15, color: C.text, lineHeight: 1.7 }}>{patient.aiNote}</div>
                </div>

                <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 20px" }}>
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: C.textLight,
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      marginBottom: 12,
                    }}
                  >
                    Differential diagnoses (AI suggested)
                  </div>
                  {patient.aiDiff.map((d, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: `1px solid ${C.border}` }}>
                      <div
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: 8,
                          background: i === 0 ? urg.bg : C.bg,
                          border: `1.5px solid ${i === 0 ? urg.color : C.border}`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 12,
                          fontWeight: 700,
                          color: i === 0 ? urg.color : C.textLight,
                          flexShrink: 0,
                        }}
                      >
                        {i + 1}
                      </div>
                      <span style={{ fontSize: 14, fontWeight: i === 0 ? 600 : 400, color: C.text }}>{d}</span>
                      {i === 0 && (
                        <span style={{ marginLeft: "auto", fontSize: 11, background: urg.bg, color: urg.color, padding: "2px 8px", borderRadius: 8, fontWeight: 600 }}>
                          Most likely
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab: Symptoms */}
            {tab === "symptoms" && (
              <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20 }}>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: C.textLight,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    marginBottom: 14,
                  }}
                >
                  Patient-reported symptoms
                </div>
                {patient.symptoms.map((s, i) => (
                  <div key={i} style={{ display: "flex", gap: 12, padding: "12px 0", borderBottom: `1px solid ${C.border}`, alignItems: "center" }}>
                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: urg.dot, flexShrink: 0 }} />
                    <span style={{ fontSize: 15, color: C.text }}>{s}</span>
                  </div>
                ))}
                <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div style={{ background: C.bg, borderRadius: 10, padding: 14 }}>
                    <div style={{ fontSize: 12, color: C.textLight, marginBottom: 4 }}>Duration</div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: C.text }}>{patient.duration}</div>
                  </div>
                  <div style={{ background: C.bg, borderRadius: 10, padding: 14 }}>
                    <div style={{ fontSize: 12, color: C.textLight, marginBottom: 4 }}>Severity (self-reported)</div>
                    <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <div key={n} style={{ width: 24, height: 8, borderRadius: 4, background: n <= patient.severity ? urg.dot : C.border }} />
                      ))}
                      <span style={{ fontSize: 13, color: C.textMid, marginLeft: 6, fontWeight: 600 }}>{patient.severity}/5</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Nurse Notes */}
            {tab === "nurse" && (
              <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20 }}>
                <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 14 }}>
                  <CircleUser size={20} color={C.textMid} />
                  <div style={{ fontSize: 12, fontWeight: 600, color: C.textLight, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    Nurse assessment notes
                  </div>
                  {patient.nurseCleared && (
                    <span style={{ marginLeft: "auto", fontSize: 12, color: C.accent, fontWeight: 600 }}>Cleared {patient.nurseCleared}</span>
                  )}
                </div>
                {patient.nurseNotes ? (
                  <div style={{ fontSize: 15, color: C.text, lineHeight: 1.8, background: C.bg, borderRadius: 10, padding: 16 }}>
                    {patient.nurseNotes}
                  </div>
                ) : (
                  <div style={{ fontSize: 14, color: C.textLight, fontStyle: "italic" }}>
                    No nurse notes yet — patient still awaiting assessment.
                  </div>
                )}
              </div>
            )}

            {/* Tab: Prescription */}
            {tab === "prescription" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20 }}>
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: C.textLight,
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      marginBottom: 12,
                    }}
                  >
                    Diagnosis
                  </div>
                  <textarea
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    placeholder="Enter confirmed diagnosis..."
                    rows={3}
                    style={{
                      width: "100%",
                      padding: "12px 14px",
                      borderRadius: 10,
                      border: `1.5px solid ${C.border}`,
                      fontSize: 14,
                      outline: "none",
                      resize: "none",
                      boxSizing: "border-box",
                      fontFamily: "inherit",
                      color: C.text,
                    }}
                  />
                </div>
                <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20 }}>
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: C.textLight,
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      marginBottom: 12,
                    }}
                  >
                    Prescription & treatment
                  </div>
                  <textarea
                    value={prescription}
                    onChange={(e) => setPrescription(e.target.value)}
                    placeholder="Enter medications, dosages, and instructions..."
                    rows={4}
                    style={{
                      width: "100%",
                      padding: "12px 14px",
                      borderRadius: 10,
                      border: `1.5px solid ${C.border}`,
                      fontSize: 14,
                      outline: "none",
                      resize: "none",
                      boxSizing: "border-box",
                      fontFamily: "inherit",
                      color: C.text,
                    }}
                  />
                </div>
                <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20 }}>
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: C.textLight,
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      marginBottom: 12,
                    }}
                  >
                    Follow-up instructions
                  </div>
                  <textarea
                    value={followUp}
                    onChange={(e) => setFollowUp(e.target.value)}
                    placeholder="Return if symptoms worsen, rest for 2 days, etc..."
                    rows={3}
                    style={{
                      width: "100%",
                      padding: "12px 14px",
                      borderRadius: 10,
                      border: `1.5px solid ${C.border}`,
                      fontSize: 14,
                      outline: "none",
                      resize: "none",
                      boxSizing: "border-box",
                      fontFamily: "inherit",
                      color: C.text,
                    }}
                  />
                </div>
                <div style={{ display: "flex", gap: 12 }}>
                  <button
                    style={{
                      flex: 1,
                      background: C.bg,
                      color: C.textMid,
                      border: `1.5px solid ${C.border}`,
                      borderRadius: 12,
                      padding: "14px 0",
                      fontSize: 14,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Save draft
                  </button>
                  <button
                    onClick={markComplete}
                    style={{
                      flex: 2,
                      background: C.accent,
                      color: "#fff",
                      border: "none",
                      borderRadius: 12,
                      padding: "14px 0",
                      fontSize: 14,
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                    }}
                  >
                    Finalise & close case <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}