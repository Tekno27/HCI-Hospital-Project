import { useState } from "react";
import {
  Hospital,
  Hourglass,
  AlertCircle,
  Stethoscope,
  CheckCircle2,
  Siren,
  CircleUser,
  ChevronRight,
  HeartPulse,
  Wind,
  Thermometer,
  Activity,
  FlaskConical,
  Circle,
  Bot,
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
};

const PATIENTS = [
  {
    id: "P-001", name: "Ama Boateng", studentId: "10234567", queue: "A-012",
    urgency: "critical", symptoms: ["Chest pain", "Difficulty breathing", "Dizziness"],
    duration: "Just started", severity: 5, arrivalTime: "9:04 AM",
    notes: "Patient reported brief loss of consciousness this morning.",
    vitalsNeeded: ["BP", "O2 Sat", "ECG"],
    aiNote: "Symptom cluster suggests possible cardiac event. Immediate physician review recommended.",
  },
  {
    id: "P-002", name: "Kwame Asante", studentId: "10198234", queue: "B-031",
    urgency: "moderate", symptoms: ["Fever", "Nausea", "Stomach pain"],
    duration: "Since yesterday", severity: 3, arrivalTime: "9:11 AM",
    notes: "",
    vitalsNeeded: ["Temp", "BP"],
    aiNote: "Symptoms consistent with gastroenteritis or typhoid. Recommend temperature check and fluid assessment.",
  },
  {
    id: "P-003", name: "Abena Owusu", studentId: "10876512", queue: "B-032",
    urgency: "moderate", symptoms: ["Headache", "Fever", "Sore throat"],
    duration: "2–3 days", severity: 3, arrivalTime: "9:18 AM",
    notes: "Has exam tomorrow, very anxious.",
    vitalsNeeded: ["Temp"],
    aiNote: "Likely upper respiratory infection. Assess for malaria given fever pattern.",
  },
  {
    id: "P-004", name: "Yaw Mensah", studentId: "10654321", queue: "C-047",
    urgency: "mild", symptoms: ["Headache", "Sore throat"],
    duration: "A few hours", severity: 2, arrivalTime: "9:22 AM",
    notes: "",
    vitalsNeeded: [],
    aiNote: "Mild presentation. Likely tension headache or early-stage cold. Routine assessment.",
  },
  {
    id: "P-005", name: "Efua Darko", studentId: "10543219", queue: "C-048",
    urgency: "mild", symptoms: ["Injury / Wound"],
    duration: "Just started", severity: 2, arrivalTime: "9:29 AM",
    notes: "Cut on left hand from broken glass.",
    vitalsNeeded: [],
    aiNote: "Physical injury, non-life-threatening. Clean and dress wound. Check tetanus status.",
  },
];

const URGENCY_CONFIG = {
  critical: { label: "Critical", color: C.critical, bg: C.criticalLight, dot: "#D64545", order: 0 },
  moderate: { label: "Moderate", color: C.warn, bg: C.warnLight, dot: "#B8722E", order: 1 },
  mild: { label: "Mild", color: C.accent, bg: C.accentLight, dot: "#2E6DA4", order: 2 },
};

const STATS = [
  { label: "Waiting", value: 5, Icon: Hourglass, color: C.primary },
  { label: "Critical", value: 1, Icon: AlertCircle, color: C.critical },
  { label: "In progress", value: 2, Icon: Stethoscope, color: C.warn },
  { label: "Seen today", value: 14, Icon: CheckCircle2, color: C.accent },
];

const VITALS_META = {
  BP: { label: "Blood pressure", Icon: HeartPulse },
  "O2 Sat": { label: "Oxygen saturation", Icon: Wind },
  Temp: { label: "Temperature", Icon: Thermometer },
  ECG: { label: "Electrocardiogram", Icon: Activity },
};

