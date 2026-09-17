import { useState, useMemo } from "react";

// ── Dummy Data ────────────────────────────────────────────────────────────────
const ALERTS = [
  {
    id: "ALT-001", type: "accident", severity: "critical",
    location: "Ghansoli — MIDC Road Junction",
    time: "2025-07-15 08:42:31", droneId: "DRN-07",
    description: "Multi-vehicle collision detected. 3 vehicles involved, lane 2 fully blocked. Emergency services dispatched. Traffic backing up 1.2km eastbound.",
    coordinates: "19.0330° N, 73.0200° E", status: "active",
  },
  {
    id: "ALT-002", type: "congestion", severity: "high",
    location: "Vashi — Palm Beach Road Near Sector 9",
    time: "2025-07-15 08:55:10", droneId: "DRN-03",
    description: "Severe congestion identified. Vehicle density 94% above baseline. Average speed reduced to 8 km/h. Estimated clearance: 45 minutes.",
    coordinates: "19.0760° N, 72.9980° E", status: "active",
  },
  {
    id: "ALT-003", type: "illegal_parking", severity: "medium",
    location: "Koparkhairane — Sector 19 Market Area",
    time: "2025-07-15 09:01:55", droneId: "DRN-11",
    description: "Two heavy vehicles parked illegally on the arterial road, reducing effective lane width by 40%. No-parking zone violation confirmed.",
    coordinates: "19.1030° N, 73.0030° E", status: "active",
  },
  {
    id: "ALT-004", type: "accident", severity: "critical",
    location: "Airoli — Mulund-Airoli Bridge Exit",
    time: "2025-07-15 09:12:44", droneId: "DRN-02",
    description: "Overturned freight vehicle blocking emergency lane. Fuel spillage detected. Hazmat protocol initiated. All lanes restricted.",
    coordinates: "19.1590° N, 72.9985° E", status: "active",
  },
  {
    id: "ALT-005", type: "congestion", severity: "low",
    location: "Ghansoli — Sector 6 Residential Area",
    time: "2025-07-15 09:18:02", droneId: "DRN-09",
    description: "Minor slowdown due to school zone activation. Traffic flow 22% below normal. Expected to normalize within 15 minutes.",
    coordinates: "19.0400° N, 73.0180° E", status: "resolved",
  },
  {
    id: "ALT-006", type: "illegal_parking", severity: "high",
    location: "Vashi — Sector 17 Market Road",
    time: "2025-07-15 09:25:17", droneId: "DRN-05",
    description: "Six vehicles parked in active bus lane causing cascade delays across 3 downstream intersections. Traffic warden alerted.",
    coordinates: "19.0680° N, 72.9985° E", status: "active",
  },
  {
    id: "ALT-007", type: "congestion", severity: "critical",
    location: "Palm Beach Road — Vashi to Airoli Stretch",
    time: "2025-07-15 09:31:48", droneId: "DRN-01",
    description: "Gridlock condition across 2.8km stretch. Zero movement detected for 6+ minutes. Signal override recommended. Alternate routes activated.",
    coordinates: "19.0900° N, 72.9950° E", status: "active",
  },
  {
    id: "ALT-008", type: "accident", severity: "medium",
    location: "Koparkhairane — Underpass Near Sector 12",
    time: "2025-07-15 09:38:59", droneId: "DRN-08",
    description: "Minor rear-end collision. Vehicles moved to shoulder. Single lane obstruction. Slow-moving traffic for approximately 600m.",
    coordinates: "19.0950° N, 73.0050° E", status: "monitoring",
  },
  {
    id: "ALT-009", type: "illegal_parking", severity: "low",
    location: "Airoli — Sector 3 Parking Zone",
    time: "2025-07-15 09:44:22", droneId: "DRN-06",
    description: "Passenger vehicle in loading bay. No immediate traffic impact. Penalty notice queued for enforcement unit.",
    coordinates: "19.1550° N, 72.9990° E", status: "resolved",
  },
  {
    id: "ALT-010", type: "congestion", severity: "high",
    location: "Airoli — Mulund Check Naka Approach",
    time: "2025-07-15 09:50:05", droneId: "DRN-04",
    description: "Bridge toll plaza backup extending 900m. ETC lane malfunction contributing to delay. Manual override requested.",
    coordinates: "19.1620° N, 72.9970° E", status: "active",
  },
  {
    id: "ALT-011", type: "accident", severity: "high",
    location: "Ghansoli — Reliance Corporate Park Road",
    time: "2025-07-15 10:02:33", droneId: "DRN-10",
    description: "Heavy truck sideswipe with barrier. Debris on road surface. One lane closed pending clearance crew arrival.",
    coordinates: "19.0500° N, 73.0205° E", status: "monitoring",
  },
  {
    id: "ALT-012", type: "congestion", severity: "medium",
    location: "Vashi — Sion-Panvel Highway Exit",
    time: "2025-07-15 10:11:47", droneId: "DRN-12",
    description: "Peak hour surge causing 35% above-normal vehicle density. Managed by existing signal timing. Monitoring ongoing.",
    coordinates: "19.0710° N, 72.9970° E", status: "monitoring",
  },
];
// ── Config ────────────────────────────────────────────────────────────────────
const SEVERITY_CONFIG = {
  critical: { color: "#ff4444", bg: "rgba(255,68,68,0.12)", border: "rgba(255,68,68,0.35)", label: "CRITICAL" },
  high:     { color: "#ff8c00", bg: "rgba(255,140,0,0.12)",  border: "rgba(255,140,0,0.35)",  label: "HIGH"     },
  medium:   { color: "#853953", bg: "rgba(133,57,83,0.12)",  border: "rgba(133,57,83,0.35)",  label: "MEDIUM"   },
  low:      { color: "#4ade80", bg: "rgba(74,222,128,0.10)", border: "rgba(74,222,128,0.30)", label: "LOW"      },
};

