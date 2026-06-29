import React, { useState, useMemo } from "react";
import {
  QrCode,
  ClipboardList,
  Stethoscope,
  ChevronRight,
  AlertCircle,
  Clock,
  CheckCircle2,
  ArrowLeft,
  User,
  Activity,
  AlertTriangle,
  Monitor,
  Check,
  Pill,
  HeartPulse,
  Thermometer,
  Wind,
  Gauge,
  Sparkles,
  FileText,
  PackageCheck,
  PackageX,
  Plus,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Design tokens
// ---------------------------------------------------------------------------
const COLORS = {
  primary: "#1B4F72",
  primaryLight: "#2E6DA4",
  bg: "#F7F5F0",
  ink: "#1A1A1A",
  inkMuted: "#5C5C58",
  urgent: "#D64545",
  urgentBg: "#FBEAEA",
  moderate: "#E8A93C",
  moderateBg: "#FCF3E2",
  stable: "#3A8C5F",
  stableBg: "#EAF4EE",
  card: "#FFFFFF",
  border: "#E4E1D8",
  flagBg: "#FFF4E5",
  flag: "#B8722E",
  aiBg: "#EFF1FB",
  aiBorder: "#C9CEEF",
  aiText: "#3D4A9E",
};

const URGENCY = {
  urgent: { label: "Urgent", color: COLORS.urgent, bg: COLORS.urgentBg },
  moderate: { label: "Moderate", color: COLORS.moderate, bg: COLORS.moderateBg },
  stable: { label: "Stable", color: COLORS.stable, bg: COLORS.stableBg },
};

const SYMPTOM_OPTIONS = [
  "Fever",
  "Headache",
  "Stomach pain",
  "Body weakness",
  "Cough / Cold",
  "Injury / Wound",
  "Skin rash",
  "Difficulty breathing",
  "Chest pain",
  "Other",
];

const RED_FLAG_SYMPTOMS = ["Difficulty breathing", "Chest pain"];

const SEVERITY_TO_URGENCY = (severity, symptoms) => {
  if (symptoms.some((s) => RED_FLAG_SYMPTOMS.includes(s)) || severity >= 8) return "urgent";
  if (severity >= 5) return "moderate";
  return "stable";
};

// Vitals → urgency bump. Returns null if vitals are normal.
function vitalsUrgencyFlag(vitals) {
  if (!vitals) return null;
  const { spo2, tempC, pulse, systolic } = vitals;
  const reasons = [];
  if (spo2 && spo2 < 92) reasons.push(`SpO\u2082 ${spo2}% is below safe range`);
  if (tempC && tempC >= 39) reasons.push(`Temperature ${tempC}\u00b0C indicates high fever`);
  if (pulse && (pulse > 120 || pulse < 45)) reasons.push(`Pulse ${pulse} bpm is abnormal`);
  if (systolic && (systolic > 180 || systolic < 90)) reasons.push(`Blood pressure reading is abnormal`);
  if (reasons.length === 0) return null;
  return { urgency: "urgent", reasons };
}

// Very small rule-based "decision support" lookup — explicitly non-diagnostic
const CAUSE_RULES = [
  { match: ["Chest pain", "Difficulty breathing"], suggestions: ["Possible cardiac or respiratory event", "Asthma attack or panic-related breathing difficulty"] },
  { match: ["Fever", "Body weakness"], suggestions: ["Common viral infection (e.g. flu/malaria-like presentation)", "Typhoid or other febrile illness \u2014 consider testing"] },
  { match: ["Fever", "Headache"], suggestions: ["Viral infection", "Possible malaria \u2014 consider rapid test"] },
  { match: ["Stomach pain"], suggestions: ["Gastritis or indigestion", "Food-related illness"] },
  { match: ["Headache"], suggestions: ["Tension headache", "Dehydration or lack of sleep"] },
  { match: ["Cough / Cold"], suggestions: ["Common cold / upper respiratory infection"] },
  { match: ["Skin rash"], suggestions: ["Allergic reaction", "Heat rash or skin infection"] },
  { match: ["Injury / Wound"], suggestions: ["Minor laceration or sprain \u2014 assess for further imaging if needed"] },
];

function getSuggestions(symptoms) {
  const hits = CAUSE_RULES.filter((r) => r.match.every((m) => symptoms.includes(m)));
  if (hits.length > 0) return hits.flatMap((h) => h.suggestions).slice(0, 3);
  // fallback: any single-symptom partial match
  const partial = CAUSE_RULES.filter((r) => r.match.some((m) => symptoms.includes(m)));
  return partial.flatMap((h) => h.suggestions).slice(0, 3);
}

// ---------------------------------------------------------------------------
// Seed data
// ---------------------------------------------------------------------------
const SEED_PATIENTS = [
  {
    id: "p1",
    name: "Ama Boateng",
    studentId: "UCC/2023/0411",
    programme: "BSc. Nursing",
    age: 21,
    symptoms: ["Difficulty breathing", "Chest pain"],
    reportedSeverity: 9,
    confirmedUrgency: null,
    notes: "Sudden onset, started 20 minutes ago during lecture.",
    reportedUrgency: "urgent",
    flagged: true,
    intakeMethod: "self",
    status: "waiting",
    checkInTime: Date.now() - 1000 * 60 * 4,
    adjustedByNurse: false,
    vitals: null,
    consultation: null,
    prescriptions: [],
  },
  {
    id: "p2",
    name: "Kwesi Adjei",
    studentId: "UCC/2022/1187",
    programme: "BSc. Computer Science",
    age: 23,
    symptoms: ["Fever", "Body weakness"],
    reportedSeverity: 6,
    confirmedUrgency: null,
    notes: "Fever since last night, took paracetamol, no relief.",
    reportedUrgency: "moderate",
    flagged: false,
    intakeMethod: "self",
    status: "waiting",
    checkInTime: Date.now() - 1000 * 60 * 22,
    adjustedByNurse: false,
    vitals: null,
    consultation: null,
    prescriptions: [],
  },
  {
    id: "p3",
    name: "Efua Mensah",
    studentId: "UCC/2024/0089",
    programme: "BA. Sociology",
    age: 20,
    symptoms: ["Headache"],
    reportedSeverity: 3,
    confirmedUrgency: "stable",
    notes: "Mild headache, manageable.",
    reportedUrgency: "stable",
    flagged: false,
    intakeMethod: "kiosk",
    status: "waiting",
    checkInTime: Date.now() - 1000 * 60 * 35,
    adjustedByNurse: false,
    vitals: { systolic: 118, diastolic: 76, tempC: 37.1, pulse: 78, spo2: 98 },
    consultation: null,
    prescriptions: [],
  },
  {
    id: "p4",
    name: "Yaw Owusu",
    studentId: "UCC/2023/0732",
    programme: "BSc. Economics",
    age: 22,
    symptoms: ["Headache", "Body weakness"],
    reportedSeverity: 9,
    confirmedUrgency: "moderate",
    notes: "Says it's a 9 but mostly seems tired and stressed about exams.",
    reportedUrgency: "urgent",
    flagged: false,
    intakeMethod: "assisted",
    status: "in-progress",
    checkInTime: Date.now() - 1000 * 60 * 12,
    adjustedByNurse: true,
    vitals: { systolic: 122, diastolic: 80, tempC: 37.4, pulse: 88, spo2: 97 },
    consultation: null,
    prescriptions: [],
  },
];

const SEED_INVENTORY = [
  { id: "d1", name: "Paracetamol 500mg", stock: 240, lowAt: 50 },
  { id: "d2", name: "Amoxicillin 500mg", stock: 18, lowAt: 30 },
  { id: "d3", name: "Artemether-Lumefantrine", stock: 65, lowAt: 25 },
  { id: "d4", name: "ORS Sachets", stock: 120, lowAt: 40 },
  { id: "d5", name: "Cetirizine 10mg", stock: 8, lowAt: 20 },
  { id: "d6", name: "Ibuprofen 400mg", stock: 90, lowAt: 30 },
];

// ---------------------------------------------------------------------------
// Shared bits
// ---------------------------------------------------------------------------
function TopBar({ title, subtitle, onBack, dark = true }) {
  return (
    <div
      style={{
        background: dark ? COLORS.primary : COLORS.card,
        color: dark ? "white" : COLORS.ink,
        padding: "20px 20px 24px",
        borderBottomLeftRadius: 18,
        borderBottomRightRadius: 18,
        borderBottom: dark ? "none" : `1px solid ${COLORS.border}`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {onBack && (
          <button
            onClick={onBack}
            aria-label="Go back"
            style={{ background: dark ? "rgba(255,255,255,0.12)" : COLORS.bg, border: "none", borderRadius: 10, padding: 8, color: dark ? "white" : COLORS.ink, cursor: "pointer", display: "flex" }}
          >
            <ArrowLeft size={18} />
          </button>
        )}
        <div>
          <div style={{ fontSize: 19, fontWeight: 700, letterSpacing: -0.2 }}>{title}</div>
          {subtitle && <div style={{ fontSize: 13, color: dark ? "rgba(255,255,255,0.75)" : COLORS.inkMuted, marginTop: 2 }}>{subtitle}</div>}
        </div>
      </div>
    </div>
  );
}

function UrgencyPill({ urgency, size = "md" }) {
  const u = URGENCY[urgency];
  const small = size === "sm";
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        fontSize: small ? 11 : 12,
        fontWeight: 700,
        color: u.color,
        background: u.bg,
        borderRadius: 999,
        padding: small ? "3px 8px" : "4px 10px",
        whiteSpace: "nowrap",
      }}
    >
      <span style={{ width: 6, height: 6, borderRadius: 999, background: u.color }} />
      {u.label}
    </span>
  );
}