export default function NurseDashboard() {
  const [selected, setSelected] = useState("P-001");
  const [filter, setFilter] = useState("all");
  const [calledIn, setCalledIn] = useState([]);
  const [tab, setTab] = useState("queue");

  const patient = PATIENTS.find((p) => p.id === selected);
  const urg = patient ? URGENCY_CONFIG[patient.urgency] : null;

  const filtered = PATIENTS
    .filter((p) => filter === "all" || p.urgency === filter)
    .sort((a, b) => URGENCY_CONFIG[a.urgency].order - URGENCY_CONFIG[b.urgency].order);

  const toggleCalledIn = (id) =>
    setCalledIn((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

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
          <span style={{ color: "rgba(255,255,255,0.6)", fontSize: 14 }}>Nurse station</span>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: C.accent }} />
            <span style={{ color: "rgba(255,255,255,0.7)", fontSize: 13 }}>Live</span>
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
            <span style={{ color: "#fff", fontSize: 13, fontWeight: 600 }}>Nurse Adjoa</span>
          </div>
          <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>9:34 AM</span>
        </div>
      </div>

      {/* Stats Bar */}
      <div style={{ background: C.primary, padding: "12px 28px", display: "flex", gap: 20, flexWrap: "wrap" }}>
        {STATS.map((s) => {
          const Icon = s.Icon;
          return (
            <div
              key={s.label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                background: "rgba(255,255,255,0.1)",
                borderRadius: 10,
                padding: "8px 16px",
              }}
            >
              <Icon size={18} color="#fff" />
              <div>
                <div style={{ color: "#fff", fontWeight: 700, fontSize: 20, lineHeight: 1 }}>{s.value}</div>
                <div style={{ color: "rgba(255,255,255,0.6)", fontSize: 11, marginTop: 2 }}>{s.label}</div>
              </div>
            </div>
          );
        })}
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center" }}>
          <div
            style={{
              background: C.criticalLight,
              border: `1.5px solid ${C.critical}`,
              borderRadius: 10,
              padding: "8px 16px",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <Siren size={16} color={C.critical} />
            <span style={{ fontSize: 13, fontWeight: 700, color: C.critical }}>1 critical patient waiting</span>
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div style={{ display: "flex", height: "calc(100vh - 120px)" }}>
        {/* Left — Patient Queue */}
        <div style={{ width: 320, background: C.surface, borderRight: `1px solid ${C.border}`, display: "flex", flexDirection: "column" }}>
          {/* Filter */}
          <div style={{ padding: "14px 16px", borderBottom: `1px solid ${C.border}` }}>
            <div
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: C.textLight,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                marginBottom: 10,
              }}
            >
              Filter by urgency
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {["all", "critical", "moderate", "mild"].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  style={{
                    flex: 1,
                    padding: "6px 0",
                    borderRadius: 8,
                    border: "none",
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: "pointer",
                    textTransform: "capitalize",
                    background:
                      filter === f
                        ? f === "all"
                          ? C.primary
                          : f === "critical"
                          ? C.critical
                          : f === "moderate"
                          ? C.warn
                          : C.accent
                        : C.bg,
                    color: filter === f ? "#fff" : C.textMid,
                    transition: "all 0.2s",
                  }}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Patient List */}
          <div style={{ flex: 1, overflowY: "auto" }}>
            {filtered.map((p) => {
              const u = URGENCY_CONFIG[p.urgency];
              const isSelected = selected === p.id;
              const isCalled = calledIn.includes(p.id);
              return (
                <div
                  key={p.id}
                  onClick={() => setSelected(p.id)}
                  style={{
                    padding: "14px 16px",
                    borderBottom: `1px solid ${C.border}`,
                    background: isSelected ? C.accentLight : C.surface,
                    borderLeft: `4px solid ${isSelected ? C.primary : u.dot}`,
                    cursor: "pointer",
                    transition: "background 0.15s",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{p.name}</div>
                      <div style={{ fontSize: 12, color: C.textLight, marginTop: 2 }}>
                        {p.studentId} · {p.arrivalTime}
                      </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                      <span
                        style={{
                          background: u.bg,
                          color: u.color,
                          fontSize: 10,
                          fontWeight: 700,
                          padding: "2px 8px",
                          borderRadius: 10,
                          textTransform: "uppercase",
                          letterSpacing: "0.06em",
                        }}
                      >
                        {u.label}
                      </span>
                      <span style={{ fontSize: 11, color: C.textLight }}>{p.queue}</span>
                    </div>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                    {p.symptoms.slice(0, 2).map((s) => (
                      <span key={s} style={{ fontSize: 11, color: C.textMid, background: C.bg, padding: "2px 8px", borderRadius: 6 }}>
                        {s}
                      </span>
                    ))}
                    {p.symptoms.length > 2 && <span style={{ fontSize: 11, color: C.textLight }}>+{p.symptoms.length - 2} more</span>}
                  </div>
                  {isCalled && (
                    <div style={{ marginTop: 8, fontSize: 11, color: C.accent, fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>
                      <CheckCircle2 size={12} /> Called in
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right — Patient Detail */}
        {patient && (
          <div style={{ flex: 1, overflowY: "auto", padding: 24 }}>
            {/* Patient Header */}
            <div style={{ background: C.surface, borderRadius: 16, border: `1px solid ${C.border}`, padding: 20, marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
                <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: "50%",
                      background: urg.bg,
                      border: `2px solid ${urg.color}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <CircleUser size={26} color={urg.color} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 20 }}>{patient.name}</div>
                    <div style={{ fontSize: 13, color: C.textLight, marginTop: 2 }}>
                      ID: {patient.studentId} · Queue: {patient.queue} · Arrived {patient.arrivalTime}
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <span
                    style={{
                      background: urg.bg,
                      color: urg.color,
                      fontSize: 13,
                      fontWeight: 700,
                      padding: "6px 16px",
                      borderRadius: 20,
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <Circle size={8} fill={urg.color} color={urg.color} /> {urg.label}
                  </span>
                  <button
                    onClick={() => toggleCalledIn(patient.id)}
                    style={{
                      background: calledIn.includes(patient.id) ? C.accentLight : C.primary,
                      color: calledIn.includes(patient.id) ? C.accent : "#fff",
                      border: calledIn.includes(patient.id) ? `2px solid ${C.accent}` : "none",
                      borderRadius: 10,
                      padding: "10px 20px",
                      fontSize: 14,
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    {calledIn.includes(patient.id) ? (
                      <>
                        <CheckCircle2 size={16} /> Called in
                      </>
                    ) : (
                      <>
                        Call patient in <ChevronRight size={16} />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Triage Result */}
            <div
              style={{
                background: C.purpleLight,
                border: `2px solid ${C.purple}`,
                borderRadius: 14,
                padding: "14px 18px",
                marginBottom: 16,
                display: "flex",
                gap: 12,
              }}
            >
              <Bot size={22} color={C.purple} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: C.purple,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    marginBottom: 4,
                  }}
                >
                  Triage result
                </div>
                <div style={{ fontSize: 14, color: C.text, lineHeight: 1.6 }}>{patient.aiNote}</div>
              </div>
            </div>

            {/* Tabs */}
            <div style={{ display: "flex", gap: 0, marginBottom: 16, background: C.surface, borderRadius: 12, border: `1px solid ${C.border}`, padding: 4 }}>
              {["queue", "vitals", "history"].map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  style={{
                    flex: 1,
                    padding: "10px 0",
                    borderRadius: 10,
                    border: "none",
                    background: tab === t ? C.primary : "transparent",
                    color: tab === t ? "#fff" : C.textMid,
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    textTransform: "capitalize",
                    transition: "all 0.2s",
                  }}
                >
                  {t === "queue" ? "Symptoms" : t === "vitals" ? "Vitals needed" : "Notes"}
                </button>
              ))}
            </div>

            {tab === "queue" && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div style={{ background: C.surface, borderRadius: 14, border: `1px solid ${C.border}`, padding: 16 }}>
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
                    Reported symptoms
                  </div>
                  {patient.symptoms.map((s, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0", borderBottom: `1px solid ${C.border}` }}>
                      <div style={{ width: 8, height: 8, borderRadius: "50%", background: urg.dot, flexShrink: 0 }} />
                      <span style={{ fontSize: 14, color: C.text }}>{s}</span>
                    </div>
                  ))}
                </div>
                <div style={{ background: C.surface, borderRadius: 14, border: `1px solid ${C.border}`, padding: 16 }}>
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
                    Additional info
                  </div>
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: 12, color: C.textLight, marginBottom: 4 }}>Duration</div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: C.text }}>{patient.duration}</div>
                  </div>
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: 12, color: C.textLight, marginBottom: 4 }}>Severity (self-reported)</div>
                    <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <div key={n} style={{ width: 28, height: 8, borderRadius: 4, background: n <= patient.severity ? urg.dot : C.border }} />
                      ))}
                      <span style={{ fontSize: 12, color: C.textMid, marginLeft: 6 }}>{patient.severity}/5</span>
                    </div>
                  </div>
                  {patient.notes && (
                    <div>
                      <div style={{ fontSize: 12, color: C.textLight, marginBottom: 4 }}>Patient notes</div>
                      <div style={{ fontSize: 13, color: C.text, background: C.bg, borderRadius: 8, padding: "8px 12px", lineHeight: 1.5 }}>
                        {patient.notes}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === "vitals" && (
              <div style={{ background: C.surface, borderRadius: 14, border: `1px solid ${C.border}`, padding: 20 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.text, marginBottom: 16 }}>
                  Vitals recommended for this patient:
                </div>
                {patient.vitalsNeeded.length > 0 ? (
                  patient.vitalsNeeded.map((v, i) => {
                    const meta = VITALS_META[v] || { label: v, Icon: FlaskConical };
                    const VIcon = meta.Icon;
                    return (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 0", borderBottom: `1px solid ${C.border}` }}>
                        <div
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: 10,
                            background: C.purpleLight,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          <VIcon size={18} color={C.purple} />
                        </div>
                        <div style={{ flex: 1, fontWeight: 600, fontSize: 15 }}>{meta.label}</div>
                        <div style={{ background: C.bg, border: `1px solid ${C.border}`, borderRadius: 8, padding: "6px 14px" }}>
                          <input
                            placeholder="Enter reading"
                            style={{ border: "none", background: "transparent", fontSize: 14, outline: "none", width: 120, color: C.text }}
                          />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div style={{ fontSize: 14, color: C.textLight, padding: "12px 0" }}>
                    No specific vitals flagged for this patient. Routine check recommended.
                  </div>
                )}

                <button
                  style={{
                    marginTop: 20,
                    background: C.primary,
                    color: "#fff",
                    border: "none",
                    borderRadius: 10,
                    padding: "12px 24px",
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  Save vitals & send to doctor <ChevronRight size={16} />
                </button>
              </div>
            )}

            {tab === "history" && (
              <div style={{ background: C.surface, borderRadius: 14, border: `1px solid ${C.border}`, padding: 20 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.text, marginBottom: 16 }}>Nurse notes</div>
                <textarea
                  placeholder="Add your observations here before sending to the doctor..."
                  rows={5}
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
                <button
                  style={{
                    marginTop: 12,
                    background: C.primary,
                    color: "#fff",
                    border: "none",
                    borderRadius: 10,
                    padding: "12px 24px",
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Save & forward to doctor
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}