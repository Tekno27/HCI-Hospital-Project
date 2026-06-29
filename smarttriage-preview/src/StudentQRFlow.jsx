import { useState } from "react";
import QRCode from "react-qr-code";

import {
  Hospital,
  Camera,
  IdCard,
  Stethoscope,
  ClipboardList,
  CheckCircle2,
  Ticket,
  Lock,
  MapPin,
  Thermometer,
  Wind,
  HeartCrack,
  Frown,
  CircleAlert,
  Bandage,
  CircleDashed,
  Plus,
  ChevronLeft,
  ChevronRight,
  CheckCheck,
} from "lucide-react";

const C = {
  bg: "#F7F5F0",
  surface: "#FFFFFF",
  border: "#E4E1D8",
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
};

const steps = [
  { id: "scan", label: "Scan", Icon: Camera },
  { id: "id", label: "Identity", Icon: IdCard },
  { id: "symptoms", label: "Symptoms", Icon: Stethoscope },
  { id: "detail", label: "Details", Icon: ClipboardList },
  { id: "confirm", label: "Review", Icon: CheckCircle2 },
  { id: "queue", label: "Queue", Icon: Ticket },
];

const SYMPTOM_OPTIONS = [
  { id: "fever", label: "Fever / Chills", Icon: Thermometer, weight: 2 },
  { id: "headache", label: "Headache", Icon: CircleAlert, weight: 1 },
  { id: "chest", label: "Chest pain", Icon: HeartCrack, weight: 4 },
  { id: "breathing", label: "Difficulty breathing", Icon: Wind, weight: 4 },
  { id: "nausea", label: "Nausea / Vomiting", Icon: Frown, weight: 2 },
  { id: "dizzy", label: "Dizziness / Fainting", Icon: CircleDashed, weight: 3 },
  { id: "injury", label: "Injury / Wound", Icon: Bandage, weight: 3 },
  { id: "stomach", label: "Stomach pain", Icon: CircleAlert, weight: 2 },
  { id: "throat", label: "Sore throat / Cough", Icon: Wind, weight: 1 },
  { id: "other", label: "Other", Icon: Plus, weight: 1 },
];

const DURATION_OPTIONS = [
  "Just started (< 1 hour)",
  "A few hours",
  "Since yesterday",
  "2–3 days",
  "More than a week",
];
const SEVERITY_LABELS = ["Very mild", "Mild", "Moderate", "Severe", "Unbearable"];

function urgencyFromScore(score) {
  if (score >= 7) return { label: "Critical", color: C.critical, bg: C.criticalLight };
  if (score >= 4) return { label: "Moderate", color: C.warn, bg: C.warnLight };
  return { label: "Mild", color: C.accent, bg: C.accentLight };
}

const inputStyle = (valid) => ({
  width: "100%",
  padding: "14px 16px",
  borderRadius: 12,
  border: `2px solid ${valid ? C.primary : C.border}`,
  fontSize: 15,
  outline: "none",
  boxSizing: "border-box",
  background: C.surface,
  color: C.text,
  transition: "border 0.2s",
});

const primaryBtn = (enabled) => ({
  flex: 2,
  background: enabled ? C.primary : C.border,
  color: "#fff",
  border: "none",
  borderRadius: 14,
  padding: "14px 0",
  fontSize: 15,
  fontWeight: 600,
  cursor: enabled ? "pointer" : "default",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 6,
});

const backBtn = {
  flex: 1,
  background: C.surface,
  color: C.textMid,
  border: `1.5px solid ${C.border}`,
  borderRadius: 14,
  padding: "14px 0",
  fontSize: 15,
  fontWeight: 500,
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 6,
};