function PendingPill() {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 600, color: COLORS.inkMuted, background: COLORS.bg, border: `1px solid ${COLORS.border}`, borderRadius: 999, padding: "3px 8px", whiteSpace: "nowrap" }}>
      Pending confirmation
    </span>
  );
}

function StatusTag({ status }) {
  const map = {
    waiting: { label: "Waiting", color: COLORS.inkMuted, bg: COLORS.bg },
    "in-progress": { label: "In Consultation", color: COLORS.primary, bg: "#E8EEF4" },
    discharged: { label: "Discharged", color: COLORS.stable, bg: COLORS.stableBg },
  };
  const m = map[status] || map.waiting;
  return (
    <span style={{ fontSize: 11, fontWeight: 700, color: m.color, background: m.bg, borderRadius: 999, padding: "3px 9px", whiteSpace: "nowrap" }}>
      {m.label}
    </span>
  );
}

function timeAgo(ts) {
  const mins = Math.max(0, Math.floor((Date.now() - ts) / 60000));
  if (mins < 1) return "just now";
  if (mins === 1) return "1 min ago";
  return `${mins} min ago`;
}

const inputStyle = {
  width: "100%",
  border: `1.5px solid ${COLORS.border}`,
  borderRadius: 10,
  padding: "12px 14px",
  fontSize: 14.5,
  color: COLORS.ink,
  background: "white",
  boxSizing: "border-box",
  outline: "none",
};

function Field({ label, children, error, hint, style }) {
  return (
    <div style={{ marginBottom: 18, ...style }}>
      <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: COLORS.ink, marginBottom: 6 }}>{label}</label>
      {children}
      {hint && !error && <div style={{ fontSize: 12, color: COLORS.inkMuted, marginTop: 5 }}>{hint}</div>}
      {error && (
        <div style={{ fontSize: 12, color: COLORS.urgent, marginTop: 5, display: "flex", alignItems: "center", gap: 4 }}>
          <AlertCircle size={13} /> {error}
        </div>
      )}
    </div>
  );
}

function DetailRow({ icon, label, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, color: COLORS.inkMuted, fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.3 }}>
        {icon}
        {label}
      </div>
      {children}
    </div>
  );
}

// Shared "AI decision support" box — used on both nurse and doctor screens
function SuggestionBox({ symptoms }) {
  const suggestions = getSuggestions(symptoms);
  if (suggestions.length === 0) return null;
  return (
    <div style={{ background: COLORS.aiBg, border: `1px solid ${COLORS.aiBorder}`, borderRadius: 10, padding: "12px 14px", marginBottom: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
        <Sparkles size={14} color={COLORS.aiText} />
        <span style={{ fontSize: 11.5, fontWeight: 700, color: COLORS.aiText, textTransform: "uppercase", letterSpacing: 0.3 }}>
          Decision support \u2014 not a diagnosis
        </span>
      </div>
      <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: COLORS.ink, lineHeight: 1.6 }}>
        {suggestions.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ul>
      <div style={{ fontSize: 11, color: COLORS.aiText, marginTop: 6 }}>Generated from reported symptoms only. Always confirmed by clinical judgment.</div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Intake form
// ---------------------------------------------------------------------------
function IntakeForm({ onSubmit, mode }) {
  const [form, setForm] = useState({ name: "", studentId: "", programme: "", age: "", symptoms: [], severity: 5, notes: "" });
  const [errors, setErrors] = useState({});

  const toggleSymptom = (s) => setForm((f) => ({ ...f, symptoms: f.symptoms.includes(s) ? f.symptoms.filter((x) => x !== s) : [...f.symptoms, s] }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Enter full name.";
    if (!form.studentId.trim()) e.studentId = "Enter student ID.";
    if (form.symptoms.length === 0) e.symptoms = "Select at least one symptom.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const reportedUrgency = SEVERITY_TO_URGENCY(Number(form.severity), form.symptoms);
    const flagged = form.symptoms.some((s) => RED_FLAG_SYMPTOMS.includes(s));
    onSubmit({
      id: `p${Date.now()}`,
      name: form.name.trim(),
      studentId: form.studentId.trim(),
      programme: form.programme.trim() || "Not specified",
      age: form.age || "\u2014",
      symptoms: form.symptoms,
      reportedSeverity: Number(form.severity),
      confirmedUrgency: null,
      notes: form.notes.trim(),
      reportedUrgency,
      flagged,
      intakeMethod: mode,
      status: "waiting",
      checkInTime: Date.now(),
      adjustedByNurse: false,
      vitals: null,
      consultation: null,
      prescriptions: [],
    });
  };

  return (
    <>
      <div style={{ padding: "20px 18px 90px" }}>
        <Field label={mode === "assisted" ? "Student's full name" : "Full name"} error={errors.name}>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Ama Boateng" style={inputStyle} />
        </Field>
        <Field label="Student ID" error={errors.studentId}>
          <input value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} placeholder="e.g. UCC/2023/0411" style={inputStyle} />
        </Field>
        <div style={{ display: "flex", gap: 12 }}>
          <Field label="Programme" style={{ flex: 2 }}>
            <input value={form.programme} onChange={(e) => setForm({ ...form, programme: e.target.value })} placeholder="e.g. BSc. Computer Science" style={inputStyle} />
          </Field>
          <Field label="Age" style={{ flex: 1 }}>
            <input value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value.replace(/[^0-9]/g, "") })} placeholder="21" inputMode="numeric" style={inputStyle} />
          </Field>
        </div>
        <Field label={mode === "assisted" ? "What is the student experiencing?" : "What are you experiencing?"} error={errors.symptoms} hint="Select all that apply">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {SYMPTOM_OPTIONS.map((s) => {
              const active = form.symptoms.includes(s);
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleSymptom(s)}
                  style={{
                    border: `1.5px solid ${active ? COLORS.primary : COLORS.border}`,
                    background: active ? COLORS.primary : "white",
                    color: active ? "white" : COLORS.ink,
                    borderRadius: 999,
                    padding: "8px 14px",
                    fontSize: 13.5,
                    fontWeight: 500,
                    cursor: "pointer",
                  }}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </Field>
        <Field label="How severe does it feel?" hint={`${form.severity} / 10 \u2014 ${form.severity >= 8 ? "Severe" : form.severity >= 5 ? "Moderate" : "Mild"} (a nurse will confirm this shortly)`}>
          <input type="range" min="1" max="10" value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })} style={{ width: "100%", accentColor: COLORS.primary }} />
        </Field>
        <Field label={mode === "assisted" ? "Notes from observation" : "Anything else the nurse should know?"} hint="Optional">
          <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="e.g. Started this morning, no fever" rows={3} style={{ ...inputStyle, resize: "none", fontFamily: "inherit" }} />
        </Field>
      </div>
      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, padding: 16, background: "linear-gradient(to top, #F7F5F0 60%, transparent)" }}>
        <button
          onClick={handleSubmit}
          style={{ width: "100%", background: COLORS.primary, color: "white", border: "none", borderRadius: 12, padding: "15px 0", fontSize: 15.5, fontWeight: 700, cursor: "pointer", boxShadow: "0 8px 20px rgba(27,79,114,0.25)" }}
        >
          {mode === "assisted" ? "Submit & add to queue" : "Submit and check in"}
        </button>
      </div>
    </>
  );
}