const STATUS_CONFIG = {
  active:     { color: "#ff4444", label: "ACTIVE"     },
  monitoring: { color: "#ff8c00", label: "MONITORING" },
  resolved:   { color: "#4ade80", label: "RESOLVED"   },
};

const TYPE_LABELS = {
  accident:        "Accident",
  congestion:      "Congestion",
  illegal_parking: "Illegal Parking",
};

// ── Icons ─────────────────────────────────────────────────────────────────────
function AccidentIcon({ size = 22, color = "#ff4444" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M12 3L2 20h20L12 3Z" stroke={color} strokeWidth="1.8" strokeLinejoin="round"/>
      <line x1="12" y1="9" x2="12" y2="14" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <circle cx="12" cy="17" r="1" fill={color}/>
    </svg>
  );
}

function CongestionIcon({ size = 22, color = "#ff8c00" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <rect x="2" y="9" width="5" height="8" rx="1.5" stroke={color} strokeWidth="1.6"/>
      <rect x="9" y="7" width="5" height="10" rx="1.5" stroke={color} strokeWidth="1.6"/>
      <rect x="17" y="5" width="5" height="12" rx="1.5" stroke={color} strokeWidth="1.6"/>
      <line x1="2" y1="20" x2="22" y2="20" stroke={color} strokeWidth="1.5"/>
    </svg>
  );
}

function ParkingIcon({ size = 22, color = "#853953" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <rect x="3" y="3" width="18" height="18" rx="3" stroke={color} strokeWidth="1.6"/>
      <path d="M9 7h4.5a3 3 0 0 1 0 6H9V7Z" stroke={color} strokeWidth="1.6" strokeLinejoin="round"/>
      <line x1="9" y1="13" x2="9" y2="17" stroke={color} strokeWidth="1.8" strokeLinecap="round"/>
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <circle cx="11" cy="11" r="7" stroke="#999" strokeWidth="1.8"/>
      <line x1="16.5" y1="16.5" x2="21" y2="21" stroke="#999" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <line x1="5" y1="5" x2="19" y2="19" stroke="#666" strokeWidth="2" strokeLinecap="round"/>
      <line x1="19" y1="5" x2="5" y2="19" stroke="#666" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

function LocationIcon({ color = "#853953" }) {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7Z" stroke={color} strokeWidth="1.8"/>
      <circle cx="12" cy="9" r="2.5" stroke={color} strokeWidth="1.6"/>
    </svg>
  );
}

function DroneIcon({ color = "#666" }) {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
      <rect x="9" y="9" width="6" height="6" rx="1" stroke={color} strokeWidth="1.6"/>
      <line x1="9" y1="9" x2="4" y2="4" stroke={color} strokeWidth="1.4"/>
      <line x1="15" y1="9" x2="20" y2="4" stroke={color} strokeWidth="1.4"/>
      <line x1="9" y1="15" x2="4" y2="20" stroke={color} strokeWidth="1.4"/>
      <line x1="15" y1="15" x2="20" y2="20" stroke={color} strokeWidth="1.4"/>
      <circle cx="4" cy="4" r="2.5" stroke={color} strokeWidth="1.4"/>
      <circle cx="20" cy="4" r="2.5" stroke={color} strokeWidth="1.4"/>
      <circle cx="4" cy="20" r="2.5" stroke={color} strokeWidth="1.4"/>
      <circle cx="20" cy="20" r="2.5" stroke={color} strokeWidth="1.4"/>
    </svg>
  );
}