export default function StudentQRFlow() {
  const [step, setStep] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [studentId, setStudentId] = useState("");
  const [name, setName] = useState("");
  const [selected, setSelected] = useState([]);
  const [duration, setDuration] = useState(null);
  const [severity, setSeverity] = useState(3);
  const [notes, setNotes] = useState("");

  const currentServing = "C-041";
  const peopleAhead = 6;
  const queueNum = "C-047";
  const estWait = 12;

  const medicalRecord = {
    lastVisit: "12 Mar 2026",
    bloodGroup: "O+",
    allergy: "Penicillin",
  };

  const validName = name.trim().length >= 3;
  const validId = /^\d{8}$/.test(studentId);

  const toggleSymptom = (id) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const urgencyScore =
    selected.reduce((acc, id) => {
      const s = SYMPTOM_OPTIONS.find((o) => o.id === id);
      return acc + (s ? s.weight : 0);
    }, 0) + (severity >= 4 ? 2 : 0);

  const urgency = urgencyFromScore(urgencyScore);
  const stepIdx = step;

  const startScan = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      setStep(1);
    }, 1500);
  };

  const resetAll = () => {
    setStep(0);
    setSelected([]);
    setName("");
    setStudentId("");
    setDuration(null);
    setSeverity(3);
    setNotes("");
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0D1B3E",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 430,
          minHeight: "100vh",
          maxHeight: 900,
          background: C.bg,
          borderRadius: 40,
          overflow: "hidden",
          boxShadow: "0 32px 80px rgba(0,0,0,0.6)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Status bar */}
        <div
          style={{
            background: C.primaryDark,
            padding: "12px 24px 8px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span style={{ color: "#fff", fontSize: 12, fontWeight: 600 }}>9:41 AM</span>
          <span style={{ color: "rgba(255,255,255,0.7)", fontSize: 11 }}>UCC Hospital</span>
        </div>

        {/* App Header */}
        <div style={{ background: C.primary, padding: "14px 20px 18px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <div
              style={{
                background: C.accent,
                borderRadius: 10,
                width: 34,
                height: 34,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Hospital size={18} color="white" />
            </div>
            <div>
              <div style={{ color: "#fff", fontWeight: 700, fontSize: 16, letterSpacing: "-0.02em" }}>
                SmartTriage
              </div>
              <div style={{ color: "rgba(255,255,255,0.55)", fontSize: 11 }}>University Health Centre</div>
            </div>
          </div>

          {/* Step dots + current step label */}
          <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 6 }}>
            {steps.map((s, i) => (
              <div
                key={s.id}
                style={{
                  height: 8,
                  width: i === stepIdx ? 28 : 8,
                  borderRadius: 4,
                  background: i < stepIdx ? C.accent : i === stepIdx ? "#fff" : "rgba(255,255,255,0.25)",
                  transition: "all 0.3s",
                }}
              />
            ))}
            <span style={{ color: "rgba(255,255,255,0.6)", fontSize: 11, marginLeft: 6 }}>
              {stepIdx + 1}/{steps.length}
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            {(() => {
              const CurrentIcon = steps[stepIdx].Icon;
              return <CurrentIcon size={13} color="rgba(255,255,255,0.85)" />;
            })()}
            <span style={{ color: "rgba(255,255,255,0.85)", fontSize: 12, fontWeight: 600 }}>
              {steps.map((s) => s.label).join("  →  ").split("  →  ").map((label, i) => (
                <span key={i} style={{ color: i === stepIdx ? "#fff" : "rgba(255,255,255,0.4)" }}>
                  {label}
                  {i < steps.length - 1 ? "  →  " : ""}
                </span>
              ))}
            </span>
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: "auto", padding: 20 }}>
          {/* STEP 0 — QR Scan */}
          {step === 0 && (
            <div style={{ textAlign: "center" }}>
              <div style={stepEyebrow}>Step 1</div>
              <div style={stepTitle}>Scan to begin</div>
              <div style={stepSub}>
                Point your camera at the QR code at the clinic entrance to start your registration.
              </div>

              <div
                style={{
                  width: 200,
                  height: 200,
                  margin: "0 auto 24px",
                  background: C.surface,
                  borderRadius: 20,
                  border: `3px solid ${C.primary}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 8px 24px rgba(26,86,164,0.15)",
                }}
              >
                <QRCode value="https://smarttriage.ucc.edu.gh" size={160} />
              </div>

              <div
                style={{
                  background: C.accentLight,
                  border: `1.5px solid ${C.accent}`,
                  borderRadius: 12,
                  padding: "12px 16px",
                  textAlign: "left",
                  marginBottom: 20,
                  display: "flex",
                  gap: 10,
                }}
              >
                <MapPin size={16} color={C.accent} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontSize: 13, color: C.accent, fontWeight: 600, marginBottom: 4 }}>
                    Where is the QR code?
                  </div>
                  <div style={{ fontSize: 13, color: C.textMid, lineHeight: 1.6 }}>
                    Look for the SmartTriage poster at the clinic reception desk or main entrance door.
                  </div>
                </div>
              </div>

              <button
                onClick={startScan}
                disabled={scanning}
                style={{
                  width: "100%",
                  background: C.primary,
                  color: "#fff",
                  border: "none",
                  borderRadius: 14,
                  padding: "14px 0",
                  fontSize: 15,
                  fontWeight: 600,
                  cursor: scanning ? "default" : "pointer",
                  opacity: scanning ? 0.85 : 1,
                }}
              >
                {scanning ? "Scanning..." : "Simulate QR scan →"}
              </button>
            </div>
          )}

          {/* STEP 1 — Identity */}
          {step === 1 && (
            <div>
              <div style={stepEyebrow}>Step 2</div>
              <div style={stepTitle}>Who are you?</div>
              <div style={stepSub}>Enter your details so the clinic can find your records.</div>

              <div style={{ marginBottom: 16 }}>
                <label style={fieldLabel}>Full name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Kwame Mensah"
                  style={inputStyle(name.length > 0)}
                />
              </div>

              <div style={{ marginBottom: validId ? 16 : 24 }}>
                <label style={fieldLabel}>Student ID</label>
                <input
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value.replace(/\D/g, "").slice(0, 8))}
                  placeholder="e.g. 10987654"
                  inputMode="numeric"
                  style={inputStyle(studentId.length > 0)}
                />
                {studentId.length > 0 && !validId && (
                  <div style={{ color: C.critical, fontSize: 12, marginTop: 6 }}>
                    Student ID must contain exactly 8 digits
                  </div>
                )}
              </div>

              {validId && (
                <div
                  style={{
                    background: C.surface,
                    borderRadius: 14,
                    border: `1px solid ${C.border}`,
                    padding: 16,
                    marginBottom: 20,
                  }}
                >
                  <div style={{ fontWeight: 600, color: C.primary, marginBottom: 10, fontSize: 14 }}>
                    Medical record found
                  </div>
                  <div style={recordRow}>
                    <span style={recordLabel}>Last visit</span>
                    <span>{medicalRecord.lastVisit}</span>
                  </div>
                  <div style={recordRow}>
                    <span style={recordLabel}>Blood group</span>
                    <span>{medicalRecord.bloodGroup}</span>
                  </div>
                  <div style={recordRow}>
                    <span style={recordLabel}>Known allergy</span>
                    <span>{medicalRecord.allergy}</span>
                  </div>
                </div>
              )}

              <div
                style={{
                  background: C.surface,
                  borderRadius: 12,
                  border: `1px solid ${C.border}`,
                  padding: "12px 16px",
                  marginBottom: 20,
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <Lock size={18} color={C.textMid} style={{ flexShrink: 0 }} />
                <div style={{ fontSize: 13, color: C.textMid, lineHeight: 1.5 }}>
                  Your data is only shared with clinic staff and deleted after your visit.
                </div>
              </div>

              <div style={{ display: "flex", gap: 12 }}>
                <button onClick={() => setStep(0)} style={backBtn}>
                  <ChevronLeft size={16} /> Back
                </button>
                <button
                  onClick={() => validName && validId && setStep(2)}
                  style={primaryBtn(validName && validId)}
                  disabled={!(validName && validId)}
                >
                  Continue <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2 — Symptoms */}
          {step === 2 && (
            <div>
              <div style={stepEyebrow}>Step 3</div>
              <div style={stepTitle}>What's wrong?</div>
              <div style={{ ...stepSub, marginBottom: 20 }}>
                Select everything you're feeling right now. Tap all that apply.
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
                {SYMPTOM_OPTIONS.map((opt) => {
                  const active = selected.includes(opt.id);
                  const Icon = opt.Icon;
                  return (
                    <div
                      key={opt.id}
                      onClick={() => toggleSymptom(opt.id)}
                      style={{
                        background: active ? C.primary : C.surface,
                        border: `2px solid ${active ? C.primary : C.border}`,
                        borderRadius: 14,
                        padding: "14px 12px",
                        cursor: "pointer",
                        textAlign: "center",
                        transition: "all 0.2s",
                        boxShadow: active ? "0 4px 12px rgba(26,86,164,0.2)" : "none",
                      }}
                    >
                      <Icon size={22} color={active ? "#fff" : C.primary} style={{ marginBottom: 6 }} />
                      <div style={{ fontSize: 12, fontWeight: 600, color: active ? "#fff" : C.text, lineHeight: 1.3 }}>
                        {opt.label}
                      </div>
                      {active && (
                        <div
                          style={{
                            marginTop: 6,
                            width: 20,
                            height: 20,
                            borderRadius: "50%",
                            background: C.accent,
                            margin: "6px auto 0",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <CheckCheck size={12} color="#fff" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {selected.length > 0 && (
                <div
                  style={{
                    background: urgency.bg,
                    border: `1.5px solid ${urgency.color}`,
                    borderRadius: 12,
                    padding: "10px 14px",
                    marginBottom: 16,
                  }}
                >
                  <div style={{ fontSize: 12, fontWeight: 600, color: urgency.color }}>
                    Preliminary: {urgency.label} concern
                  </div>
                  <div style={{ fontSize: 11, color: C.textMid, marginTop: 2 }}>
                    Based on {selected.length} symptom{selected.length > 1 ? "s" : ""} selected
                  </div>
                </div>
              )}

              <div style={{ display: "flex", gap: 12 }}>
                <button onClick={() => setStep(1)} style={backBtn}>
                  <ChevronLeft size={16} /> Back
                </button>
                <button onClick={() => selected.length > 0 && setStep(3)} style={primaryBtn(selected.length > 0)}>
                  Continue <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3 — Details */}
          {step === 3 && (
            <div>
              <div style={stepEyebrow}>Step 4</div>
              <div style={stepTitle}>A few more details</div>
              <div style={stepSub}>This helps the nurse understand your situation before you go in.</div>

              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.text, marginBottom: 12 }}>
                  How long have you had these symptoms?
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {DURATION_OPTIONS.map((d) => (
                    <div
                      key={d}
                      onClick={() => setDuration(d)}
                      style={{
                        padding: "13px 16px",
                        borderRadius: 12,
                        cursor: "pointer",
                        border: `2px solid ${duration === d ? C.primary : C.border}`,
                        background: duration === d ? C.accentLight : C.surface,
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        transition: "all 0.2s",
                      }}
                    >
                      <div
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: "50%",
                          border: `2px solid ${duration === d ? C.primary : C.border}`,
                          background: duration === d ? C.primary : "transparent",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        {duration === d && <CheckCheck size={10} color="#fff" />}
                      </div>
                      <span style={{ fontSize: 14, color: C.text, fontWeight: duration === d ? 600 : 400 }}>{d}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.text, marginBottom: 4 }}>
                  How severe is the pain/discomfort?
                </div>
                <div style={{ fontSize: 12, color: C.textLight, marginBottom: 12 }}>
                  {severity} — {SEVERITY_LABELS[severity - 1]}
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={severity}
                  onChange={(e) => setSeverity(Number(e.target.value))}
                  style={{ width: "100%", accentColor: severity >= 4 ? C.critical : severity >= 3 ? C.warn : C.accent }}
                />
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
                  <span style={{ fontSize: 11, color: C.accent }}>Very mild</span>
                  <span style={{ fontSize: 11, color: C.critical }}>Unbearable</span>
                </div>
              </div>

              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.text, marginBottom: 8 }}>
                  Anything else to add? <span style={{ color: C.textLight, fontWeight: 400 }}>(optional)</span>
                </div>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. I fainted briefly this morning, I'm allergic to penicillin..."
                  rows={3}
                  style={{
                    width: "100%",
                    padding: "12px 14px",
                    borderRadius: 12,
                    border: `1.5px solid ${C.border}`,
                    fontSize: 14,
                    outline: "none",
                    resize: "none",
                    boxSizing: "border-box",
                    background: C.surface,
                    color: C.text,
                    fontFamily: "inherit",
                  }}
                />
              </div>

              <div style={{ display: "flex", gap: 12 }}>
                <button onClick={() => setStep(2)} style={backBtn}>
                  <ChevronLeft size={16} /> Back
                </button>
                <button onClick={() => duration && setStep(4)} style={primaryBtn(!!duration)}>
                  Review <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4 — Confirm */}
          {step === 4 && (
            <div>
              <div style={stepEyebrow}>Step 5</div>
              <div style={stepTitle}>Review &amp; submit</div>
              <div style={stepSub}>Check everything below before sending to the clinic.</div>

              <div
                style={{
                  background: C.surface,
                  borderRadius: 16,
                  border: `1px solid ${C.border}`,
                  overflow: "hidden",
                  marginBottom: 16,
                }}
              >
                {[
                  { label: "Name", value: name || "Kwame Mensah" },
                  { label: "Student ID", value: studentId || "10987654" },
                  {
                    label: "Symptoms",
                    value:
                      selected.map((id) => SYMPTOM_OPTIONS.find((o) => o.id === id)?.label).join(", ") ||
                      "Fever, Headache",
                  },
                  { label: "Duration", value: duration || "A few hours" },
                  { label: "Severity", value: `${severity}/5 — ${SEVERITY_LABELS[severity - 1]}` },
                ].map((row, i) => (
                  <div
                    key={i}
                    style={{
                      padding: "12px 16px",
                      borderBottom: i < 4 ? `1px solid ${C.border}` : "none",
                      display: "flex",
                      gap: 12,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: C.textLight,
                        width: 80,
                        flexShrink: 0,
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                        paddingTop: 2,
                      }}
                    >
                      {row.label}
                    </span>
                    <span style={{ fontSize: 14, color: C.text, lineHeight: 1.5 }}>{row.value}</span>
                  </div>
                ))}
              </div>

              <div
                style={{
                  background: urgency.bg,
                  border: `2px solid ${urgency.color}`,
                  borderRadius: 14,
                  padding: "14px 16px",
                  marginBottom: 20,
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 12,
                }}
              >
                <Stethoscope size={24} color={urgency.color} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: urgency.color }}>
                    Triage result: {urgency.label}
                  </div>
                  <div style={{ fontSize: 12, color: C.textMid, marginTop: 2, lineHeight: 1.5 }}>
                    {urgency.label === "Critical"
                      ? "You will be prioritised immediately. Please remain seated."
                      : urgency.label === "Moderate"
                      ? "A nurse will attend to you shortly. Please stay nearby."
                      : "Your case is registered. Please wait to be called."}
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: 12 }}>
                <button onClick={() => setStep(3)} style={backBtn}>
                  <ChevronLeft size={16} /> Edit
                </button>
                <button
                  onClick={() => setStep(5)}
                  style={{ ...primaryBtn(true), background: C.accent }}
                >
                  Submit <CheckCheck size={16} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 5 — Queue */}
          {step === 5 && (
            <div style={{ textAlign: "center" }}>
              <Ticket size={44} color={C.primary} style={{ marginBottom: 12 }} />
              <div style={stepTitle}>You're registered!</div>
              <div style={stepSub}>Your information has been sent to the clinic. Here's your queue number:</div>

              <div style={{ background: C.primary, borderRadius: 24, padding: "28px 20px", marginBottom: 20 }}>
                <div
                  style={{
                    fontSize: 13,
                    color: "rgba(255,255,255,0.6)",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    marginBottom: 8,
                  }}
                >
                  Your queue number
                </div>
                <div style={{ fontSize: 56, fontWeight: 700, color: "#fff", letterSpacing: "-0.04em", lineHeight: 1 }}>
                  {queueNum}
                </div>

                <div
                  style={{
                    marginTop: 20,
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr 1fr",
                    gap: 12,
                    borderTop: "1px solid rgba(255,255,255,0.15)",
                    paddingTop: 16,
                  }}
                >
                  <div>
                    <div style={queueSubLabel}>Now serving</div>
                    <div style={queueSubValue}>{currentServing}</div>
                  </div>
                  <div>
                    <div style={queueSubLabel}>Ahead of you</div>
                    <div style={queueSubValue}>{peopleAhead}</div>
                  </div>
                  <div>
                    <div style={queueSubLabel}>Est. wait</div>
                    <div style={queueSubValue}>{estWait} min</div>
                  </div>
                </div>
              </div>

              <div
                style={{
                  background: urgency.bg,
                  border: `1.5px solid ${urgency.color}`,
                  borderRadius: 14,
                  padding: "12px 16px",
                  marginBottom: 16,
                  textAlign: "left",
                }}
              >
                <div style={{ fontSize: 13, color: urgency.color, fontWeight: 600 }}>
                  Priority: {urgency.label}
                </div>
              </div>

              <div
                style={{
                  background: C.surface,
                  borderRadius: 14,
                  border: `1px solid ${C.border}`,
                  padding: "14px 16px",
                  textAlign: "left",
                  marginBottom: 20,
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 600, color: C.text, marginBottom: 8 }}>While you wait</div>
                {[
                  "Stay seated in the waiting area",
                  "Keep your phone on — we may call you",
                  "Tell staff immediately if symptoms worsen",
                ].map((tip, i) => (
                  <div key={i} style={{ display: "flex", gap: 8, marginBottom: 6, alignItems: "flex-start" }}>
                    <span style={{ color: C.accent, fontWeight: 700, fontSize: 14, marginTop: 1 }}>·</span>
                    <span style={{ fontSize: 13, color: C.textMid, lineHeight: 1.5 }}>{tip}</span>
                  </div>
                ))}
              </div>

              <button
                onClick={resetAll}
                style={{
                  width: "100%",
                  background: C.surface,
                  color: C.primary,
                  border: `2px solid ${C.primary}`,
                  borderRadius: 14,
                  padding: "14px 0",
                  fontSize: 15,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Start new registration
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const stepEyebrow = {
  fontSize: 13,
  fontWeight: 600,
  color: C.textLight,
  textTransform: "uppercase",
  letterSpacing: "0.08em",
  marginBottom: 6,
};

const stepTitle = {
  fontWeight: 700,
  fontSize: 22,
  color: C.text,
  marginBottom: 6,
  letterSpacing: "-0.02em",
};

const stepSub = {
  fontSize: 14,
  color: C.textMid,
  marginBottom: 24,
  lineHeight: 1.6,
};

const fieldLabel = {
  fontSize: 12,
  fontWeight: 600,
  color: C.textLight,
  textTransform: "uppercase",
  letterSpacing: "0.06em",
  display: "block",
  marginBottom: 8,
};

const recordRow = {
  fontSize: 13,
  display: "flex",
  justifyContent: "space-between",
  padding: "4px 0",
  color: C.text,
};

const recordLabel = {
  color: C.textMid,
};

const queueSubLabel = {
  color: "rgba(255,255,255,0.6)",
  fontSize: 11,
  marginBottom: 4,
};

const queueSubValue = {
  color: "#fff",
  fontWeight: 700,
  fontSize: 16,
};