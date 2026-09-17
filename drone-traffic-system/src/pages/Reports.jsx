import React, { useEffect, useState } from "react";
import axios from "axios";

// ── Icons ─────────────────────────────────────────────────────────────────────
function PlusIcon({ size = 20, color = "#853953" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
      <line x1="18" y1="8" x2="18" y2="28" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <line x1="8" y1="18" x2="28" y2="18" stroke={color} strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

function TrashIcon({ size = 18, color = "#853953" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
      <path d="M6 9h24M13 9V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2m4 0v18a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2V9h18Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <line x1="15" y1="16" x2="15" y2="24" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <line x1="21" y1="16" x2="21" y2="24" stroke={color} strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

function MailIcon({ size = 20, color = "#F3F4F4" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
      <rect x="4" y="8" width="28" height="20" rx="1" stroke={color} strokeWidth="2"/>
      <polyline points="4,8 18,20 32,8" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function AlertIcon({ size = 20, color = "#853953" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
      <path d="M18 4L32 30H4L18 4Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <line x1="18" y1="15" x2="18" y2="22" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <circle cx="18" cy="26" r="1" fill={color}/>
    </svg>
  );
}

function RefreshIcon({ size = 18, color = "#F3F4F4" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
      <path d="M30 18a12 12 0 1 1-2.4-7.2" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <polyline points="30,6 30,14 22,14" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

// ── Severity Config ────────────────────────────────────────────────────────────
const SEVERITY_CONFIG = {
  Low:    { color: "#4ade80", bg: "rgba(74,222,128,0.10)", border: "rgba(74,222,128,0.35)" },
  Medium: { color: "#f59e0b", bg: "rgba(245,158,11,0.10)", border: "rgba(245,158,11,0.35)" },
  High:   { color: "#853953", bg: "rgba(133,57,83,0.15)",  border: "rgba(133,57,83,0.50)"  },
};

// ── Styles ─────────────────────────────────────────────────────────────────────
const styles = {
  page: {
    background: "#2C2C2C",
    color: "#F3F4F4",
    minHeight: "100vh",
    fontFamily: "system-ui, sans-serif",
    position: "relative",
    overflow: "hidden",
  },
  bgGrid: {
    position: "fixed",
    inset: 0,
    backgroundImage: `linear-gradient(rgba(133,57,83,0.06) 1px, transparent 1px),
                      linear-gradient(90deg, rgba(133,57,83,0.06) 1px, transparent 1px)`,
    backgroundSize: "48px 48px",
    pointerEvents: "none",
    zIndex: 0,
  },
  bgGlow: {
    position: "fixed",
    top: "-20%",
    right: "-10%",
    width: "600px",
    height: "600px",
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(133,57,83,0.14) 0%, transparent 70%)",
    pointerEvents: "none",
    zIndex: 0,
  },
  inner: {
    position: "relative",
    zIndex: 1,
    maxWidth: "1280px",
    margin: "0 auto",
    padding: "48px 32px",
  },
  // Header
  eyebrow: {
    fontSize: "11px",
    letterSpacing: "4px",
    textTransform: "uppercase",
    color: "#853953",
    fontWeight: "700",
    marginBottom: "8px",
    fontFamily: "'Courier New', monospace",
  },
  h1: {
    fontSize: "clamp(2rem, 5vw, 3.5rem)",
    fontWeight: "900",
    letterSpacing: "-2px",
    textTransform: "uppercase",
    color: "#F3F4F4",
    lineHeight: 1,
    margin: 0,
  },
  subtitle: {
    color: "#8a8a8a",
    fontSize: "14px",
    marginTop: "12px",
    fontFamily: "'Courier New', monospace",
  },
  // Stats Bar
  statsBar: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    background: "#612D53",
    borderLeft: "4px solid #853953",
    marginBottom: "32px",
  },
  statCell: {
    padding: "20px 24px",
    borderRight: "1px solid rgba(255,255,255,0.08)",
  },
  statNum: {
    fontSize: "2rem",
    fontWeight: "900",
    letterSpacing: "-1px",
    color: "#F3F4F4",
    fontFamily: "'Courier New', monospace",
  },
  statLabel: {
    fontSize: "10px",
    letterSpacing: "3px",
    textTransform: "uppercase",
    color: "rgba(243,244,244,0.5)",
    marginTop: "4px",
  },
  // Form panel
  formPanel: {
    background: "#1a1a1a",
    border: "1px solid #333",
    padding: "32px",
    marginBottom: "32px",
    position: "relative",
  },
  formAccent: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "4px",
    height: "100%",
    background: "#853953",
  },
  sectionLabel: {
    fontSize: "11px",
    letterSpacing: "4px",
    textTransform: "uppercase",
    color: "#853953",
    fontWeight: "700",
    marginBottom: "24px",
    fontFamily: "'Courier New', monospace",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  label: {
    display: "block",
    fontSize: "10px",
    letterSpacing: "2px",
    textTransform: "uppercase",
    color: "#8a8a8a",
    fontWeight: "700",
    marginBottom: "8px",
  },
  input: {
    width: "100%",
    background: "#2C2C2C",
    border: "1px solid #333",
    color: "#F3F4F4",
    padding: "10px 14px",
    fontSize: "14px",
    fontFamily: "'Courier New', monospace",
    outline: "none",
    boxSizing: "border-box",
    transition: "border-color 0.2s",
  },
  select: {
    width: "100%",
    background: "#2C2C2C",
    border: "1px solid #333",
    color: "#F3F4F4",
    padding: "10px 14px",
    fontSize: "14px",
    fontFamily: "'Courier New', monospace",
    outline: "none",
    boxSizing: "border-box",
    appearance: "none",
    cursor: "pointer",
  },
  btnPrimary: {
    background: "#853953",
    color: "#F3F4F4",
    border: "none",
    padding: "14px 32px",
    fontSize: "12px",
    fontWeight: "700",
    letterSpacing: "3px",
    textTransform: "uppercase",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    transition: "background 0.2s",
    fontFamily: "system-ui, sans-serif",
  },
  btnSecondary: {
    background: "transparent",
    color: "#F3F4F4",
    border: "1px solid #444",
    padding: "10px 24px",
    fontSize: "11px",
    fontWeight: "700",
    letterSpacing: "3px",
    textTransform: "uppercase",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    transition: "border-color 0.2s, background 0.2s",
    fontFamily: "system-ui, sans-serif",
  },
  btnAlert: {
    background: "#853953",
    color: "#F3F4F4",
    border: "2px solid #853953",
    padding: "12px 28px",
    fontSize: "11px",
    fontWeight: "700",
    letterSpacing: "3px",
    textTransform: "uppercase",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    transition: "background 0.2s",
    fontFamily: "system-ui, sans-serif",
    position: "relative",
  },
  // Table
  tablePanel: {
    background: "#1a1a1a",
    border: "1px solid #333",
    position: "relative",
  },
  tablePanelAccent: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "4px",
    height: "100%",
    background: "#612D53",
  },
  tablePanelInner: {
    padding: "32px",
  },
  tableHeaderRow: {
    display: "grid",
    gridTemplateColumns: "2fr 1fr 1.5fr 1fr 1.5fr 1.5fr 80px",
    borderBottom: "1px solid #333",
    paddingBottom: "12px",
    marginBottom: "4px",
  },
  th: {
    fontSize: "10px",
    letterSpacing: "2px",
    textTransform: "uppercase",
    color: "#F3F4F4",
    fontWeight: "900",
    padding: "0 12px",
    fontFamily: "'Courier New', monospace",
  },
  tableRow: {
    display: "grid",
    gridTemplateColumns: "2fr 1fr 1.5fr 1fr 1.5fr 1.5fr 80px",
    borderBottom: "1px solid #222",
    padding: "14px 0",
    alignItems: "center",
    transition: "background 0.15s",
    cursor: "default",
  },
  td: {
    fontSize: "13px",
    color: "#aaa",
    padding: "0 12px",
    fontFamily: "'Courier New', monospace",
  },
  tdPrimary: {
    fontSize: "13px",
    color: "#F3F4F4",
    fontWeight: "600",
    padding: "0 12px",
    fontFamily: "system-ui, sans-serif",
  },
};

// ── Modal ─────────────────────────────────────────────────────────────────────
function Modal({ title, message, type, onClose }) {
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)",
      zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center"
    }}>
      <div style={{
        background: "#1a1a1a", border: `1px solid ${type === "error" ? "#853953" : "#333"}`,
        width: "480px", maxWidth: "90vw",
      }}>
        <div style={{ borderBottom: "1px solid #333", padding: "20px 28px", display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "4px", height: "24px", background: type === "error" ? "#853953" : "#4ade80" }} />
          <span style={{ fontSize: "11px", letterSpacing: "3px", textTransform: "uppercase", fontWeight: "700", color: "#F3F4F4" }}>{title}</span>
        </div>
        <div style={{ padding: "28px", color: "#aaa", fontSize: "14px", fontFamily: "'Courier New', monospace", lineHeight: 1.7, whiteSpace: "pre-wrap" }}>
          {message}
        </div>
        <div style={{ padding: "16px 28px", borderTop: "1px solid #333", display: "flex", justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{ ...styles.btnPrimary, padding: "10px 24px" }}>CLOSE</button>
        </div>
      </div>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────
const Reports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modal, setModal] = useState(null);
  const [sendingReport, setSendingReport] = useState(false);
  const [hoveredRow, setHoveredRow] = useState(null);

  const [formData, setFormData] = useState({
    location: "", severity: "Low", reason: "",
    delayMinutes: "", reportedAt: "", clearedAt: ""
  });

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get("http://localhost:5001/api/reports/all");
      setReports(res.data);
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Failed to fetch reports");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReports(); }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.location || !formData.severity || !formData.reportedAt) {
      setModal({ title: "VALIDATION ERROR", message: "Please fill in all required fields:\n— Location\n— Severity\n— Reported At", type: "error" });
      return;
    }
    try {
      await axios.post("http://localhost:5001/api/reports/add", formData, {
        headers: { "Content-Type": "application/json" }
      });
      setModal({ title: "REPORT LOGGED", message: "Traffic incident has been recorded in the system.", type: "success" });
      fetchReports();
      setFormData({ location: "", severity: "Low", reason: "", delayMinutes: "", reportedAt: "", clearedAt: "" });
    } catch (err) {
      setModal({ title: "SUBMISSION FAILED", message: err.response?.data?.error || err.message, type: "error" });
    }
  };

  // ── Report to Authorities via Gemini + Gmail ───────────────────────────────
  const handleReportToAuthorities = async () => {
    setSendingReport(true);
    try {
      // 1. Fetch latest 15 reports
      const res = await axios.get("http://localhost:5001/api/reports/all");
      const latestReports = res.data.slice(0, 15);

      if (latestReports.length === 0) {
        setModal({ title: "NO DATA", message: "No reports found in the database to generate a summary.", type: "error" });
        setSendingReport(false);
        return;
      }

      // 2. Generate summary via Gemini
      const geminiRes = await axios.post(
        "http://localhost:5001/api/reports/generate-authority-report",
        { reports: latestReports }
      );

      const reportText = geminiRes.data.report;

      // 3. Send via Gmail
      await axios.post(
        "http://localhost:5001/api/reports/send-authority-email",
        {
          subject: `[TRAFFIC ALERT] Automated Incident Summary — ${new Date().toLocaleDateString()}`,
          body: reportText,
        }
      );

      setModal({
        title: "REPORT TRANSMITTED",
        message: `Authority notification dispatched successfully.\n\nTimestamp: ${new Date().toLocaleString()}\nIncidents reviewed: ${latestReports.length}\n\nSummary preview:\n\n${reportText.slice(0, 300)}...`,
        type: "success",
      });
    } catch (err) {
      setModal({
        title: "TRANSMISSION FAILED",
        message: err.response?.data?.error || err.message || "Failed to generate or send report.",
        type: "error",
      });
    } finally {
      setSendingReport(false);
    }
  };

  // ── Stats ─────────────────────────────────────────────────────────────────
  const total = reports.length;
  const active = reports.filter(r => !r.clearedAt).length;
  const highCount = reports.filter(r => {
    const n = (r.severity || "").toLowerCase();
    return n === "high" || n === "critical";
  }).length;
  const avgDelay = reports.length
    ? Math.round(reports.reduce((sum, r) => sum + (Number(r.delayMinutes) || 0), 0) / reports.length)
    : 0;

  const normalizeSeverity = (raw) => {
    const n = (raw || "").toLowerCase();
    if (n === "high" || n === "critical") return "High";
    if (n === "medium" || n === "moderate") return "Medium";
    return "Low";
  };

  const inputFocusStyle = (e) => { e.target.style.borderColor = "#853953"; };
  const inputBlurStyle = (e) => { e.target.style.borderColor = "#333"; };

  return (
    <div style={styles.page}>
      <div style={styles.bgGrid} />
      <div style={styles.bgGlow} />

      <div style={styles.inner}>
        {/* ── Header ── */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "40px", flexWrap: "wrap", gap: "20px" }}>
          <div>
            <div style={styles.eyebrow}>⬡ Drone Traffic Monitor</div>
            <h1 style={styles.h1}>Traffic<br/>Reports</h1>
            <p style={styles.subtitle}>// INCIDENT MANAGEMENT CONSOLE — LIVE DATABASE</p>
          </div>

          {/* Report to Authorities Button */}
          <button
            onClick={handleReportToAuthorities}
            disabled={sendingReport}
            style={{
              ...styles.btnAlert,
              opacity: sendingReport ? 0.6 : 1,
              animation: sendingReport ? "none" : undefined,
            }}
            onMouseEnter={e => e.currentTarget.style.background = "#612D53"}
            onMouseLeave={e => e.currentTarget.style.background = "#853953"}
          >
            <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
              {!sendingReport && (
                <span style={{
                  position: "absolute", top: "-2px", right: "-2px",
                  width: "8px", height: "8px", borderRadius: "50%",
                  background: "#4ade80",
                  animation: "pulse 1.5s infinite",
                }} />
              )}
              <MailIcon size={18} color="#F3F4F4" />
            </div>
            {sendingReport ? "TRANSMITTING..." : "REPORT TO AUTHORITIES"}
          </button>
        </div>

        {/* ── Stats Bar ── */}
        <div style={styles.statsBar}>
          {[
            { num: total, label: "TOTAL INCIDENTS" },
            { num: active, label: "ACTIVE NOW" },
            { num: highCount, label: "HIGH SEVERITY" },
            { num: `${avgDelay}m`, label: "AVG DELAY" },
          ].map((s, i) => (
            <div key={i} style={{ ...styles.statCell, borderRight: i < 3 ? "1px solid rgba(255,255,255,0.08)" : "none" }}>
              <div style={styles.statNum}>{loading ? "—" : s.num}</div>
              <div style={styles.statLabel}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* ── Form Panel ── */}
        <div style={styles.formPanel}>
          <div style={styles.formAccent} />
          <div style={{ paddingLeft: "8px" }}>
            <div style={styles.sectionLabel}>
              <PlusIcon size={16} color="#853953" />
              LOG NEW INCIDENT
            </div>

            <form onSubmit={handleSubmit}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "20px", marginBottom: "24px" }}>
                <div style={{ gridColumn: "span 2" }}>
                  <label style={styles.label}>Location *</label>
                  <input
                    name="location" placeholder="e.g. Main Street — Junction 5"
                    value={formData.location} onChange={handleChange}
                    style={styles.input} required
                    onFocus={inputFocusStyle} onBlur={inputBlurStyle}
                  />
                </div>

                <div>
                  <label style={styles.label}>Severity *</label>
                  <select name="severity" value={formData.severity} onChange={handleChange} style={styles.select}
                    onFocus={inputFocusStyle} onBlur={inputBlurStyle}>
                    <option value="Low">LOW</option>
                    <option value="Medium">MEDIUM</option>
                    <option value="High">HIGH</option>
                  </select>
                </div>

                <div>
                  <label style={styles.label}>Reason</label>
                  <input name="reason" placeholder="e.g. Accident, Congestion"
                    value={formData.reason} onChange={handleChange}
                    style={styles.input}
                    onFocus={inputFocusStyle} onBlur={inputBlurStyle}
                  />
                </div>

                <div>
                  <label style={styles.label}>Delay (min)</label>
                  <input type="number" name="delayMinutes" placeholder="0"
                    value={formData.delayMinutes} onChange={handleChange}
                    style={styles.input}
                    onFocus={inputFocusStyle} onBlur={inputBlurStyle}
                  />
                </div>

                <div>
                  <label style={styles.label}>Reported At *</label>
                  <input type="datetime-local" name="reportedAt"
                    value={formData.reportedAt} onChange={handleChange}
                    style={{ ...styles.input, colorScheme: "dark" }} required
                    onFocus={inputFocusStyle} onBlur={inputBlurStyle}
                  />
                </div>

                <div>
                  <label style={styles.label}>Cleared At</label>
                  <input type="datetime-local" name="clearedAt"
                    value={formData.clearedAt} onChange={handleChange}
                    style={{ ...styles.input, colorScheme: "dark" }}
                    onFocus={inputFocusStyle} onBlur={inputBlurStyle}
                  />
                </div>
              </div>

              <button type="submit" style={styles.btnPrimary}
                onMouseEnter={e => e.currentTarget.style.background = "#612D53"}
                onMouseLeave={e => e.currentTarget.style.background = "#853953"}>
                <PlusIcon size={16} color="#F3F4F4" />
                SUBMIT INCIDENT REPORT
              </button>
            </form>
          </div>
        </div>

        {/* ── Table Panel ── */}
        <div style={styles.tablePanel}>
          <div style={styles.tablePanelAccent} />
          <div style={styles.tablePanelInner}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "28px" }}>
              <div style={{ ...styles.sectionLabel, marginBottom: 0 }}>
                ALL INCIDENT RECORDS
                <span style={{
                  marginLeft: "8px",
                  background: "rgba(133,57,83,0.15)",
                  border: "1px solid rgba(133,57,83,0.4)",
                  color: "#853953",
                  fontSize: "10px",
                  letterSpacing: "2px",
                  padding: "3px 10px",
                  fontFamily: "'Courier New', monospace",
                }}>
                  {loading ? "—" : `${total} ENTRIES`}
                </span>
              </div>
              <button
                onClick={fetchReports} disabled={loading}
                style={{ ...styles.btnSecondary, opacity: loading ? 0.5 : 1 }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "#853953"; e.currentTarget.style.background = "rgba(133,57,83,0.08)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "#444"; e.currentTarget.style.background = "transparent"; }}
              >
                <RefreshIcon size={14} color="#F3F4F4" />
                {loading ? "SYNCING..." : "REFRESH"}
              </button>
            </div>

            {error && (
              <div style={{
                background: "rgba(133,57,83,0.1)", border: "1px solid rgba(133,57,83,0.4)",
                padding: "14px 20px", marginBottom: "20px", color: "#853953",
                fontSize: "12px", fontFamily: "'Courier New', monospace",
                display: "flex", alignItems: "center", gap: "10px",
              }}>
                <AlertIcon size={16} color="#853953" />
                ERROR: {error}
              </div>
            )}

            {/* Table Header */}
            <div style={styles.tableHeaderRow}>
              {["LOCATION", "SEVERITY", "REASON", "DELAY", "REPORTED", "CLEARED", "ACTION"].map((h, i) => (
                <div key={h} style={{ ...styles.th, textAlign: i === 3 || i === 6 ? "center" : "left" }}>{h}</div>
              ))}
            </div>

            {loading ? (
              <div style={{ textAlign: "center", padding: "64px", color: "#555", fontFamily: "'Courier New', monospace", fontSize: "13px" }}>
                <div style={{ fontSize: "28px", marginBottom: "16px", animation: "spin 1s linear infinite", display: "inline-block" }}>◌</div>
                <div style={{ letterSpacing: "3px" }}>LOADING INCIDENT DATA...</div>
              </div>
            ) : reports.length === 0 ? (
              <div style={{ textAlign: "center", padding: "64px", color: "#555", fontFamily: "'Courier New', monospace", fontSize: "13px", letterSpacing: "2px" }}>
                NO INCIDENTS RECORDED — DATABASE CLEAR
              </div>
            ) : (
              reports.map((report) => {
                const severityLabel = normalizeSeverity(report.severity);
                const config = SEVERITY_CONFIG[severityLabel];
                const isHovered = hoveredRow === report._id;
                return (
                  <div
                    key={report._id}
                    style={{
                      ...styles.tableRow,
                      background: isHovered ? "rgba(133,57,83,0.06)" : "transparent",
                    }}
                    onMouseEnter={() => setHoveredRow(report._id)}
                    onMouseLeave={() => setHoveredRow(null)}
                  >
                    <div style={styles.tdPrimary}>{report.location}</div>
                    <div style={styles.td}>
                      <span style={{
                        display: "inline-block",
                        padding: "3px 10px",
                        fontSize: "10px",
                        fontWeight: "700",
                        letterSpacing: "2px",
                        color: config.color,
                        background: config.bg,
                        border: `1px solid ${config.border}`,
                        fontFamily: "'Courier New', monospace",
                      }}>
                        {severityLabel.toUpperCase()}
                      </span>
                    </div>
                    <div style={styles.td}>{report.reason || "—"}</div>
                    <div style={{ ...styles.td, textAlign: "center" }}>{report.delayMinutes ? `${report.delayMinutes}m` : "—"}</div>
                    <div style={styles.td}>{new Date(report.reportedAt).toLocaleString()}</div>
                    <div style={styles.td}>
                      {report.clearedAt ? (
                        <span style={{ color: "#4ade80" }}>{new Date(report.clearedAt).toLocaleString()}</span>
                      ) : (
                        <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                          <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#853953", display: "inline-block", animation: "pulse 1.5s infinite" }} />
                          <span style={{ color: "#853953", fontWeight: "700" }}>ACTIVE</span>
                        </span>
                      )}
                    </div>
                    <div style={{ ...styles.td, textAlign: "center" }}>
                      <button
                        style={{ background: "none", border: "none", cursor: "pointer", padding: "4px", opacity: isHovered ? 1 : 0.4, transition: "opacity 0.2s" }}
                        title="Delete report"
                      >
                        <TrashIcon size={18} color="#853953" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Modal */}
      {modal && <Modal {...modal} onClose={() => setModal(null)} />}

      <style>{`
        @keyframes pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.5; transform: scale(0.85); } }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        input[type="datetime-local"]::-webkit-calendar-picker-indicator { filter: invert(0.6); cursor: pointer; }
        select option { background: #1a1a1a; color: #F3F4F4; }
      `}</style>
    </div>
  );
};

export default Reports;