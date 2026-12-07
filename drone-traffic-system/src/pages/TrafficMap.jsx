import { useEffect, useRef, useState, useCallback } from "react";

// ── CDN URLs ──────────────────────────────────────────────────────────────────
const LEAFLET_CSS = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
const LEAFLET_JS  = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
const HEAT_JS     = "https://unpkg.com/leaflet.heat@0.2.0/dist/leaflet-heat.js";

// ── Script / CSS loaders ──────────────────────────────────────────────────────
function loadCSS(href) {
  if (document.querySelector(`link[href="${href}"]`)) return;
  const l = document.createElement("link");
  l.rel = "stylesheet"; l.href = href;
  document.head.appendChild(l);
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) { resolve(); return; }
    const s = document.createElement("script");
    s.src = src; s.async = true;
    s.onload = resolve;
    s.onerror = () => reject(new Error(`Failed to load: ${src}`));
    document.head.appendChild(s);
  });
}

async function loadLeaflet() {
  loadCSS(LEAFLET_CSS);
  await loadScript(LEAFLET_JS);
  await new Promise(r => setTimeout(r, 80));
  await loadScript(HEAT_JS);
  await new Promise(r => setTimeout(r, 80));
}

// ── CSV parser ────────────────────────────────────────────────────────────────
async function fetchCSV(path) {
  try {
    const res  = await fetch(path);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    const rows = text.trim().split("\n");
    const headers = rows[0].split(",").map(h => h.trim());
    const data = [];
    for (let i = 1; i < rows.length; i++) {
      const vals = rows[i].split(",");
      if (vals.length < headers.length) continue;
      const row = {};
      headers.forEach((h, idx) => { row[h] = vals[idx]?.trim() ?? ""; });
      const lat = parseFloat(row.latitude);
      const lng = parseFloat(row.longitude);
      const density = parseFloat(row.traffic_density);
      if (isNaN(lat) || isNaN(lng) || isNaN(density)) continue;
      data.push({ lat, lng, density, reason: row.reason || "Unknown" });
    }
    return data;
  } catch (err) {
    console.error("[TrafficMap] CSV load failed:", err);
    return [];
  }
}

// ── Severity from density + reason ───────────────────────────────────────────
function getSeverity(density, reason) {
  const r = reason.toLowerCase();
  if (r.includes("accident"))                           return density > 0.8 ? "critical" : "high";
  if (r.includes("heavy traffic") && density > 0.8)    return "critical";
  if (r.includes("heavy traffic") && density > 0.6)    return "high";
  if (r.includes("signal issue"))                       return "high";
  if (r.includes("road construction"))                  return "medium";
  if (r.includes("event crowd"))                        return "medium";
  if (density < 0.35)                                   return "low";
  return "medium";
}

function getType(reason) {
  const r = reason.toLowerCase();
  if (r.includes("accident"))  return "accident";
  if (r.includes("parking"))   return "parking";
  return "congestion";
}

// ── Severity palette ──────────────────────────────────────────────────────────
const SEV = {
  critical: { color: "#ff4444", bg: "rgba(255,68,68,0.12)",  border: "rgba(255,68,68,0.35)"  },
  high:     { color: "#ff8c00", bg: "rgba(255,140,0,0.12)",  border: "rgba(255,140,0,0.35)"  },
  medium:   { color: "#853953", bg: "rgba(133,57,83,0.12)",  border: "rgba(133,57,83,0.35)"  },
  low:      { color: "#4ade80", bg: "rgba(74,222,128,0.10)", border: "rgba(74,222,128,0.3)"  },
};