function SuccessScreen({ onDone }) {
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, textAlign: "center", minHeight: "60vh" }}>
      <div style={{ width: 64, height: 64, borderRadius: "50%", background: COLORS.stableBg, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 18 }}>
        <CheckCircle2 size={34} color={COLORS.stable} />
      </div>
      <div style={{ fontSize: 19, fontWeight: 700, color: COLORS.ink, marginBottom: 6 }}>You're checked in</div>
      <div style={{ fontSize: 14, color: COLORS.inkMuted, maxWidth: 280, lineHeight: 1.5 }}>
        A nurse has received your details and will confirm your priority shortly. Please take a seat \u2014 you'll be called by name.
      </div>
      <button onClick={onDone} style={{ marginTop: 28, background: "transparent", color: COLORS.primary, border: `1.5px solid ${COLORS.primary}`, borderRadius: 12, padding: "12px 24px", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
        Done
      </button>
    </div>
  );
}

function CheckInEntry({ onSubmit }) {
  const [mode, setMode] = useState("choose");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (patient) => {
    onSubmit(patient);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div style={{ minHeight: "100%", background: COLORS.bg }}>
        <TopBar title="SmartTriage" subtitle="UCC Health Clinic Check-In" />
        <SuccessScreen onDone={() => { setSubmitted(false); setMode("choose"); }} />
      </div>
    );
  }

  if (mode === "choose") {
    return (
      <div style={{ minHeight: "100%", background: COLORS.bg }}>
        <TopBar title="SmartTriage" subtitle="UCC Health Clinic Check-In" />
        <div style={{ padding: "28px 20px" }}>
          <div style={{ fontSize: 13.5, color: COLORS.inkMuted, marginBottom: 16, lineHeight: 1.5 }}>How would you like to check in?</div>
          <EntryOption icon={<QrCode size={20} color={COLORS.primary} />} title="Scan QR with my phone" desc="Fastest \u2014 scan the code at the entrance" onClick={() => setMode("scan")} />
          <EntryOption icon={<Monitor size={20} color={COLORS.primary} />} title="Use the front-desk kiosk" desc="No smartphone? Use the tablet at reception" onClick={() => setMode("kiosk")} />
          <EntryOption icon={<User size={20} color={COLORS.primary} />} title="Ask a nurse to check me in" desc="For anyone who needs help filling the form" onClick={() => setMode("assisted")} />
        </div>
      </div>
    );
  }

  if (mode === "scan") {
    return (
      <div style={{ minHeight: "100%", background: COLORS.bg }}>
        <TopBar title="SmartTriage" subtitle="UCC Health Clinic Check-In" onBack={() => setMode("choose")} />
        <div style={{ padding: "32px 20px", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ width: "100%", maxWidth: 320, aspectRatio: "1", background: COLORS.card, border: `1.5px dashed ${COLORS.border}`, borderRadius: 20, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
            <QrCode size={72} color={COLORS.primary} strokeWidth={1.4} />
            <div style={{ fontSize: 13, color: COLORS.inkMuted, textAlign: "center", padding: "0 24px" }}>Point your camera at the QR code posted at the clinic entrance</div>
          </div>
          <div style={{ fontSize: 13, color: COLORS.inkMuted, margin: "20px 0", textAlign: "center" }}>or, for this preview</div>
          <button onClick={() => setMode("scan-form")} style={{ background: COLORS.primary, color: "white", border: "none", borderRadius: 12, padding: "14px 28px", fontSize: 15, fontWeight: 600, cursor: "pointer", width: "100%", maxWidth: 320 }}>
            Simulate scan &amp; continue
          </button>
        </div>
      </div>
    );
  }

  const title = mode === "assisted" ? "Assisted Check-In" : mode === "kiosk" ? "Kiosk Check-In" : "Quick Intake";
  const subtitle = mode === "assisted" ? "Staff member fills this in for the student" : mode === "kiosk" ? "Front-desk tablet" : "Tell us briefly what's wrong";
  return (
    <div style={{ minHeight: "100%", background: COLORS.bg }}>
      <TopBar title={title} subtitle={subtitle} onBack={() => setMode("choose")} />
      <IntakeForm onSubmit={handleSubmit} mode={mode === "assisted" ? "assisted" : mode === "kiosk" ? "kiosk" : "self"} />
    </div>
  );
}

function EntryOption({ icon, title, desc, onClick }) {
  return (
    <button onClick={onClick} style={{ width: "100%", display: "flex", alignItems: "center", gap: 14, background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: "16px 16px", marginBottom: 12, cursor: "pointer", textAlign: "left" }}>
      <div style={{ width: 44, height: 44, borderRadius: 12, background: COLORS.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, fontSize: 15, color: COLORS.ink }}>{title}</div>
        <div style={{ fontSize: 12.5, color: COLORS.inkMuted, marginTop: 2 }}>{desc}</div>
      </div>
      <ChevronRight size={18} color={COLORS.inkMuted} />
    </button>
  );
}

// ---------------------------------------------------------------------------
// Vitals entry panel (nurse)
// ---------------------------------------------------------------------------
function VitalsForm({ initial, onSave }) {
  const [v, setV] = useState(
    initial || { systolic: "", diastolic: "", tempC: "", pulse: "", spo2: "" }
  );

  const update = (key, val) => setV((prev) => ({ ...prev, [key]: val.replace(/[^0-9.]/g, "") }));

  const flag = vitalsUrgencyFlag({
    systolic: Number(v.systolic) || null,
    tempC: Number(v.tempC) || null,
    pulse: Number(v.pulse) || null,
    spo2: Number(v.spo2) || null,
  });

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
        <VitalInput icon={<Gauge size={13} />} label="BP Systolic" unit="mmHg" value={v.systolic} onChange={(val) => update("systolic", val)} />
        <VitalInput icon={<Gauge size={13} />} label="BP Diastolic" unit="mmHg" value={v.diastolic} onChange={(val) => update("diastolic", val)} />
        <VitalInput icon={<Thermometer size={13} />} label="Temperature" unit="\u00b0C" value={v.tempC} onChange={(val) => update("tempC", val)} />
        <VitalInput icon={<HeartPulse size={13} />} label="Pulse" unit="bpm" value={v.pulse} onChange={(val) => update("pulse", val)} />
        <VitalInput icon={<Wind size={13} />} label="SpO\u2082" unit="%" value={v.spo2} onChange={(val) => update("spo2", val)} />
      </div>

      {flag && (
        <div style={{ display: "flex", gap: 8, background: COLORS.urgentBg, color: COLORS.urgent, borderRadius: 10, padding: "10px 12px", fontSize: 12, marginBottom: 12, lineHeight: 1.4 }}>
          <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <strong>Abnormal vitals detected</strong> \u2014 this will push urgency to Urgent.
            <ul style={{ margin: "4px 0 0", paddingLeft: 16 }}>
              {flag.reasons.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <button
        onClick={() => onSave(v, flag)}
        style={{ width: "100%", background: COLORS.primary, color: "white", border: "none", borderRadius: 10, padding: "11px 0", fontSize: 13.5, fontWeight: 700, cursor: "pointer" }}
      >
        Save vitals
      </button>
    </div>
  );
}

function VitalInput({ icon, label, unit, value, onChange }) {
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 600, color: COLORS.inkMuted, marginBottom: 4 }}>
        {icon} {label}
      </div>
      <div style={{ position: "relative" }}>
        <input value={value} onChange={(e) => onChange(e.target.value)} placeholder="\u2014" inputMode="decimal" style={{ ...inputStyle, padding: "8px 40px 8px 10px", fontSize: 13.5 }} />
        <span style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", fontSize: 11, color: COLORS.inkMuted }}>{unit}</span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Nurse Dashboard — desktop layout
// ---------------------------------------------------------------------------
function NurseDashboard({ patients, onConfirm, onSaveVitals }) {
  const [activeId, setActiveId] = useState(null);
  const [draftUrgency, setDraftUrgency] = useState(null);
  const [tab, setTab] = useState("review"); // review | vitals

  const sorted = useMemo(() => {
    const rank = { urgent: 0, moderate: 1, stable: 2 };
    const eff = (p) => p.confirmedUrgency || p.reportedUrgency;
    return [...patients].filter((p) => p.status !== "discharged").sort((a, b) => rank[eff(a)] - rank[eff(b)] || a.checkInTime - b.checkInTime);
  }, [patients]);

  const counts = useMemo(() => {
    const c = { urgent: 0, moderate: 0, stable: 0 };
    sorted.forEach((p) => c[p.confirmedUrgency || p.reportedUrgency]++);
    return c;
  }, [sorted]);

  const pendingCount = sorted.filter((p) => !p.confirmedUrgency).length;
  const active = patients.find((p) => p.id === activeId);

  const openReview = (p) => {
    setActiveId(p.id);
    setDraftUrgency(p.confirmedUrgency || p.reportedUrgency);
    setTab("review");
  };

  const submitConfirm = () => {
    onConfirm(active.id, draftUrgency);
    setActiveId(null);
  };

  const handleSaveVitals = (vitals, flag) => {
    onSaveVitals(active.id, vitals, flag);
    if (flag) setDraftUrgency("urgent");
  };

  return (
    <div style={{ minHeight: "100%", background: COLORS.bg, fontFamily: "Inter, -apple-system, sans-serif" }}>
      <div style={{ background: COLORS.primary, color: "white", padding: "22px 32px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", maxWidth: 1180, margin: "0 auto" }}>
          <div>
            <div style={{ fontSize: 21, fontWeight: 700, letterSpacing: -0.3 }}>Nurse Station \u2014 Triage Queue</div>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.75)", marginTop: 3 }}>
              {sorted.length} patient{sorted.length === 1 ? "" : "s"} waiting \u00b7 {pendingCount} pending your confirmation
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            {["urgent", "moderate", "stable"].map((u) => (
              <div key={u} style={{ background: "rgba(255,255,255,0.12)", borderRadius: 10, padding: "10px 16px", textAlign: "center", minWidth: 76 }}>
                <div style={{ fontSize: 20, fontWeight: 800 }}>{counts[u]}</div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.8)", fontWeight: 600 }}>{URGENCY[u].label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1180, margin: "0 auto", padding: "24px 32px", display: "flex", gap: 20 }}>
        <div style={{ flex: active ? "1 1 60%" : "1 1 100%", background: COLORS.card, borderRadius: 14, border: `1px solid ${COLORS.border}`, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1.3fr 1.8fr 1fr 1fr 1.1fr 0.5fr", padding: "12px 18px", borderBottom: `1px solid ${COLORS.border}`, fontSize: 11.5, fontWeight: 700, color: COLORS.inkMuted, textTransform: "uppercase", letterSpacing: 0.4 }}>
            <div>Patient</div>
            <div>Student ID</div>
            <div>Symptoms</div>
            <div>Reported</div>
            <div>Status</div>
            <div>Waiting</div>
            <div></div>
          </div>

          {sorted.length === 0 && <div style={{ textAlign: "center", color: COLORS.inkMuted, fontSize: 14, padding: "50px 0" }}>No patients in queue right now.</div>}

          {sorted.map((p) => {
            const effUrgency = p.confirmedUrgency || p.reportedUrgency;
            return (
              <div
                key={p.id}
                onClick={() => openReview(p)}
                style={{
                  display: "grid",
                  gridTemplateColumns: "2fr 1.3fr 1.8fr 1fr 1fr 1.1fr 0.5fr",
                  padding: "14px 18px",
                  borderBottom: `1px solid ${COLORS.border}`,
                  borderLeft: `4px solid ${URGENCY[effUrgency].color}`,
                  alignItems: "center",
                  cursor: "pointer",
                  background: activeId === p.id ? COLORS.bg : "white",
                  fontSize: 13.5,
                }}
              >
                <div style={{ fontWeight: 700, color: COLORS.ink }}>{p.name}</div>
                <div style={{ color: COLORS.inkMuted, fontSize: 12.5 }}>{p.studentId}</div>
                <div style={{ color: COLORS.inkMuted, fontSize: 12.5 }}>
                  {p.symptoms.slice(0, 2).join(", ")}
                  {p.symptoms.length > 2 ? ` +${p.symptoms.length - 2}` : ""}
                  {p.flagged && (
                    <span style={{ marginLeft: 6, color: COLORS.flag, fontWeight: 700, fontSize: 11 }}>
                      <AlertTriangle size={11} style={{ verticalAlign: "-1px", marginRight: 2 }} />
                      Flagged
                    </span>
                  )}
                </div>
                <div>
                  <UrgencyPill urgency={p.reportedUrgency} size="sm" />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                  <StatusTag status={p.status} />
                  {p.confirmedUrgency ? (
                    <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.stable, display: "flex", alignItems: "center", gap: 3 }}>
                      <Check size={11} /> Confirmed
                    </span>
                  ) : (
                    <PendingPill />
                  )}
                </div>
                <div style={{ color: COLORS.inkMuted, fontSize: 12.5, display: "flex", alignItems: "center", gap: 4 }}>
                  <Clock size={12} /> {timeAgo(p.checkInTime)}
                </div>
                <div style={{ textAlign: "right" }}>
                  <ChevronRight size={16} color={COLORS.inkMuted} />
                </div>
              </div>
            );
          })}
        </div>

        {active && (
          <div style={{ flex: "0 0 38%", background: COLORS.card, borderRadius: 14, border: `1px solid ${COLORS.border}`, padding: 20, alignSelf: "flex-start" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 16, color: COLORS.ink }}>{active.name}</div>
                <div style={{ fontSize: 12, color: COLORS.inkMuted, marginTop: 2 }}>
                  {active.studentId} \u00b7 {active.age} yrs
                </div>
              </div>
              <button onClick={() => setActiveId(null)} style={{ border: "none", background: "transparent", cursor: "pointer", color: COLORS.inkMuted, fontSize: 16 }}>
                \u2715
              </button>
            </div>

            <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
              <TabButton active={tab === "review"} onClick={() => setTab("review")}>
                Review &amp; Confirm
              </TabButton>
              <TabButton active={tab === "vitals"} onClick={() => setTab("vitals")}>
                Vitals {active.vitals && <Check size={12} style={{ marginLeft: 3, verticalAlign: "-1px" }} />}
              </TabButton>
            </div>

            {tab === "vitals" ? (
              <VitalsForm initial={active.vitals} onSave={handleSaveVitals} />
            ) : (
              <>
                {active.flagged && (
                  <div style={{ display: "flex", gap: 8, background: COLORS.flagBg, color: COLORS.flag, borderRadius: 10, padding: "10px 12px", fontSize: 12.5, marginBottom: 14, lineHeight: 1.4 }}>
                    <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
                    Reported chest pain / breathing difficulty \u2014 requires in-person nurse verification before confirming.
                  </div>
                )}

                <div style={{ fontSize: 11.5, fontWeight: 700, color: COLORS.inkMuted, textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 6 }}>Symptoms</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
                  {active.symptoms.map((s) => (
                    <span key={s} style={{ fontSize: 12, background: COLORS.bg, border: `1px solid ${COLORS.border}`, borderRadius: 999, padding: "4px 10px", color: COLORS.ink }}>
                      {s}
                    </span>
                  ))}
                </div>

                <SuggestionBox symptoms={active.symptoms} />

                <div style={{ fontSize: 11.5, fontWeight: 700, color: COLORS.inkMuted, textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 6 }}>Self-reported severity</div>
                <div style={{ fontSize: 13.5, color: COLORS.ink, marginBottom: 14 }}>{active.reportedSeverity}/10 \u2014 treat as provisional, not diagnostic</div>

                {active.vitals ? (
                  <>
                    <div style={{ fontSize: 11.5, fontWeight: 700, color: COLORS.inkMuted, textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 6 }}>Vitals</div>
                    <div style={{ fontSize: 12.5, color: COLORS.ink, marginBottom: 14, lineHeight: 1.6 }}>
                      BP {active.vitals.systolic}/{active.vitals.diastolic} mmHg \u00b7 Temp {active.vitals.tempC}\u00b0C \u00b7 Pulse {active.vitals.pulse} bpm \u00b7 SpO\u2082 {active.vitals.spo2}%
                    </div>
                  </>
                ) : (
                  <div style={{ fontSize: 12, color: COLORS.inkMuted, marginBottom: 14, fontStyle: "italic" }}>No vitals recorded yet \u2014 see Vitals tab.</div>
                )}

                {active.notes && (
                  <>
                    <div style={{ fontSize: 11.5, fontWeight: 700, color: COLORS.inkMuted, textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 6 }}>Notes</div>
                    <div style={{ fontSize: 13, color: COLORS.ink, marginBottom: 14, lineHeight: 1.5 }}>{active.notes}</div>
                  </>
                )}

                <div style={{ fontSize: 11.5, fontWeight: 700, color: COLORS.inkMuted, textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 8 }}>Confirm urgency level</div>
                <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
                  {["urgent", "moderate", "stable"].map((u) => (
                    <button
                      key={u}
                      onClick={() => setDraftUrgency(u)}
                      style={{
                        flex: 1,
                        border: `1.5px solid ${draftUrgency === u ? URGENCY[u].color : COLORS.border}`,
                        background: draftUrgency === u ? URGENCY[u].bg : "white",
                        color: draftUrgency === u ? URGENCY[u].color : COLORS.inkMuted,
                        borderRadius: 10,
                        padding: "9px 0",
                        fontSize: 12.5,
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      {URGENCY[u].label}
                    </button>
                  ))}
                </div>

                {draftUrgency !== active.reportedUrgency && (
                  <div style={{ fontSize: 11.5, color: COLORS.flag, marginBottom: 12, lineHeight: 1.4 }}>
                    You're adjusting this from the student's reported "{URGENCY[active.reportedUrgency].label}" level. This will be logged for the visit record.
                  </div>
                )}

                <button onClick={submitConfirm} style={{ width: "100%", background: COLORS.primary, color: "white", border: "none", borderRadius: 10, padding: "12px 0", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
                  {draftUrgency === active.reportedUrgency ? "Confirm priority" : "Confirm adjusted priority"}
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1,
        border: `1.5px solid ${active ? COLORS.primary : COLORS.border}`,
        background: active ? COLORS.primary : "white",
        color: active ? "white" : COLORS.inkMuted,
        borderRadius: 9,
        padding: "8px 0",
        fontSize: 12.5,
        fontWeight: 700,
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Doctor Dashboard
// ---------------------------------------------------------------------------
function DoctorDashboard({ patients, onUpdateStatus, onSaveConsultation, inventory }) {
  const queue = useMemo(() => {
    const rank = { urgent: 0, moderate: 1, stable: 2 };
    const eff = (p) => p.confirmedUrgency || p.reportedUrgency;
    return [...patients].filter((p) => p.status !== "discharged").sort((a, b) => rank[eff(a)] - rank[eff(b)] || a.checkInTime - b.checkInTime);
  }, [patients]);

  const [activeId, setActiveId] = useState(queue[0]?.id || null);
  const active = patients.find((p) => p.id === activeId) || queue[0];
  const [showRecordForm, setShowRecordForm] = useState(false);

  return (
    <div style={{ minHeight: "100%", background: COLORS.bg }}>
      <TopBar title="Doctor's View" subtitle="Patient details & queue" />
      <div style={{ display: "flex", gap: 14, padding: 16, alignItems: "flex-start" }}>
        <div style={{ width: 96, flexShrink: 0, display: "flex", flexDirection: "column", gap: 8 }}>
          {queue.map((p) => {
            const effUrgency = p.confirmedUrgency || p.reportedUrgency;
            return (
              <button
                key={p.id}
                onClick={() => { setActiveId(p.id); setShowRecordForm(false); }}
                style={{
                  background: p.id === active?.id ? COLORS.primary : COLORS.card,
                  border: `1px solid ${p.id === active?.id ? COLORS.primary : COLORS.border}`,
                  borderRadius: 10,
                  padding: "10px 6px",
                  cursor: "pointer",
                  textAlign: "center",
                }}
              >
                <div style={{ width: 8, height: 8, borderRadius: 999, background: URGENCY[effUrgency].color, margin: "0 auto 6px" }} />
                <div style={{ fontSize: 11, fontWeight: 600, color: p.id === active?.id ? "white" : COLORS.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name.split(" ")[0]}</div>
              </button>
            );
          })}
          {queue.length === 0 && <div style={{ fontSize: 11.5, color: COLORS.inkMuted, textAlign: "center", padding: "12px 4px" }}>Queue empty</div>}
        </div>

        <div style={{ flex: 1 }}>
          {!active ? (
            <div style={{ background: COLORS.card, borderRadius: 14, padding: 30, textAlign: "center", color: COLORS.inkMuted, fontSize: 14 }}>No patient selected.</div>
          ) : (
            <div style={{ background: COLORS.card, borderRadius: 14, border: `1px solid ${COLORS.border}`, overflow: "hidden" }}>
              <div style={{ padding: "16px 18px", borderBottom: `1px solid ${COLORS.border}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <div style={{ width: 40, height: 40, borderRadius: "50%", background: COLORS.primary, color: "white", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <User size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 16, color: COLORS.ink }}>{active.name}</div>
                      <div style={{ fontSize: 12.5, color: COLORS.inkMuted }}>
                        {active.studentId} \u00b7 {active.age} yrs \u00b7 {active.programme}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "flex-end" }}>
                    <UrgencyPill urgency={active.confirmedUrgency || active.reportedUrgency} />
                    <StatusTag status={active.status} />
                  </div>
                </div>
              </div>

              <div style={{ padding: 18 }}>
                <DetailRow icon={<Activity size={14} />} label="Reported symptoms">
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
                    {active.symptoms.map((s) => (
                      <span key={s} style={{ fontSize: 12, background: COLORS.bg, border: `1px solid ${COLORS.border}`, borderRadius: 999, padding: "4px 10px", color: COLORS.ink }}>
                        {s}
                      </span>
                    ))}
                  </div>
                </DetailRow>

                <SuggestionBox symptoms={active.symptoms} />

                <DetailRow icon={<Stethoscope size={14} />} label="Self-reported severity">
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6 }}>
                    <div style={{ flex: 1, height: 6, background: COLORS.border, borderRadius: 999 }}>
                      <div style={{ width: `${active.reportedSeverity * 10}%`, height: 6, borderRadius: 999, background: URGENCY[active.confirmedUrgency || active.reportedUrgency].color }} />
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.ink }}>{active.reportedSeverity}/10</span>
                  </div>
                  {active.adjustedByNurse && <div style={{ fontSize: 11.5, color: COLORS.flag, marginTop: 6 }}>Priority was adjusted by a nurse from the student's self-report.</div>}
                </DetailRow>

                {active.vitals && (
                  <DetailRow icon={<HeartPulse size={14} />} label="Vitals (recorded by nurse)">
                    <div style={{ fontSize: 13, color: COLORS.ink, marginTop: 6 }}>
                      BP {active.vitals.systolic}/{active.vitals.diastolic} mmHg \u00b7 Temp {active.vitals.tempC}\u00b0C \u00b7 Pulse {active.vitals.pulse} bpm \u00b7 SpO\u2082 {active.vitals.spo2}%
                    </div>
                  </DetailRow>
                )}

                {active.notes && (
                  <DetailRow icon={<ClipboardList size={14} />} label="Intake notes">
                    <div style={{ fontSize: 13.5, color: COLORS.ink, marginTop: 6, lineHeight: 1.5 }}>{active.notes}</div>
                  </DetailRow>
                )}

                <DetailRow icon={<Clock size={14} />} label="Checked in">
                  <div style={{ fontSize: 13.5, color: COLORS.ink, marginTop: 6 }}>{timeAgo(active.checkInTime)}</div>
                </DetailRow>

                {active.consultation && (
                  <DetailRow icon={<FileText size={14} />} label="Consultation record">
                    <div style={{ background: COLORS.bg, borderRadius: 10, padding: 12, marginTop: 6, fontSize: 13, color: COLORS.ink, lineHeight: 1.6 }}>
                      <div><strong>Diagnosis:</strong> {active.consultation.diagnosis}</div>
                      <div><strong>Treatment notes:</strong> {active.consultation.treatmentNotes}</div>
                      <div><strong>Follow-up needed:</strong> {active.consultation.followUp ? "Yes" : "No"}</div>
                      {active.prescriptions.length > 0 && (
                        <div style={{ marginTop: 6 }}>
                          <strong>Prescribed:</strong> {active.prescriptions.map((rx) => rx.drugName).join(", ")}
                        </div>
                      )}
                    </div>
                  </DetailRow>
                )}
              </div>

              <div style={{ padding: "0 18px 18px" }}>
                {!showRecordForm ? (
                  <div style={{ display: "flex", gap: 10 }}>
                    {active.status !== "in-progress" && active.status !== "discharged" && (
                      <button onClick={() => onUpdateStatus(active.id, "in-progress")} style={{ flex: 1, background: COLORS.primary, color: "white", border: "none", borderRadius: 10, padding: "11px 0", fontSize: 13.5, fontWeight: 600, cursor: "pointer" }}>
                        Begin consultation
                      </button>
                    )}
                    {active.status === "in-progress" && (
                      <button onClick={() => setShowRecordForm(true)} style={{ flex: 1, background: COLORS.primary, color: "white", border: "none", borderRadius: 10, padding: "11px 0", fontSize: 13.5, fontWeight: 600, cursor: "pointer" }}>
                        {active.consultation ? "Edit consultation record" : "Add consultation record"}
                      </button>
                    )}
                    <button onClick={() => onUpdateStatus(active.id, "discharged")} style={{ flex: 1, background: "transparent", color: COLORS.ink, border: `1.5px solid ${COLORS.border}`, borderRadius: 10, padding: "11px 0", fontSize: 13.5, fontWeight: 600, cursor: "pointer" }}>
                      Discharge
                    </button>
                  </div>
                ) : (
                  <ConsultationForm
                    patient={active}
                    inventory={inventory}
                    onCancel={() => setShowRecordForm(false)}
                    onSave={(record) => {
                      onSaveConsultation(active.id, record);
                      setShowRecordForm(false);
                    }}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ConsultationForm({ patient, inventory, onSave, onCancel }) {
  const [diagnosis, setDiagnosis] = useState(patient.consultation?.diagnosis || "");
  const [treatmentNotes, setTreatmentNotes] = useState(patient.consultation?.treatmentNotes || "");
  const [followUp, setFollowUp] = useState(patient.consultation?.followUp || false);
  const [selectedDrugs, setSelectedDrugs] = useState(patient.prescriptions.map((rx) => rx.drugName) || []);

  const toggleDrug = (name) => setSelectedDrugs((prev) => (prev.includes(name) ? prev.filter((d) => d !== name) : [...prev, name]));

  return (
    <div style={{ borderTop: `1px solid ${COLORS.border}`, paddingTop: 14 }}>
      <Field label="Diagnosis">
        <input value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} placeholder="e.g. Viral upper respiratory infection" style={inputStyle} />
      </Field>
      <Field label="Treatment notes">
        <textarea value={treatmentNotes} onChange={(e) => setTreatmentNotes(e.target.value)} rows={3} placeholder="Examination findings, advice given, etc." style={{ ...inputStyle, resize: "none", fontFamily: "inherit" }} />
      </Field>
      <Field label="Prescribe medication" hint="Sends a request to the pharmacy">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {inventory.map((d) => {
            const active = selectedDrugs.includes(d.name);
            const outOfStock = d.stock === 0;
            return (
              <button
                key={d.id}
                type="button"
                disabled={outOfStock}
                onClick={() => toggleDrug(d.name)}
                style={{
                  border: `1.5px solid ${active ? COLORS.primary : COLORS.border}`,
                  background: active ? COLORS.primary : outOfStock ? "#F2F2F0" : "white",
                  color: active ? "white" : outOfStock ? COLORS.inkMuted : COLORS.ink,
                  borderRadius: 999,
                  padding: "7px 12px",
                  fontSize: 12.5,
                  fontWeight: 500,
                  cursor: outOfStock ? "not-allowed" : "pointer",
                  opacity: outOfStock ? 0.6 : 1,
                }}
              >
                {d.name} {outOfStock ? "(out of stock)" : d.stock <= d.lowAt ? "(low stock)" : ""}
              </button>
            );
          })}
        </div>
      </Field>
      <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13.5, color: COLORS.ink, marginBottom: 16, cursor: "pointer" }}>
        <input type="checkbox" checked={followUp} onChange={(e) => setFollowUp(e.target.checked)} />
        Follow-up visit needed
      </label>
      <div style={{ display: "flex", gap: 10 }}>
        <button
          onClick={() => onSave({ diagnosis, treatmentNotes, followUp, prescribedDrugs: selectedDrugs })}
          style={{ flex: 1, background: COLORS.primary, color: "white", border: "none", borderRadius: 10, padding: "11px 0", fontSize: 13.5, fontWeight: 700, cursor: "pointer" }}
        >
          Save record
        </button>
        <button onClick={onCancel} style={{ flex: 1, background: "transparent", color: COLORS.inkMuted, border: `1.5px solid ${COLORS.border}`, borderRadius: 10, padding: "11px 0", fontSize: 13.5, fontWeight: 600, cursor: "pointer" }}>
          Cancel
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Pharmacy Dashboard
// ---------------------------------------------------------------------------
function PharmacyDashboard({ patients, inventory, onFulfill, onRestock }) {
  const [tab, setTab] = useState("queue"); // queue | inventory
  const [restockId, setRestockId] = useState(null);
  const [restockAmount, setRestockAmount] = useState("");

  const pendingRx = useMemo(() => {
    const list = [];
    patients.forEach((p) => {
      (p.prescriptions || []).forEach((rx) => {
        if (rx.status === "pending") list.push({ ...rx, patientName: p.name, studentId: p.studentId, patientId: p.id });
      });
    });
    return list;
  }, [patients]);

  const fulfilledRx = useMemo(() => {
    const list = [];
    patients.forEach((p) => {
      (p.prescriptions || []).forEach((rx) => {
        if (rx.status === "fulfilled") list.push({ ...rx, patientName: p.name, patientId: p.id });
      });
    });
    return list;
  }, [patients]);

  return (
    <div style={{ minHeight: "100%", background: COLORS.bg, fontFamily: "Inter, -apple-system, sans-serif" }}>
      <div style={{ background: COLORS.primary, color: "white", padding: "22px 32px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", maxWidth: 1180, margin: "0 auto" }}>
          <div>
            <div style={{ fontSize: 21, fontWeight: 700, letterSpacing: -0.3 }}>Pharmacy</div>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.75)", marginTop: 3 }}>
              {pendingRx.length} prescription{pendingRx.length === 1 ? "" : "s"} pending \u00b7 {inventory.filter((d) => d.stock <= d.lowAt).length} low-stock items
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <TabButton active={tab === "queue"} onClick={() => setTab("queue")}>
              Prescription Queue
            </TabButton>
            <TabButton active={tab === "inventory"} onClick={() => setTab("inventory")}>
              Inventory
            </TabButton>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1180, margin: "0 auto", padding: "24px 32px" }}>
        {tab === "queue" ? (
          <div style={{ background: COLORS.card, borderRadius: 14, border: `1px solid ${COLORS.border}`, overflow: "hidden" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1.8fr 1.4fr 2fr 1fr 1fr", padding: "12px 18px", borderBottom: `1px solid ${COLORS.border}`, fontSize: 11.5, fontWeight: 700, color: COLORS.inkMuted, textTransform: "uppercase", letterSpacing: 0.4 }}>
              <div>Patient</div>
              <div>Student ID</div>
              <div>Medication</div>
              <div>Stock</div>
              <div></div>
            </div>
            {pendingRx.length === 0 && <div style={{ textAlign: "center", color: COLORS.inkMuted, fontSize: 14, padding: "50px 0" }}>No pending prescriptions.</div>}
            {pendingRx.map((rx) => {
              const drug = inventory.find((d) => d.name === rx.drugName);
              const canFulfill = drug && drug.stock > 0;
              return (
                <div key={rx.id} style={{ display: "grid", gridTemplateColumns: "1.8fr 1.4fr 2fr 1fr 1fr", padding: "14px 18px", borderBottom: `1px solid ${COLORS.border}`, alignItems: "center", fontSize: 13.5 }}>
                  <div style={{ fontWeight: 700, color: COLORS.ink }}>{rx.patientName}</div>
                  <div style={{ color: COLORS.inkMuted, fontSize: 12.5 }}>{rx.studentId}</div>
                  <div style={{ color: COLORS.ink }}>{rx.drugName}</div>
                  <div>
                    {drug ? (
                      <span style={{ fontSize: 12, fontWeight: 700, color: drug.stock === 0 ? COLORS.urgent : drug.stock <= drug.lowAt ? COLORS.flag : COLORS.stable }}>
                        {drug.stock} units
                      </span>
                    ) : (
                      "\u2014"
                    )}
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <button
                      onClick={() => onFulfill(rx.patientId, rx.id, rx.drugName)}
                      disabled={!canFulfill}
                      style={{
                        background: canFulfill ? COLORS.stable : "#E5E5E2",
                        color: canFulfill ? "white" : COLORS.inkMuted,
                        border: "none",
                        borderRadius: 8,
                        padding: "7px 12px",
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: canFulfill ? "pointer" : "not-allowed",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                      }}
                    >
                      {canFulfill ? <PackageCheck size={13} /> : <PackageX size={13} />}
                      {canFulfill ? "Fulfill" : "Out of stock"}
                    </button>
                  </div>
                </div>
              );
            })}

            {fulfilledRx.length > 0 && (
              <div style={{ padding: "14px 18px", background: COLORS.bg }}>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: COLORS.inkMuted, textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 8 }}>Recently fulfilled</div>
                {fulfilledRx.map((rx) => (
                  <div key={rx.id} style={{ fontSize: 12.5, color: COLORS.inkMuted, marginBottom: 4 }}>
                    {rx.patientName} \u2014 {rx.drugName} <Check size={11} style={{ color: COLORS.stable, verticalAlign: "-1px" }} />
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div style={{ background: COLORS.card, borderRadius: 14, border: `1px solid ${COLORS.border}`, overflow: "hidden" }}>
            <div style={{ display: "grid", gridTemplateColumns: "2.5fr 1fr 1fr 1fr", padding: "12px 18px", borderBottom: `1px solid ${COLORS.border}`, fontSize: 11.5, fontWeight: 700, color: COLORS.inkMuted, textTransform: "uppercase", letterSpacing: 0.4 }}>
              <div>Drug Name</div>
              <div>In Stock</div>
              <div>Low-Stock At</div>
              <div></div>
            </div>
            {inventory.map((d) => {
              const low = d.stock <= d.lowAt;
              return (
                <div key={d.id} style={{ display: "grid", gridTemplateColumns: "2.5fr 1fr 1fr 1fr", padding: "14px 18px", borderBottom: `1px solid ${COLORS.border}`, alignItems: "center", fontSize: 13.5 }}>
                  <div style={{ fontWeight: 700, color: COLORS.ink, display: "flex", alignItems: "center", gap: 8 }}>
                    <Pill size={14} color={COLORS.primary} />
                    {d.name}
                  </div>
                  <div style={{ fontWeight: 700, color: low ? (d.stock === 0 ? COLORS.urgent : COLORS.flag) : COLORS.stable }}>
                    {d.stock}
                    {low && (
                      <span style={{ fontSize: 10.5, marginLeft: 6, fontWeight: 700 }}>
                        {d.stock === 0 ? "OUT" : "LOW"}
                      </span>
                    )}
                  </div>
                  <div style={{ color: COLORS.inkMuted }}>{d.lowAt}</div>
                  <div style={{ textAlign: "right" }}>
                    {restockId === d.id ? (
                      <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                        <input
                          value={restockAmount}
                          onChange={(e) => setRestockAmount(e.target.value.replace(/[^0-9]/g, ""))}
                          placeholder="Qty"
                          style={{ width: 64, border: `1.5px solid ${COLORS.border}`, borderRadius: 8, padding: "6px 8px", fontSize: 12.5 }}
                        />
                        <button
                          onClick={() => {
                            onRestock(d.id, Number(restockAmount) || 0);
                            setRestockId(null);
                            setRestockAmount("");
                          }}
                          style={{ background: COLORS.primary, color: "white", border: "none", borderRadius: 8, padding: "6px 10px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
                        >
                          Add
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setRestockId(d.id)}
                        style={{ background: "transparent", border: `1.5px solid ${COLORS.border}`, color: COLORS.ink, borderRadius: 8, padding: "6px 10px", fontSize: 12, fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4 }}
                      >
                        <Plus size={12} /> Restock
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Root
// ---------------------------------------------------------------------------
export default function SmartTriageApp() {
  const [patients, setPatients] = useState(SEED_PATIENTS);
  const [inventory, setInventory] = useState(SEED_INVENTORY);
  const [view, setView] = useState("home"); // home | intake | nurse | doctor | pharmacy

  const addPatient = (p) => setPatients((prev) => [...prev, p]);

  const updateStatus = (id, status) => setPatients((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));

  const confirmUrgency = (id, urgency) =>
    setPatients((prev) => prev.map((p) => (p.id === id ? { ...p, confirmedUrgency: urgency, adjustedByNurse: urgency !== p.reportedUrgency } : p)));

  const saveVitals = (id, vitals, flag) =>
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const next = { ...p, vitals: { systolic: Number(vitals.systolic) || null, diastolic: Number(vitals.diastolic) || null, tempC: Number(vitals.tempC) || null, pulse: Number(vitals.pulse) || null, spo2: Number(vitals.spo2) || null } };
        if (flag) next.confirmedUrgency = "urgent";
        return next;
      })
    );

  const saveConsultation = (id, record) =>
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const newPrescriptions = record.prescribedDrugs
          .filter((name) => !p.prescriptions.some((rx) => rx.drugName === name))
          .map((name) => ({ id: `rx${Date.now()}${name}`, drugName: name, status: "pending" }));
        return {
          ...p,
          consultation: { diagnosis: record.diagnosis, treatmentNotes: record.treatmentNotes, followUp: record.followUp },
          prescriptions: [...p.prescriptions, ...newPrescriptions],
        };
      })
    );

  const fulfillPrescription = (patientId, rxId, drugName) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === patientId ? { ...p, prescriptions: p.prescriptions.map((rx) => (rx.id === rxId ? { ...rx, status: "fulfilled" } : rx)) } : p))
    );
    setInventory((prev) => prev.map((d) => (d.name === drugName ? { ...d, stock: Math.max(0, d.stock - 1) } : d)));
  };

  const restockDrug = (drugId, amount) => setInventory((prev) => prev.map((d) => (d.id === drugId ? { ...d, stock: d.stock + amount } : d)));

  if (view === "intake") {
    return (
      <PhoneShell>
        <CheckInEntry onSubmit={addPatient} />
        <DevNav view={view} setView={setView} />
      </PhoneShell>
    );
  }
  if (view === "nurse") {
    return (
      <div style={{ position: "relative", minHeight: "100vh" }}>
        <NurseDashboard patients={patients} onConfirm={confirmUrgency} onSaveVitals={saveVitals} />
        <DevNav view={view} setView={setView} />
      </div>
    );
  }
  if (view === "doctor") {
    return (
      <PhoneShell>
        <DoctorDashboard patients={patients} onUpdateStatus={updateStatus} onSaveConsultation={saveConsultation} inventory={inventory} />
        <DevNav view={view} setView={setView} />
      </PhoneShell>
    );
  }
  if (view === "pharmacy") {
    return (
      <div style={{ position: "relative", minHeight: "100vh" }}>
        <PharmacyDashboard patients={patients} inventory={inventory} onFulfill={fulfillPrescription} onRestock={restockDrug} />
        <DevNav view={view} setView={setView} />
      </div>
    );
  }

  return (
    <PhoneShell>
      <div style={{ minHeight: "100%", background: COLORS.primary, display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "48px 24px 32px", color: "white" }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "rgba(255,255,255,0.7)", letterSpacing: 1, textTransform: "uppercase" }}>University of Cape Coast</div>
          <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6, letterSpacing: -0.5 }}>SmartTriage</div>
          <div style={{ fontSize: 14, color: "rgba(255,255,255,0.75)", marginTop: 6, lineHeight: 1.5 }}>Health clinic check-in and triage, simplified.</div>
        </div>
        <div style={{ flex: 1, background: COLORS.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: "28px 20px" }}>
          <EntryOption icon={<QrCode size={20} color={COLORS.primary} />} title="I'm a student" desc="Check in and report your symptoms" onClick={() => setView("intake")} />
          <EntryOption icon={<ClipboardList size={20} color={COLORS.primary} />} title="I'm a nurse" desc="View the queue on the desk station" onClick={() => setView("nurse")} />
          <EntryOption icon={<Stethoscope size={20} color={COLORS.primary} />} title="I'm a doctor" desc="Review patient details and consult" onClick={() => setView("doctor")} />
          <EntryOption icon={<Pill size={20} color={COLORS.primary} />} title="I'm pharmacy staff" desc="Fulfill prescriptions and manage stock" onClick={() => setView("pharmacy")} />
        </div>
      </div>
    </PhoneShell>
  );
}

function DevNav({ view, setView }) {
  const items = [
    { key: "home", label: "Home" },
    { key: "intake", label: "Intake" },
    { key: "nurse", label: "Nurse" },
    { key: "doctor", label: "Doctor" },
    { key: "pharmacy", label: "Pharmacy" },
  ];
  return (
    <div style={{ position: "fixed", bottom: 12, left: "50%", transform: "translateX(-50%)", background: "rgba(26,26,26,0.92)", borderRadius: 999, padding: 4, display: "flex", gap: 2, zIndex: 50, boxShadow: "0 8px 24px rgba(0,0,0,0.25)" }}>
      {items.map((it) => (
        <button
          key={it.key}
          onClick={() => setView(it.key)}
          style={{
            border: "none",
            background: view === it.key ? "white" : "transparent",
            color: view === it.key ? COLORS.ink : "rgba(255,255,255,0.7)",
            borderRadius: 999,
            padding: "7px 14px",
            fontSize: 12.5,
            fontWeight: 600,
            cursor: "pointer",
            whiteSpace: "nowrap",
          }}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

function PhoneShell({ children }) {
  return (
    <div style={{ maxWidth: 420, margin: "0 auto", minHeight: "100vh", background: COLORS.bg, fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif", position: "relative", boxShadow: "0 0 40px rgba(0,0,0,0.06)" }}>
      {children}
    </div>
  );
}