// ── Helper ────────────────────────────────────────────────────────────────────
function getTypeIcon(type, severity) {
  const color = SEVERITY_CONFIG[severity]?.color || "#853953";
  if (type === "accident")        return <AccidentIcon color={color}/>;
  if (type === "congestion")      return <CongestionIcon color={color}/>;
  if (type === "illegal_parking") return <ParkingIcon color={color}/>;
  return null;
}

// ── Modal ─────────────────────────────────────────────────────────────────────
function AlertModal({ alert, onClose }) {
  if (!alert) return null;
  const sev  = SEVERITY_CONFIG[alert.severity];
  const stat = STATUS_CONFIG[alert.status];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(6px)" }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl mx-4 p-0 overflow-hidden"
        style={{
          background: "#ffffff",
          border: `1px solid ${sev.border}`,
          boxShadow: `0 0 60px ${sev.color}22, 0 24px 60px rgba(0,0,0,0.15)`,
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Top accent bar */}
        <div style={{ height: "3px", background: `linear-gradient(90deg, ${sev.color}, ${sev.color}44, transparent)` }}/>

        {/* Header */}
        <div className="flex items-start justify-between p-8 pb-6">
          <div className="flex items-start gap-4">
            <div className="flex items-center justify-center w-12 h-12 shrink-0"
              style={{ background: sev.bg, border: `1px solid ${sev.border}` }}>
              {getTypeIcon(alert.type, alert.severity)}
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <span className="text-xs font-bold tracking-widest px-3 py-1"
                  style={{ background: sev.bg, color: sev.color, border: `1px solid ${sev.border}` }}>
                  {sev.label}
                </span>
                <span className="text-xs tracking-widest" style={{ color: "#999" }}>{alert.id}</span>
              </div>
              <h2 className="text-lg font-black uppercase tracking-wide mt-2" style={{ color: "#2C2C2C", letterSpacing: "-0.5px" }}>
                {TYPE_LABELS[alert.type]}
              </h2>
            </div>
          </div>
          <button onClick={onClose}
            className="p-2 transition-colors duration-150"
            style={{ background: "#f3f4f4" }}
            onMouseEnter={e => e.currentTarget.style.background = "#e5e7eb"}
            onMouseLeave={e => e.currentTarget.style.background = "#f3f4f4"}>
            <CloseIcon/>
          </button>
        </div>

        {/* Body */}
        <div className="px-8 pb-8 space-y-6">
          {/* Description */}
          <div style={{ background: "#f9fafb", border: "1px solid #e5e7eb", padding: "16px" }}>
            <p className="text-xs tracking-widest uppercase mb-2" style={{ color: "#999" }}>Incident Report</p>
            <p className="text-sm leading-relaxed" style={{ color: "#666" }}>{alert.description}</p>
          </div>

          {/* Meta grid */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Location", value: alert.location },
              { label: "Coordinates", value: alert.coordinates },
              { label: "Timestamp", value: alert.time },
              { label: "Reporting Drone", value: alert.droneId },
            ].map(({ label, value }) => (
              <div key={label} style={{ background: "#f9fafb", border: "1px solid #e5e7eb", padding: "14px" }}>
                <p className="text-xs tracking-widest uppercase mb-1" style={{ color: "#999" }}>{label}</p>
                <p className="text-xs font-bold" style={{ color: "#2C2C2C" }}>{value}</p>
              </div>
            ))}
          </div>

          {/* Status + Actions */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full inline-block animate-pulse" style={{ background: stat.color }}/>
              <span className="text-xs font-bold tracking-widest" style={{ color: stat.color }}>{stat.label}</span>
            </div>
            <div className="flex gap-3">
              <button className="px-6 py-3 text-xs font-bold tracking-widest uppercase transition-all duration-200"
                style={{ border: "1px solid #e5e7eb", color: "#666" }}
                onMouseEnter={e => { e.currentTarget.style.background = "#f3f4f4"; e.currentTarget.style.color = "#2C2C2C"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#666"; }}>
                DISMISS
              </button>
              <button className="px-6 py-3 text-xs font-bold tracking-widest uppercase transition-all duration-200"
                style={{ background: "#853953", color: "#F3F4F4" }}
                onMouseEnter={e => e.currentTarget.style.background = "#612D53"}
                onMouseLeave={e => e.currentTarget.style.background = "#853953"}>
                DISPATCH UNIT
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Alert Card ────────────────────────────────────────────────────────────────
function AlertCard({ alert, onClick }) {
  const [hovered, setHovered] = useState(false);
  const sev  = SEVERITY_CONFIG[alert.severity];
  const stat = STATUS_CONFIG[alert.status];
  const isCritical = alert.severity === "critical";

  return (
    <div
      onClick={() => onClick(alert)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative cursor-pointer transition-all duration-300"
      style={{
        background: hovered
          ? "#ffffff"
          : "#f9fafb",
        border: `1px solid ${hovered ? sev.border : "#e5e7eb"}`,
        boxShadow: hovered
          ? `0 8px 40px ${sev.color}18, 0 0 0 1px ${sev.border}`
          : "none",
        transform: hovered ? "translateY(-2px)" : "translateY(0)",
      }}
    >
      {/* Critical pulse bar */}
      {isCritical && (
        <div className="absolute top-0 left-0 right-0 h-px" style={{
          background: `linear-gradient(90deg, transparent, ${sev.color}, transparent)`,
          animation: "pulse 2s ease-in-out infinite",
        }}/>
      )}

      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          {/* Left: icon + info */}
          <div className="flex items-start gap-4 flex-1 min-w-0">
            <div className="flex items-center justify-center w-11 h-11 shrink-0 transition-all duration-300"
              style={{
                background: hovered ? sev.bg : "#f3f4f7",
                border: `1px solid ${hovered ? sev.border : "#e5e7eb"}`,
              }}>
              {getTypeIcon(alert.type, alert.severity)}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <span className="text-xs font-bold tracking-widest px-2 py-0.5"
                  style={{ background: sev.bg, color: sev.color, border: `1px solid ${sev.border}` }}>
                  {sev.label}
                </span>
                <span className="text-xs font-bold tracking-wide uppercase" style={{ color: "#2C2C2C" }}>
                  {TYPE_LABELS[alert.type]}
                </span>
                <span className="text-xs" style={{ color: "#999" }}>{alert.id}</span>
              </div>

              <div className="flex items-center gap-1 mb-2">
                <LocationIcon color={hovered ? sev.color : "#999"}/>
                <span className="text-xs truncate" style={{ color: "#666" }}>{alert.location}</span>
              </div>

              <p className="text-xs leading-relaxed line-clamp-2" style={{ color: "#666" }}>
                {alert.description}
              </p>
            </div>
          </div>

          {/* Right: status + time + cta */}
          <div className="flex flex-col items-end gap-3 shrink-0">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full"
                style={{ background: stat.color, boxShadow: alert.status === "active" ? `0 0 6px ${stat.color}` : "none" }}/>
              <span className="text-xs tracking-widest font-bold" style={{ color: stat.color }}>{stat.label}</span>
            </div>

            <div className="flex items-center gap-1">
              <DroneIcon color="#999"/>
              <span className="text-xs" style={{ color: "#999" }}>{alert.droneId}</span>
            </div>

            <span className="text-xs" style={{ color: "#999" }}>
              {alert.time.split(" ")[1]}
            </span>

            <div className="text-xs font-bold tracking-wider uppercase px-4 py-2 transition-all duration-200"
              style={{
                background: hovered ? "#853953" : "#f3f4f7",
                color: hovered ? "#F3F4F4" : "#853953",
                border: "1px solid rgba(133,57,83,0.3)",
              }}>
              VIEW →
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Filter Button ─────────────────────────────────────────────────────────────
function FilterBtn({ active, onClick, children, accentColor = "#853953" }) {
  return (
    <button onClick={onClick}
      className="px-4 py-2 text-xs font-bold tracking-widest uppercase transition-all duration-200"
      style={{
        background: active ? "#853953" : "#ffffff",
        color: active ? "#F3F4F4" : "#2C2C2C",
        border: `1px solid ${active ? "#853953" : "#e5e7eb"}`,
      }}
      onMouseEnter={e => { if (!active) { e.currentTarget.style.borderColor = "#853953"; e.currentTarget.style.color = "#853953"; }}}
      onMouseLeave={e => { if (!active) { e.currentTarget.style.borderColor = "#e5e7eb"; e.currentTarget.style.color = "#2C2C2C"; }}}>
      {children}
    </button>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function AlertsPage() {
  const [search,        setSearch]        = useState("");
  const [typeFilter,    setTypeFilter]    = useState("all");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [selectedAlert, setSelectedAlert] = useState(null);

  const filtered = useMemo(() => {
    return ALERTS.filter(a => {
      const matchType     = typeFilter    === "all" || a.type     === typeFilter;
      const matchSeverity = severityFilter === "all" || a.severity === severityFilter;
      const matchSearch   = search === "" || [a.id, a.location, a.description, a.droneId]
        .join(" ").toLowerCase().includes(search.toLowerCase());
      return matchType && matchSeverity && matchSearch;
    });
  }, [search, typeFilter, severityFilter]);

  const criticalCount = ALERTS.filter(a => a.severity === "critical" && a.status === "active").length;
  const activeCount   = ALERTS.filter(a => a.status === "active").length;
  const resolvedCount = ALERTS.filter(a => a.status === "resolved").length;

  return (
    <div style={{
      background: "#F3F4F4",
      color: "#2C2C2C",
      minHeight: "100vh",
    }}>
      {/* Background grid - removed */}

      <div className="relative">
        {/* ── Page Header ── */}
        <div style={{ background: "#ffffff", borderBottom: "1px solid #e5e7eb", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
          <div className="max-w-7xl mx-auto px-8 py-8">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-1 h-8" style={{ background: "#853953" }}/>
                  <p className="text-xs tracking-widest uppercase" style={{ color: "#853953" }}>
                    Incident Command
                  </p>
                </div>
                <h1 className="text-5xl font-black leading-none" style={{ color: "#2C2C2C", letterSpacing: "-2px" }}>
                  ALERT<br />
                  <span style={{ color: "#853953" }}>MONITOR</span>
                </h1>
              </div>

              {/* Live summary cards */}
              <div className="flex gap-3">
                {[
                  { label: "Critical Active", value: criticalCount, color: "#ff4444" },
                  { label: "Total Active",    value: activeCount,   color: "#ff8c00" },
                  { label: "Resolved",        value: resolvedCount, color: "#4ade80" },
                ].map(({ label, value, color }) => (
                  <div key={label} className="px-6 py-4 text-center"
                    style={{
                      background: "#ffffff",
                      border: "1px solid #e5e7eb",
                      boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                    }}>
                    <div className="text-3xl font-black mb-1" style={{ color }}>{value}</div>
                    <div className="text-xs tracking-widest uppercase" style={{ color: "#666" }}>{label}</div>
                  </div>
                ))}

                {/* Live indicator */}
                <div className="px-6 py-4 flex flex-col items-center justify-center"
                  style={{ background: "rgba(255,68,68,0.1)", border: "1px solid rgba(255,68,68,0.3)" }}>
                  <span className="w-3 h-3 rounded-full mb-2" style={{ background: "#ff4444", boxShadow: "0 0 10px #ff4444", animation: "ping 1.5s ease-in-out infinite" }}/>
                  <span className="text-xs tracking-widest font-bold" style={{ color: "#ff4444" }}>LIVE</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Controls ── */}
        <div className="max-w-7xl mx-auto px-8 py-6">
          <div className="flex flex-col gap-5">
            {/* Search */}
            <div className="relative" style={{ maxWidth: "480px" }}>
              <div className="absolute left-4 top-1/2 -translate-y-1/2"><SearchIcon/></div>
              <input
                type="text"
                placeholder="Search by ID, location, description, drone..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{
                  width: "100%",
                  background: "#ffffff",
                  border: "1px solid #e5e7eb",
                  color: "#2C2C2C",
                  fontSize: "12px",
                  padding: "12px 16px 12px 40px",
                  outline: "none",
                  letterSpacing: "0.05em",
                }}
                onFocus={e => e.target.style.borderColor = "#853953"}
                onBlur={e  => e.target.style.borderColor = "#e5e7eb"}
              />
            </div>

            {/* Filters row */}
            <div className="flex flex-wrap items-center gap-6">
              {/* Type filter */}
              <div className="flex items-center gap-2">
                <span className="text-xs tracking-widest uppercase mr-1" style={{ color: "#999" }}>Type:</span>
                <div className="flex gap-1">
                  {[
                    { key: "all",            label: "All Types"  },
                    { key: "accident",       label: "Accident"   },
                    { key: "congestion",     label: "Congestion" },
                    { key: "illegal_parking",label: "Parking"    },
                  ].map(({ key, label }) => (
                    <FilterBtn key={key} active={typeFilter === key} onClick={() => setTypeFilter(key)}>{label}</FilterBtn>
                  ))}
                </div>
              </div>

              {/* Severity filter */}
              <div className="flex items-center gap-2">
                <span className="text-xs tracking-widest uppercase mr-1" style={{ color: "#999" }}>Severity:</span>
                <div className="flex gap-1">
                  {[
                    { key: "all",      label: "All"      },
                    { key: "critical", label: "Critical" },
                    { key: "high",     label: "High"     },
                    { key: "medium",   label: "Medium"   },
                    { key: "low",      label: "Low"      },
                  ].map(({ key, label }) => (
                    <FilterBtn key={key} active={severityFilter === key} onClick={() => setSeverityFilter(key)}>{label}</FilterBtn>
                  ))}
                </div>
              </div>

              {/* Result count */}
              <span className="text-xs tracking-widest ml-auto" style={{ color: "#999" }}>
                {filtered.length} / {ALERTS.length} ALERTS
              </span>
            </div>
          </div>
        </div>

        {/* ── Critical Banner ── */}
        {criticalCount > 0 && severityFilter === "all" && typeFilter === "all" && search === "" && (
          <div className="max-w-7xl mx-auto px-8 mb-2">
            <div className="flex items-center gap-4 px-6 py-3"
              style={{
                background: "rgba(255,68,68,0.1)",
                border: "1px solid rgba(255,68,68,0.3)",
                borderLeft: "3px solid #ff4444",
              }}>
              <span className="w-2 h-2 rounded-full shrink-0" style={{ background: "#ff4444", animation: "ping 1s ease-in-out infinite" }}/>
              <span className="text-xs font-bold tracking-widest uppercase" style={{ color: "#ff4444" }}>
                {criticalCount} Critical incident{criticalCount > 1 ? "s" : ""} requiring immediate attention
              </span>
            </div>
          </div>
        )}

        {/* ── Alert List ── */}
        <div className="max-w-7xl mx-auto px-8 pb-16">
          {filtered.length === 0 ? (
            <div className="py-24 text-center"
              style={{ border: "1px solid #e5e7eb", background: "#ffffff" }}>
              <p className="text-xs tracking-widest uppercase mb-2" style={{ color: "#999" }}>No Results</p>
              <p className="text-sm" style={{ color: "#666" }}>No alerts match your current filters.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {/* Pinned criticals first */}
              {filtered.filter(a => a.severity === "critical").length > 0 && severityFilter !== "critical" && (
                <div className="text-xs tracking-widest uppercase py-2 mb-1" style={{ color: "#ff444499", borderBottom: "1px solid rgba(255,68,68,0.2)" }}>
                  ▲ Critical Priority
                </div>
              )}
              {filtered
                .sort((a, b) => {
                  const order = { critical: 0, high: 1, medium: 2, low: 3 };
                  return order[a.severity] - order[b.severity];
                })
                .map(alert => (
                  <AlertCard key={alert.id} alert={alert} onClick={setSelectedAlert}/>
                ))
              }
            </div>
          )}
        </div>
      </div>

      {/* ── Modal ── */}
      <AlertModal alert={selectedAlert} onClose={() => setSelectedAlert(null)}/>

      {/* ── Animations ── */}
      <style>{`
        @keyframes ping {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
}