// ── Marker icon builder ───────────────────────────────────────────────────────
function makeIconURL(type, severity) {
  const c = SEV[severity]?.color ?? "#853953";
  const body = {
    accident:   `<path d="M16 4L4 26h24L16 4Z" stroke="${c}" stroke-width="2" stroke-linejoin="round" fill="rgba(0,0,0,0.75)"/>
                 <line x1="16" y1="11" x2="16" y2="18" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/>
                 <circle cx="16" cy="21.5" r="2" fill="${c}"/>`,
    congestion: `<rect x="4"  y="16" width="6"  height="10" rx="1.5" stroke="${c}" stroke-width="1.8" fill="rgba(0,0,0,0.75)"/>
                 <rect x="12" y="11" width="6"  height="15" rx="1.5" stroke="${c}" stroke-width="1.8" fill="rgba(0,0,0,0.75)"/>
                 <rect x="20" y="6"  width="6"  height="20" rx="1.5" stroke="${c}" stroke-width="1.8" fill="rgba(0,0,0,0.75)"/>`,
    parking:    `<rect x="4" y="4" width="24" height="24" rx="4" stroke="${c}" stroke-width="2" fill="rgba(0,0,0,0.75)"/>
                 <path d="M11 9h6a4 4 0 0 1 0 8h-6V9Z" stroke="${c}" stroke-width="2" stroke-linejoin="round" fill="none"/>
                 <line x1="11" y1="17" x2="11" y2="23" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/>`,
  }[type] ?? "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">${body}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// ── Popup HTML builder ────────────────────────────────────────────────────────
function makePopupHTML(row) {
  const sev   = SEV[row.severity];
  const type  = { accident: "ACCIDENT", congestion: "CONGESTION", parking: "PARKING" }[row.type] ?? "INCIDENT";
  const pct   = (row.density * 100).toFixed(0);
  const bar   = `<div style="height:3px;background:rgba(255,255,255,0.07);border-radius:2px;margin:8px 0 10px">
                   <div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#4ade80,${sev.color});border-radius:2px;transition:width .4s"></div>
                 </div>`;
  const now   = new Date();
  const ts    = `${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}`;
  return `
    <div style="background:#0e0709;border:1px solid ${sev.color}44;font-family:'Courier New',monospace;padding:16px 18px;min-width:240px;max-width:280px">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">
        <span style="padding:2px 8px;font-size:8px;font-weight:bold;letter-spacing:.12em;
          background:${sev.bg};color:${sev.color};border:1px solid ${sev.border}">
          ${row.severity.toUpperCase()}
        </span>
        <span style="font-size:8px;color:#555;letter-spacing:.1em">${type}</span>
      </div>
      <div style="font-size:12px;font-weight:900;color:#F3F4F4;letter-spacing:-.3px;margin-bottom:4px">${row.reason}</div>
      <div style="font-size:9px;color:#666;margin-bottom:2px">📍 ${row.lat.toFixed(4)}°N, ${row.lng.toFixed(4)}°E</div>
      ${bar}
      <div style="display:flex;align-items:center;justify-content:space-between">
        <div>
          <span style="font-size:8px;color:#444;letter-spacing:.1em">DENSITY&nbsp;</span>
          <span style="font-size:13px;font-weight:900;color:${sev.color}">${pct}%</span>
        </div>
        <div style="display:flex;align-items:center;gap:5px">
          <span style="width:5px;height:5px;border-radius:50%;background:${sev.color};box-shadow:0 0 6px ${sev.color}"></span>
          <span style="font-size:8px;color:${sev.color};font-weight:bold;letter-spacing:.1em">● ACTIVE · ${ts}</span>
        </div>
      </div>
    </div>`;
}

// ── Inline SVG React icons ────────────────────────────────────────────────────
const AccidentSVG = ({ c = "#ff4444" }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
    <path d="M12 3L2 20h20L12 3Z" stroke={c} strokeWidth="1.8" strokeLinejoin="round"/>
    <line x1="12" y1="9" x2="12" y2="14" stroke={c} strokeWidth="2" strokeLinecap="round"/>
    <circle cx="12" cy="17" r="1.2" fill={c}/>
  </svg>
);
const CongSVG = ({ c = "#ff8c00" }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
    <rect x="2"  y="14" width="4" height="8" rx="1" stroke={c} strokeWidth="1.6"/>
    <rect x="8"  y="9"  width="4" height="13" rx="1" stroke={c} strokeWidth="1.6"/>
    <rect x="14" y="4"  width="4" height="18" rx="1" stroke={c} strokeWidth="1.6"/>
  </svg>
);
const ParkSVG = ({ c = "#853953" }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
    <rect x="3" y="3" width="18" height="18" rx="3" stroke={c} strokeWidth="1.7"/>
    <path d="M9 7h4a3 3 0 0 1 0 6H9V7Z" stroke={c} strokeWidth="1.7" strokeLinejoin="round"/>
    <line x1="9" y1="13" x2="9" y2="17" stroke={c} strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

// ── Main Component ────────────────────────────────────────────────────────────
export default function TrafficMap() {
  const mapDivRef   = useRef(null);   // DOM node for Leaflet
  const mapRef      = useRef(null);   // L.Map instance
  const heatRef     = useRef(null);   // heatLayer instance
  const baseHeat    = useRef([]);     // original CSV heat points (never mutated)

  const [status,     setStatus]     = useState("loading"); // loading | ready | error
  const [csvRows,    setCsvRows]     = useState([]);
  const [trafficLvl, setTrafficLvl] = useState(0);
  const [lastUpdate, setLastUpdate] = useState("--:--:--");
  const [pulseZone,  setPulseZone]  = useState("—");

  // Derived counts
  const accidents  = csvRows.filter(r => r.type === "accident").length;
  const congestion = csvRows.filter(r => r.type === "congestion").length;
  const parking    = csvRows.filter(r => r.type === "parking").length;
  const highAlerts = csvRows.filter(r => r.severity === "critical" || r.severity === "high").length;

  // ── Step 1: load CSV, then load Leaflet, then init map ──
  useEffect(() => {
    let cancelled = false;

    (async () => {
      // 1. Fetch + parse CSV
      const raw = await fetchCSV("/traffic_data.csv");
      if (cancelled) return;

      if (raw.length === 0) {
        setStatus("error");
        return;
      }

      // 2. Enrich with type + severity
      const rows = raw.map(r => ({
        ...r,
        type:     getType(r.reason),
        severity: getSeverity(r.density, r.reason),
      }));

      setCsvRows(rows);

      // 3. Build initial heat points
      const heatPts = rows.map(r => [r.lat, r.lng, r.density]);
      baseHeat.current = heatPts;

      // 4. Load Leaflet + heat plugin
      try {
        await loadLeaflet();
      } catch (e) {
        console.error("[TrafficMap] Script load error:", e);
        if (!cancelled) setStatus("error");
        return;
      }
      if (cancelled) return;

      const L = window.L;
      if (!L || !L.heatLayer) {
        console.error("[TrafficMap] L or L.heatLayer unavailable");
        setStatus("error");
        return;
      }

      // 5. Init map
      const map = L.map(mapDivRef.current, {
        center: [25.5360, 84.8517],
        zoom: 13,
        zoomControl: false,
        attributionControl: false,
      });

      // OSM tiles (no API key) darkened via CSS filter on .dtm-dark-tiles
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        subdomains: "abc",
        maxZoom: 19,
        className: "dtm-dark-tiles",
        attribution: "© OpenStreetMap",
      }).addTo(map);

      L.control.attribution({ prefix: false, position: "bottomleft" })
        .addAttribution('<span style="color:#444;font-size:9px;font-family:\'Courier New\'">© OpenStreetMap · DroneTrafficMonitor</span>')
        .addTo(map);

      L.control.zoom({ position: "bottomright" }).addTo(map);

      // 6. Heatmap layer
      const heat = L.heatLayer(heatPts, {
        radius: 36,
        blur: 26,
        maxZoom: 17,
        max: 1.0,
        gradient: { 0.0: "#00ff44", 0.3: "#aaff00", 0.55: "#ffcc00", 0.75: "#ff6600", 1.0: "#ff0000" },
      }).addTo(map);
      heatRef.current = heat;

      // 7. Markers — one per CSV row (cluster nearby by skipping duplicates within 50m)
      const placed = [];
      rows.forEach(row => {
        // deduplicate very close points
        const tooClose = placed.some(p => Math.abs(p[0] - row.lat) < 0.0003 && Math.abs(p[1] - row.lng) < 0.0003);
        if (tooClose) return;
        placed.push([row.lat, row.lng]);

        const icon = L.icon({
          iconUrl:    makeIconURL(row.type, row.severity),
          iconSize:   [32, 32],
          iconAnchor: [16, 16],
          popupAnchor:[0, -20],
        });

        L.marker([row.lat, row.lng], { icon })
          .bindPopup(L.popup({ className: "dtm-popup", maxWidth: 300, closeButton: true })
            .setContent(makePopupHTML(row)))
          .addTo(map);
      });

      // 8. Initial stats
      const avg = heatPts.reduce((s, p) => s + p[2], 0) / heatPts.length;
      setTrafficLvl(Math.round(avg * 100));

      // Find peak zone
      const peak = rows.reduce((a, b) => a.density > b.density ? a : b);
      setPulseZone(`${peak.reason} · ${peak.lat.toFixed(3)}°N`);

      mapRef.current = map;
      setStatus("ready");
    })();

    return () => {
      cancelled = true;
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }
      heatRef.current = null;
    };
  }, []);

  // ── Step 2: real-time heatmap jitter (only after map is ready) ──
  useEffect(() => {
    if (status !== "ready") return;

    const zones = [
      "High Traffic Zone - IIT Patna Main Gate", 
      "Accident Zone - Bihta Market", 
      "Congestion Zone - Bihta-Sarmera Road", 
      "Event Zone - IIT Patna Campus", 
      "Construction Zone - NH-922 Bihta"
    ];

    const tick = () => {
      if (!heatRef.current || baseHeat.current.length === 0) return;

      const jittered = baseHeat.current.map(([lat, lng, intensity]) => [
        lat + (Math.random() - 0.5) * 0.003,
        lng + (Math.random() - 0.5) * 0.003,
        Math.min(1, Math.max(0.05, intensity + (Math.random() - 0.5) * 0.12)),
      ]);

      heatRef.current.setLatLngs(jittered);

      const avg = jittered.reduce((s, p) => s + p[2], 0) / jittered.length;
      setTrafficLvl(Math.round(avg * 100));

      const now = new Date();
      setLastUpdate(
        `${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}:${String(now.getSeconds()).padStart(2,"0")}`
      );
      setPulseZone(zones[Math.floor(Math.random() * zones.length)]);
    };

    const id = setInterval(tick, 4000);
    return () => clearInterval(id);
  }, [status]);

  // ── Derived UI values ──────────────────────────────────────────────────────
  const lvlColor = trafficLvl > 80 ? "#ff4444" : trafficLvl > 55 ? "#ff8c00" : trafficLvl > 35 ? "#ffcc00" : "#4ade80";
  const lvlLabel = trafficLvl > 80 ? "CRITICAL" : trafficLvl > 55 ? "HIGH" : trafficLvl > 35 ? "MODERATE" : "FREE FLOW";

  return (
    <div style={{
      position: "relative", width: "100%", height: "100vh",
      background: "#0a060a", overflow: "hidden",
      fontFamily: "'Courier New', monospace",
    }}>

      {/* ── MAP ── */}
      <div ref={mapDivRef} style={{ position: "absolute", inset: 0, zIndex: 0 }}/>

      {/* ── LOADING SCREEN ── */}
      {status === "loading" && (
        <div style={{
          position: "absolute", inset: 0, zIndex: 50, background: "#0a060a",
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20,
        }}>
          <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
            <circle cx="13" cy="13" r="7" stroke="#853953" strokeWidth="2"/>
            <circle cx="39" cy="13" r="7" stroke="#853953" strokeWidth="2"/>
            <circle cx="13" cy="39" r="7" stroke="#853953" strokeWidth="2"/>
            <circle cx="39" cy="39" r="7" stroke="#853953" strokeWidth="2"/>
            <rect x="20" y="20" width="12" height="12" rx="2" fill="#853953"/>
            <line x1="18" y1="18" x2="20" y2="20" stroke="#853953" strokeWidth="1.5"/>
            <line x1="34" y1="18" x2="32" y2="20" stroke="#853953" strokeWidth="1.5"/>
            <line x1="18" y1="34" x2="20" y2="32" stroke="#853953" strokeWidth="1.5"/>
            <line x1="34" y1="34" x2="32" y2="32" stroke="#853953" strokeWidth="1.5"/>
          </svg>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 10, letterSpacing: "0.22em", color: "#853953", marginBottom: 6, animation: "blink 1.4s ease-in-out infinite" }}>
              LOADING MAP ENGINE
            </div>
            <div style={{ fontSize: 8, letterSpacing: "0.15em", color: "#333" }}>
              PARSING CSV · INITIALISING LEAFLET · RENDERING HEATMAP
            </div>
          </div>
        </div>
      )}

      {/* ── ERROR SCREEN ── */}
      {status === "error" && (
        <div style={{
          position: "absolute", inset: 0, zIndex: 50, background: "#0a060a",
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12,
        }}>
          <div style={{ fontSize: 10, letterSpacing: "0.2em", color: "#ff4444" }}>⚠ MAP INIT FAILED</div>
          <div style={{ fontSize: 8, color: "#444", letterSpacing: "0.1em" }}>Check that public/traffic_data.csv exists and CDN scripts are reachable.</div>
        </div>
      )}

      {/* ── TOP-LEFT TITLE ── */}
      <div style={{
        position: "absolute", top: 20, left: 20, zIndex: 10,
        background: "rgba(6,2,5,0.90)", backdropFilter: "blur(14px)",
        border: "1px solid rgba(133,57,83,0.22)", padding: "14px 20px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
          <div style={{ width: 2, height: 18, background: "#853953" }}/>
          <span style={{ fontSize: 8, letterSpacing: "0.2em", color: "#853953" }}>LIVE MONITORING · CSV FEED</span>
        </div>
        <div style={{ fontSize: 20, fontWeight: "900", letterSpacing: "-0.5px", color: "#F3F4F4" }}>
          TRAFFIC <span style={{ color: "#853953" }}>MAP</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 7 }}>
          <span style={{
            width: 5, height: 5, borderRadius: "50%", background: "#4ade80",
            boxShadow: "0 0 6px #4ade80", display: "inline-block",
            animation: "pdot 1.6s ease-in-out infinite",
          }}/>
          <span style={{ fontSize: 8, color: "#4ade80", fontWeight: "bold", letterSpacing: "0.12em" }}>
            LIVE · IIT PATNA, BIHTA · {csvRows.length} DATA POINTS
          </span>
        </div>
      </div>

      {/* ── TOP-RIGHT PANEL ── */}
      <div style={{
        position: "absolute", top: 20, right: 20, zIndex: 10,
        display: "flex", flexDirection: "column", gap: 8, width: 275,
      }}>

        {/* Congestion level card */}
        <div style={{
          background: "rgba(6,2,5,0.92)", backdropFilter: "blur(16px)",
          border: `1px solid ${lvlColor}35`, padding: "18px 20px",
          boxShadow: `0 0 28px ${lvlColor}10`,
          transition: "border-color .7s, box-shadow .7s",
        }}>
          <div style={{ fontSize: 8, letterSpacing: "0.18em", color: "#444", marginBottom: 12 }}>
            TRAFFIC CONGESTION LEVEL
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 10, marginBottom: 10 }}>
            <span style={{
              fontSize: 44, fontWeight: "900", letterSpacing: "-2px", lineHeight: 1,
              color: lvlColor, transition: "color .7s",
            }}>{trafficLvl}%</span>
            <span style={{
              fontSize: 9, fontWeight: "bold", letterSpacing: "0.12em", marginBottom: 5,
              padding: "3px 8px", color: lvlColor,
              background: `${lvlColor}14`, border: `1px solid ${lvlColor}30`,
              transition: "all .7s",
            }}>{lvlLabel}</span>
          </div>
          <div style={{ height: 3, background: "rgba(255,255,255,0.06)", borderRadius: 2, overflow: "hidden", marginBottom: 10 }}>
            <div style={{
              height: "100%", borderRadius: 2,
              width: `${trafficLvl}%`,
              background: `linear-gradient(90deg, #4ade80, ${lvlColor})`,
              transition: "width .9s ease, background .7s ease",
            }}/>
          </div>
          <div style={{ fontSize: 8, color: "#444", letterSpacing: "0.1em" }}>UPDATED · {lastUpdate}</div>
        </div>

        {/* Incident counts */}
        <div style={{
          background: "rgba(6,2,5,0.90)", backdropFilter: "blur(14px)",
          border: "1px solid rgba(255,255,255,0.07)", padding: "16px 20px",
        }}>
          <div style={{ fontSize: 8, letterSpacing: "0.18em", color: "#444", marginBottom: 12 }}>
            ACTIVE INCIDENTS FROM CSV
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <span style={{ fontSize: 30, fontWeight: "900", color: "#ff4444", letterSpacing: "-1px" }}>{highAlerts}</span>
            <div style={{ fontSize: 8, color: "#ff4444", lineHeight: 1.6 }}>
              HIGH-PRIORITY<br/>ALERTS ACTIVE
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
            {[
              { icon: <AccidentSVG/>, label: "Accidents",         count: accidents,  color: "#ff4444" },
              { icon: <CongSVG/>,     label: "Congestion Zones",  count: congestion, color: "#ff8c00" },
              { icon: <ParkSVG/>,     label: "Parking Violations",count: parking,    color: "#853953" },
            ].map(({ icon, label, count, color }) => (
              <div key={label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                  <div style={{ padding: "3px 4px", background: `${color}12`, border: `1px solid ${color}25` }}>{icon}</div>
                  <span style={{ fontSize: 9, color: "#666", letterSpacing: "0.06em" }}>{label}</span>
                </div>
                <span style={{ fontSize: 13, fontWeight: "900", color }}>{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Peak zone */}
        <div style={{
          background: "rgba(133,57,83,0.09)", backdropFilter: "blur(14px)",
          border: "1px solid rgba(133,57,83,0.22)", padding: "12px 16px",
          display: "flex", alignItems: "center", gap: 10,
          transition: "all .7s",
        }}>
          <span style={{
            width: 7, height: 7, borderRadius: "50%", flexShrink: 0,
            background: "#853953", boxShadow: "0 0 8px #853953",
            animation: "pdot 1.3s ease-in-out infinite",
          }}/>
          <div>
            <div style={{ fontSize: 7, letterSpacing: "0.14em", color: "#612D53", marginBottom: 3 }}>PEAK DENSITY ZONE</div>
            <div style={{ fontSize: 9, fontWeight: "bold", color: "#853953", letterSpacing: "0.06em" }}>{pulseZone}</div>
          </div>
        </div>
      </div>

      {/* ── BOTTOM LEGEND ── */}
      <div style={{
        position: "absolute", bottom: 24, left: "50%", transform: "translateX(-50%)",
        zIndex: 10, display: "flex", gap: 2,
      }}>
        {/* Heat legend */}
        <div style={{
          background: "rgba(6,2,5,0.90)", backdropFilter: "blur(14px)",
          border: "1px solid rgba(255,255,255,0.07)", padding: "10px 16px",
          display: "flex", alignItems: "center", gap: 12,
        }}>
          <span style={{ fontSize: 8, letterSpacing: "0.14em", color: "#444" }}>DENSITY</span>
          <div style={{ width: 100, height: 6, borderRadius: 3, background: "linear-gradient(90deg,#00ff44,#ffcc00,#ff6600,#ff0000)" }}/>
          <div style={{ display: "flex", gap: 10 }}>
            {[["#00ff44","LOW"],["#ffcc00","MOD"],["#ff6600","HIGH"],["#ff0000","CRIT"]].map(([c,l]) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{ width: 7, height: 7, borderRadius: 1, background: c }}/>
                <span style={{ fontSize: 8, color: "#555" }}>{l}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Marker legend */}
        <div style={{
          background: "rgba(6,2,5,0.90)", backdropFilter: "blur(14px)",
          border: "1px solid rgba(255,255,255,0.07)", padding: "10px 16px",
          display: "flex", alignItems: "center", gap: 10,
        }}>
          <span style={{ fontSize: 8, letterSpacing: "0.14em", color: "#444" }}>MARKERS</span>
          {[
            { icon: <AccidentSVG c="#ff4444"/>, l: "Accident",   c: "#ff4444" },
            { icon: <CongSVG     c="#ff8c00"/>, l: "Congestion", c: "#ff8c00" },
            { icon: <ParkSVG     c="#853953"/>, l: "Parking",    c: "#853953" },
          ].map(({ icon, l, c }) => (
            <div key={l} style={{ display: "flex", alignItems: "center", gap: 5 }}>
              {icon}
              <span style={{ fontSize: 8, color: c, letterSpacing: "0.06em" }}>{l}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── BOTTOM-RIGHT TICKER ── */}
      <div style={{
        position: "absolute", bottom: 72, right: 20, zIndex: 10,
        background: "rgba(6,2,5,0.87)", backdropFilter: "blur(10px)",
        border: "1px solid rgba(255,255,255,0.05)", padding: "8px 14px",
        display: "flex", alignItems: "center", gap: 6,
      }}>
        <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#4ade80", animation: "blink 1.5s step-end infinite" }}/>
        <span style={{ fontSize: 8, color: "#444", letterSpacing: "0.1em" }}>HEATMAP LIVE · 4s REFRESH · CSV SOURCE</span>
      </div>

      {/* ── GLOBAL STYLES ── */}
      <style>{`
        .leaflet-popup-content-wrapper,
        .leaflet-popup-tip {
          background: transparent !important;
          box-shadow: none !important;
          border: none !important;
          padding: 0 !important;
        }
        .leaflet-popup-content { margin: 0 !important; }
        .dtm-popup .leaflet-popup-content-wrapper { border-radius: 0 !important; }
        .leaflet-container { background: #0a060a !important; }
        .dtm-dark-tiles { filter: invert(1) hue-rotate(180deg) brightness(0.8) contrast(0.9) saturate(0.5); }
        .leaflet-control-zoom {
          border: 1px solid rgba(133,57,83,0.25) !important;
          border-radius: 0 !important;
        }
        .leaflet-control-zoom a {
          background: rgba(6,2,5,0.92) !important;
          color: #853953 !important;
          border-color: rgba(133,57,83,0.2) !important;
          font-family: 'Courier New', monospace !important;
          border-radius: 0 !important;
        }
        .leaflet-control-zoom a:hover {
          background: #853953 !important;
          color: #F3F4F4 !important;
        }
        @keyframes pdot {
          0%,100% { opacity:1; transform:scale(1); }
          50%      { opacity:.35; transform:scale(.65); }
        }
        @keyframes blink {
          0%,100% { opacity:1; }
          50%      { opacity:0; }
        }
      `}</style>
    </div>
  );
}