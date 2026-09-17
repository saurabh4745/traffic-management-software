import { useState, useEffect, useCallback } from "react";
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ReferenceLine, Cell
} from "recharts";

// ─── CSV PARSER ────────────────────────────────────────────────
function parseCSV(text) {
  const lines = text.trim().split("\n");
  const headers = lines[0].split(",").map(h => h.trim());
  return lines.slice(1).map(line => {
    const vals = line.split(",");
    const row = {};
    headers.forEach((h, i) => {
      const v = vals[i]?.trim();
      row[h] = isNaN(v) || v === "" ? v : Number(v);
    });
    return row;
  });
}

// ─── DESIGN TOKENS ─────────────────────────────────────────────
const C = {
  bg: "#2C2C2C",
  bgLight: "#F3F4F4",
  card: "#1a1a1a",
  accent: "#853953",
  accent2: "#612D53",
  text: "#F3F4F4",
  muted: "#8a8a8a",
  green: "#4ade80",
  border: "#333",
  zoneColors: {
    "ZONE-A": "#853953",
    "ZONE-B": "#4ade80",
    "ZONE-C": "#f59e0b",
    "ZONE-D": "#60a5fa",
  }
};

// ─── CUSTOM TOOLTIP ────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "#1a1a1a", border: `1px solid ${C.accent}`,
      padding: "10px 14px", fontFamily: "'Courier New', monospace", fontSize: 12, color: C.text
    }}>
      <div style={{ color: C.accent, fontWeight: "bold", marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color || C.text }}>
          {p.name}: <span style={{ color: "#fff" }}>{typeof p.value === "number" ? p.value.toFixed(2) : p.value}</span>
        </div>
      ))}
    </div>
  );
};

// ─── STAT CARD ─────────────────────────────────────────────────
const StatCard = ({ label, value, unit, delta, icon }) => (
  <div style={{
    background: C.card, border: `1px solid ${C.border}`,
    padding: "20px 24px", position: "relative", overflow: "hidden"
  }}>
    <div style={{ fontSize: 10, letterSpacing: "0.2em", textTransform: "uppercase", color: C.accent, marginBottom: 8, fontFamily: "'Courier New', monospace" }}>
      {label}
    </div>
    <div style={{ fontSize: 36, fontWeight: 900, color: C.text, letterSpacing: "-1px", lineHeight: 1 }}>
      {value}<span style={{ fontSize: 14, fontWeight: 400, color: C.muted, marginLeft: 4 }}>{unit}</span>
    </div>
    {delta !== undefined && (
      <div style={{ marginTop: 6, fontSize: 11, fontFamily: "'Courier New', monospace", color: delta >= 0 ? "#f87171" : C.green }}>
        {delta >= 0 ? "▲" : "▼"} {Math.abs(delta)}% vs. yesterday
      </div>
    )}
    <div style={{ position: "absolute", right: 16, top: 16, fontSize: 24, opacity: 0.15 }}>{icon}</div>
  </div>
);

// ─── SECTION HEADER ────────────────────────────────────────────
const SectionHeader = ({ eyebrow, title }) => (
  <div style={{ marginBottom: 24 }}>
    <div style={{ fontSize: 10, letterSpacing: "0.3em", textTransform: "uppercase", color: C.accent, marginBottom: 6, fontFamily: "'Courier New', monospace" }}>
      ◈ {eyebrow}
    </div>
    <div style={{ fontSize: 22, fontWeight: 900, color: C.text, letterSpacing: "-0.5px", textTransform: "uppercase" }}>
      {title}
    </div>
    <div style={{ width: 40, height: 2, background: C.accent, marginTop: 8 }} />
  </div>
);

// ─── CHART PANEL ───────────────────────────────────────────────
const ChartPanel = ({ children, style }) => (
  <div style={{
    background: C.card, border: `1px solid ${C.border}`,
    padding: "24px", ...style
  }}>
    {children}
  </div>
);

// ─── ZONE FILTER ───────────────────────────────────────────────
const ZoneFilter = ({ active, onChange }) => {
  const zones = ["ALL", "ZONE-A", "ZONE-B", "ZONE-C", "ZONE-D"];
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      {zones.map(z => (
        <button key={z} onClick={() => onChange(z)} style={{
          padding: "6px 16px", fontSize: 11, fontWeight: 700, letterSpacing: "0.15em",
          textTransform: "uppercase", cursor: "pointer", fontFamily: "'Courier New', monospace",
          background: active === z ? C.accent : "transparent",
          color: active === z ? "#fff" : C.muted,
          border: `1px solid ${active === z ? C.accent : C.border}`,
          transition: "all 0.15s"
        }}>{z}</button>
      ))}
    </div>
  );
};

// ─── CONGESTION BADGE ──────────────────────────────────────────
const CongestionBadge = ({ index }) => {
  const level = index >= 0.8 ? "CRITICAL" : index >= 0.6 ? "HIGH" : index >= 0.4 ? "MODERATE" : "LOW";
  const color = index >= 0.8 ? "#f87171" : index >= 0.6 ? "#fb923c" : index >= 0.4 ? "#f59e0b" : C.green;
  return (
    <span style={{
      padding: "3px 10px", fontSize: 10, fontWeight: 700, letterSpacing: "0.15em",
      fontFamily: "'Courier New', monospace", color, border: `1px solid ${color}`,
      background: `${color}18`
    }}>{level}</span>
  );
};

// ─── MAIN PAGE ─────────────────────────────────────────────────
export default function TrafficAnalytics() {
  const [rawData, setRawData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeZone, setActiveZone] = useState("ALL");
  const [activeChart, setActiveChart] = useState("vehicles");

  useEffect(() => {
    fetch("/data/traffic_data.csv")
      .then(r => {
        if (!r.ok) throw new Error("CSV not found. Place traffic_data.csv in /public/data/");
        return r.text();
      })
      .then(text => { setRawData(parseCSV(text)); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  }, []);

  // ── Derived Data ──────────────────────────────────────────────
  const filtered = activeZone === "ALL" ? rawData : rawData.filter(r => r.zone === activeZone);

  // Hourly aggregates (across zones or single zone)
  const hourlyMap = {};
  filtered.forEach(r => {
    if (!hourlyMap[r.hour]) hourlyMap[r.hour] = { hour: r.hour, vehicles: 0, avg_speed: [], congestion: [], incidents: 0, pedestrians: 0, count: 0 };
    const h = hourlyMap[r.hour];
    h.vehicles += r.vehicles;
    h.avg_speed.push(r.avg_speed_kmh);
    h.congestion.push(r.congestion_index);
    h.incidents += r.incidents;
    h.pedestrians += r.pedestrians;
    h.count++;
  });
  const hourlyData = Object.values(hourlyMap)
    .sort((a, b) => a.hour - b.hour)
    .map(h => ({
      hour: `${String(h.hour).padStart(2, "0")}:00`,
      vehicles: h.vehicles,
      avg_speed: Math.round(h.avg_speed.reduce((a, b) => a + b, 0) / h.avg_speed.length),
      congestion: parseFloat((h.congestion.reduce((a, b) => a + b, 0) / h.congestion.length).toFixed(3)),
      incidents: h.incidents,
      pedestrians: h.pedestrians,
    }));

  // Zone comparison (total vehicles per zone)
  const zoneMap = {};
  rawData.forEach(r => {
    if (!zoneMap[r.zone]) zoneMap[r.zone] = { zone: r.zone, total_vehicles: 0, total_incidents: 0, avg_congestion: [], avg_speed: [] };
    zoneMap[r.zone].total_vehicles += r.vehicles;
    zoneMap[r.zone].total_incidents += r.incidents;
    zoneMap[r.zone].avg_congestion.push(r.congestion_index);
    zoneMap[r.zone].avg_speed.push(r.avg_speed_kmh);
  });
  const zoneData = Object.values(zoneMap).map(z => ({
    ...z,
    avg_congestion: parseFloat((z.avg_congestion.reduce((a, b) => a + b, 0) / z.avg_congestion.length).toFixed(3)),
    avg_speed: Math.round(z.avg_speed.reduce((a, b) => a + b, 0) / z.avg_speed.length),
  }));

  // Weather impact
  const weatherMap = {};
  rawData.forEach(r => {
    if (!weatherMap[r.weather]) weatherMap[r.weather] = { weather: r.weather, avg_speed: [], congestion: [], count: 0 };
    weatherMap[r.weather].avg_speed.push(r.avg_speed_kmh);
    weatherMap[r.weather].congestion.push(r.congestion_index);
    weatherMap[r.weather].count++;
  });
  const weatherData = Object.values(weatherMap).map(w => ({
    weather: w.weather,
    avg_speed: Math.round(w.avg_speed.reduce((a, b) => a + b, 0) / w.avg_speed.length),
    congestion: parseFloat((w.congestion.reduce((a, b) => a + b, 0) / w.congestion.length).toFixed(3)),
    count: w.count,
  }));

  // Radar data (zone performance profile)
  const radarData = ["00:00","03:00","06:00","09:00","12:00","15:00","18:00","21:00"].map(t => {
    const row = { time: t };
    ["ZONE-A","ZONE-B","ZONE-C","ZONE-D"].forEach(z => {
      const hr = parseInt(t);
      const match = rawData.find(r => r.zone === z && r.hour === hr);
      row[z] = match ? Math.round(match.congestion_index * 100) : 0;
    });
    return row;
  });

  // Summary stats
  const totalVehicles = filtered.reduce((s, r) => s + r.vehicles, 0);
  const totalIncidents = filtered.reduce((s, r) => s + r.incidents, 0);
  const avgCongestion = filtered.length ? filtered.reduce((s, r) => s + r.congestion_index, 0) / filtered.length : 0;
  const avgSpeed = filtered.length ? filtered.reduce((s, r) => s + r.avg_speed_kmh, 0) / filtered.length : 0;

  // Peak hour
  const peakEntry = hourlyData.reduce((m, d) => d.vehicles > (m?.vehicles || 0) ? d : m, null);

  // Scatter: speed vs congestion
  const scatterData = filtered.map(r => ({ x: r.avg_speed_kmh, y: r.congestion_index, zone: r.zone }));

  // ── Loading / Error ───────────────────────────────────────────
  if (loading) return (
    <div style={{ background: C.bg, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: "'Courier New', monospace", color: C.accent, fontSize: 14, letterSpacing: "0.2em" }}>
        LOADING TELEMETRY DATA...
      </div>
    </div>
  );

  if (error) return (
    <div style={{ background: C.bg, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
      <div style={{ color: "#f87171", fontFamily: "'Courier New', monospace", fontSize: 13, letterSpacing: "0.15em" }}>⚠ DATA LOAD FAILURE</div>
      <div style={{ color: C.muted, fontFamily: "'Courier New', monospace", fontSize: 11 }}>{error}</div>
      <div style={{ color: C.muted, fontFamily: "'Courier New', monospace", fontSize: 11 }}>→ Place traffic_data.csv in /public/data/traffic_data.csv</div>
    </div>
  );

  return (
    <div style={{ background: C.bg, minHeight: "100vh", color: C.text, fontFamily: "system-ui, sans-serif" }}>

      {/* ── Background texture ── */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        backgroundImage: `linear-gradient(rgba(133,57,83,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(133,57,83,0.04) 1px, transparent 1px)`,
        backgroundSize: "48px 48px"
      }} />
      <div style={{
        position: "fixed", top: "-20%", right: "-10%", width: "60vw", height: "60vw",
        background: "radial-gradient(circle, rgba(133,57,83,0.07) 0%, transparent 70%)",
        pointerEvents: "none", zIndex: 0
      }} />

      <div style={{ position: "relative", zIndex: 1, maxWidth: 1280, margin: "0 auto", padding: "48px 32px" }}>

        {/* ── PAGE HEADER ── */}
        <div style={{ borderBottom: `1px solid ${C.border}`, paddingBottom: 32, marginBottom: 40 }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 20 }}>
            <div>
              <div style={{ fontSize: 10, letterSpacing: "0.4em", textTransform: "uppercase", color: C.accent, fontFamily: "'Courier New', monospace", marginBottom: 8 }}>
                ◈ DRONE TRAFFIC MONITOR — ANALYTICS MODULE
              </div>
              <h1 style={{ fontSize: 42, fontWeight: 900, letterSpacing: "-1.5px", textTransform: "uppercase", margin: 0, lineHeight: 1 }}>
                TRAFFIC<br />
                <span style={{ color: C.accent }}>INTELLIGENCE</span>
              </h1>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: C.green, boxShadow: `0 0 8px ${C.green}`, animation: "pulse 2s infinite" }} />
                <span style={{ fontFamily: "'Courier New', monospace", fontSize: 11, color: C.green, letterSpacing: "0.1em" }}>LIVE DATA STREAM</span>
              </div>
              <div style={{ fontFamily: "'Courier New', monospace", fontSize: 10, color: C.muted }}>
                SOURCE: /data/traffic_data.csv · {rawData.length} RECORDS
              </div>
              <div style={{ fontFamily: "'Courier New', monospace", fontSize: 10, color: C.muted }}>
                {new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
              </div>
            </div>
          </div>

          {/* Zone filter */}
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 28, flexWrap: "wrap" }}>
            <span style={{ fontFamily: "'Courier New', monospace", fontSize: 10, color: C.muted, letterSpacing: "0.2em" }}>FILTER ZONE:</span>
            <ZoneFilter active={activeZone} onChange={setActiveZone} />
          </div>
        </div>

        {/* ── KPI STRIP ── */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 1, marginBottom: 40, background: C.border }}>
          <StatCard label="Total Vehicles" value={totalVehicles.toLocaleString()} unit="veh/day" delta={4} icon="🚗" />
          <StatCard label="Total Incidents" value={totalIncidents} unit="events" delta={-12} icon="⚠️" />
          <StatCard label="Avg Congestion" value={(avgCongestion * 100).toFixed(1)} unit="%" delta={2} icon="📊" />
          <StatCard label="Avg Speed" value={avgSpeed.toFixed(1)} unit="km/h" delta={-3} icon="⚡" />
          <StatCard label="Peak Hour" value={peakEntry?.hour || "—"} unit="" icon="🕐" />
        </div>

        {/* ── SECTION 1: VEHICLE FLOW + CONGESTION ── */}
        <div style={{ marginBottom: 48 }}>
          <SectionHeader eyebrow="Temporal Analysis" title="24-Hour Traffic Flow" />

          {/* Chart type switcher */}
          <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
            {[
              { key: "vehicles", label: "VEHICLE COUNT" },
              { key: "speed", label: "AVG SPEED" },
              { key: "congestion", label: "CONGESTION INDEX" },
              { key: "incidents", label: "INCIDENTS" },
            ].map(opt => (
              <button key={opt.key} onClick={() => setActiveChart(opt.key)} style={{
                padding: "6px 14px", fontSize: 10, fontWeight: 700, letterSpacing: "0.15em",
                textTransform: "uppercase", cursor: "pointer", fontFamily: "'Courier New', monospace",
                background: activeChart === opt.key ? C.accent : "transparent",
                color: activeChart === opt.key ? "#fff" : C.muted,
                border: `1px solid ${activeChart === opt.key ? C.accent : C.border}`,
              }}>{opt.label}</button>
            ))}
          </div>

          <ChartPanel>
            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={hourlyData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="grad1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={C.accent} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={C.accent} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
                <XAxis dataKey="hour" tick={{ fill: C.muted, fontSize: 10, fontFamily: "'Courier New', monospace" }} axisLine={{ stroke: C.border }} tickLine={false} />
                <YAxis tick={{ fill: C.muted, fontSize: 10, fontFamily: "'Courier New', monospace" }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                {activeChart === "vehicles" && <>
                  <ReferenceLine y={300} stroke={C.accent} strokeDasharray="4 4" label={{ value: "THRESHOLD", fill: C.accent, fontSize: 9, fontFamily: "'Courier New', monospace" }} />
                  <Area type="monotone" dataKey="vehicles" stroke={C.accent} fill="url(#grad1)" strokeWidth={2} dot={false} name="Vehicles" />
                </>}
                {activeChart === "speed" && <Area type="monotone" dataKey="avg_speed" stroke={C.green} fill="rgba(74,222,128,0.1)" strokeWidth={2} dot={false} name="Avg Speed (km/h)" />}
                {activeChart === "congestion" && <>
                  <ReferenceLine y={0.75} stroke="#f87171" strokeDasharray="4 4" label={{ value: "HIGH", fill: "#f87171", fontSize: 9, fontFamily: "'Courier New', monospace" }} />
                  <Area type="monotone" dataKey="congestion" stroke="#f59e0b" fill="rgba(245,158,11,0.1)" strokeWidth={2} dot={false} name="Congestion Index" />
                </>}
                {activeChart === "incidents" && <Area type="monotone" dataKey="incidents" stroke="#f87171" fill="rgba(248,113,113,0.1)" strokeWidth={2} dot={{ fill: "#f87171", r: 3 }} name="Incidents" />}
              </AreaChart>
            </ResponsiveContainer>
          </ChartPanel>
        </div>

        {/* ── SECTION 2: ZONE COMPARISON ── */}
        <div style={{ marginBottom: 48 }}>
          <SectionHeader eyebrow="Zone Intelligence" title="Zone Performance Comparison" />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>

            {/* Zone vehicles bar */}
            <ChartPanel>
              <div style={{ fontSize: 10, letterSpacing: "0.2em", textTransform: "uppercase", color: C.muted, marginBottom: 16, fontFamily: "'Courier New', monospace" }}>
                TOTAL VEHICLES / ZONE
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={zoneData} margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                  <XAxis dataKey="zone" tick={{ fill: C.muted, fontSize: 10, fontFamily: "'Courier New', monospace" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: C.muted, fontSize: 10, fontFamily: "'Courier New', monospace" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="total_vehicles" name="Vehicles" radius={0}>
                    {zoneData.map((e, i) => <Cell key={i} fill={C.zoneColors[e.zone] || C.accent} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartPanel>

            {/* Avg congestion per zone */}
            <ChartPanel>
              <div style={{ fontSize: 10, letterSpacing: "0.2em", textTransform: "uppercase", color: C.muted, marginBottom: 16, fontFamily: "'Courier New', monospace" }}>
                AVG CONGESTION INDEX / ZONE
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={zoneData} margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                  <XAxis dataKey="zone" tick={{ fill: C.muted, fontSize: 10, fontFamily: "'Courier New', monospace" }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 1]} tick={{ fill: C.muted, fontSize: 10, fontFamily: "'Courier New', monospace" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <ReferenceLine y={0.6} stroke="#f87171" strokeDasharray="3 3" />
                  <Bar dataKey="avg_congestion" name="Avg Congestion" radius={0}>
                    {zoneData.map((e, i) => {
                      const c = e.avg_congestion >= 0.6 ? "#f87171" : e.avg_congestion >= 0.4 ? "#f59e0b" : C.green;
                      return <Cell key={i} fill={c} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartPanel>
          </div>
        </div>

        {/* ── SECTION 3: MULTI-ZONE TIME SERIES ── */}
        <div style={{ marginBottom: 48 }}>
          <SectionHeader eyebrow="Cross-Zone Overlay" title="Vehicle Density — All Zones" />
          <ChartPanel>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                <XAxis dataKey="hour" type="category" allowDuplicatedCategory={false}
                  tick={{ fill: C.muted, fontSize: 10, fontFamily: "'Courier New', monospace" }} axisLine={{ stroke: C.border }} tickLine={false}
                  data={rawData.filter(r => r.zone === "ZONE-A").sort((a,b)=>a.hour-b.hour).map(r=>({ hour: `${String(r.hour).padStart(2,"0")}:00` }))}
                />
                <YAxis tick={{ fill: C.muted, fontSize: 10, fontFamily: "'Courier New', monospace" }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 10, fontFamily: "'Courier New', monospace", color: C.muted }} />
                {["ZONE-A", "ZONE-B", "ZONE-C", "ZONE-D"].map(z => {
                  const zData = rawData.filter(r => r.zone === z).sort((a, b) => a.hour - b.hour).map(r => ({
                    hour: `${String(r.hour).padStart(2, "0")}:00`,
                    vehicles: r.vehicles
                  }));
                  return <Line key={z} data={zData} type="monotone" dataKey="vehicles" name={z} stroke={C.zoneColors[z]} strokeWidth={2} dot={false} />;
                })}
              </LineChart>
            </ResponsiveContainer>
          </ChartPanel>
        </div>

        {/* ── SECTION 4: SPEED vs CONGESTION scatter + weather ── */}
        <div style={{ marginBottom: 48 }}>
          <SectionHeader eyebrow="Correlation Analysis" title="Speed × Congestion & Weather Impact" />
          <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 16 }}>

            {/* Scatter */}
            <ChartPanel>
              <div style={{ fontSize: 10, letterSpacing: "0.2em", textTransform: "uppercase", color: C.muted, marginBottom: 16, fontFamily: "'Courier New', monospace" }}>
                SPEED (KM/H) vs CONGESTION INDEX
              </div>
              <ResponsiveContainer width="100%" height={260}>
                <ScatterChart margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                  <XAxis dataKey="x" name="Speed" type="number" domain={[20, 100]}
                    tick={{ fill: C.muted, fontSize: 10, fontFamily: "'Courier New', monospace" }} axisLine={{ stroke: C.border }} tickLine={false}
                    label={{ value: "Speed →", position: "insideBottomRight", offset: -4, fill: C.muted, fontSize: 9 }}
                  />
                  <YAxis dataKey="y" name="Congestion" type="number" domain={[0, 1.1]}
                    tick={{ fill: C.muted, fontSize: 10, fontFamily: "'Courier New', monospace" }} axisLine={false} tickLine={false}
                    label={{ value: "Congestion →", angle: -90, position: "insideLeft", fill: C.muted, fontSize: 9 }}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: "3 3" }} />
                  {["ZONE-A","ZONE-B","ZONE-C","ZONE-D"].map(z => (
                    <Scatter key={z} name={z} data={scatterData.filter(d=>d.zone===z)} fill={C.zoneColors[z]} opacity={0.7} />
                  ))}
                </ScatterChart>
              </ResponsiveContainer>
              <div style={{ display: "flex", gap: 12, marginTop: 8, flexWrap: "wrap" }}>
                {["ZONE-A","ZONE-B","ZONE-C","ZONE-D"].map(z => (
                  <div key={z} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <div style={{ width: 8, height: 8, background: C.zoneColors[z] }} />
                    <span style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: C.muted }}>{z}</span>
                  </div>
                ))}
              </div>
            </ChartPanel>

            {/* Weather */}
            <ChartPanel>
              <div style={{ fontSize: 10, letterSpacing: "0.2em", textTransform: "uppercase", color: C.muted, marginBottom: 16, fontFamily: "'Courier New', monospace" }}>
                WEATHER IMPACT ON FLOW
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={weatherData} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222" horizontal={false} />
                  <XAxis type="number" tick={{ fill: C.muted, fontSize: 9, fontFamily: "'Courier New', monospace" }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="weather" tick={{ fill: C.muted, fontSize: 10, fontFamily: "'Courier New', monospace" }} axisLine={false} tickLine={false} width={50} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="avg_speed" name="Avg Speed" fill={C.accent} radius={0} />
                </BarChart>
              </ResponsiveContainer>
              <div style={{ marginTop: 16 }}>
                {weatherData.map((w, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: `1px solid ${C.border}` }}>
                    <span style={{ fontFamily: "'Courier New', monospace", fontSize: 10, color: C.muted }}>{w.weather}</span>
                    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                      <span style={{ fontFamily: "'Courier New', monospace", fontSize: 11, color: C.text }}>{w.avg_speed} km/h</span>
                      <CongestionBadge index={w.congestion} />
                    </div>
                  </div>
                ))}
              </div>
            </ChartPanel>
          </div>
        </div>

        {/* ── SECTION 5: CONGESTION HEATMAP (hourly × zone) ── */}
        <div style={{ marginBottom: 48 }}>
          <SectionHeader eyebrow="Spatial Temporal" title="Congestion Heatmap" />
          <ChartPanel>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "'Courier New', monospace", fontSize: 11 }}>
                <thead>
                  <tr>
                    <th style={{ padding: "8px 12px", textAlign: "left", color: C.muted, fontWeight: 700, borderBottom: `1px solid ${C.border}`, fontSize: 9, letterSpacing: "0.2em" }}>ZONE ↓ / HOUR →</th>
                    {Array.from({ length: 24 }, (_, i) => (
                      <th key={i} style={{ padding: "8px 6px", textAlign: "center", color: C.muted, fontWeight: 700, borderBottom: `1px solid ${C.border}`, fontSize: 9, minWidth: 32 }}>
                        {String(i).padStart(2, "0")}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {["ZONE-A", "ZONE-B", "ZONE-C", "ZONE-D"].map(zone => (
                    <tr key={zone}>
                      <td style={{ padding: "6px 12px", color: C.zoneColors[zone], fontWeight: 700, fontSize: 10, borderRight: `1px solid ${C.border}`, whiteSpace: "nowrap" }}>{zone}</td>
                      {Array.from({ length: 24 }, (_, h) => {
                        const entry = rawData.find(r => r.zone === zone && r.hour === h);
                        const ci = entry?.congestion_index ?? 0;
                        const alpha = ci;
                        const color = ci >= 0.8 ? "#f87171" : ci >= 0.6 ? "#fb923c" : ci >= 0.4 ? "#f59e0b" : ci >= 0.2 ? "#a3e635" : "#1a1a1a";
                        return (
                          <td key={h} title={`${zone} ${String(h).padStart(2,"0")}:00 — CI: ${ci.toFixed(2)}`} style={{
                            padding: "6px 2px", textAlign: "center", background: color,
                            opacity: ci < 0.05 ? 0.3 : 1, cursor: "default", transition: "all 0.1s",
                            fontSize: 8, color: ci > 0.4 ? "#000" : C.muted,
                          }}>
                            {ci > 0 ? (ci * 100).toFixed(0) : "·"}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ display: "flex", gap: 16, marginTop: 16, flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontSize: 9, color: C.muted, fontFamily: "'Courier New', monospace", letterSpacing: "0.1em" }}>CONGESTION SCALE:</span>
              {[["LOW", "#a3e635"], ["MODERATE", "#f59e0b"], ["HIGH", "#fb923c"], ["CRITICAL", "#f87171"]].map(([l, c]) => (
                <div key={l} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <div style={{ width: 14, height: 14, background: c }} />
                  <span style={{ fontSize: 9, fontFamily: "'Courier New', monospace", color: C.muted }}>{l}</span>
                </div>
              ))}
            </div>
          </ChartPanel>
        </div>

        {/* ── SECTION 6: INCIDENTS TIMELINE + PEDESTRIAN ── */}
        <div style={{ marginBottom: 48 }}>
          <SectionHeader eyebrow="Incident & Pedestrian" title="Incident Timeline & Foot Traffic" />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <ChartPanel>
              <div style={{ fontSize: 10, letterSpacing: "0.2em", textTransform: "uppercase", color: C.muted, marginBottom: 16, fontFamily: "'Courier New', monospace" }}>
                INCIDENTS PER HOUR
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={hourlyData} margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                  <XAxis dataKey="hour" tick={{ fill: C.muted, fontSize: 9, fontFamily: "'Courier New', monospace" }} axisLine={false} tickLine={false} interval={3} />
                  <YAxis tick={{ fill: C.muted, fontSize: 10, fontFamily: "'Courier New', monospace" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="incidents" name="Incidents" radius={0}>
                    {hourlyData.map((e, i) => <Cell key={i} fill={e.incidents >= 4 ? "#f87171" : e.incidents >= 2 ? "#f59e0b" : C.accent} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartPanel>

            <ChartPanel>
              <div style={{ fontSize: 10, letterSpacing: "0.2em", textTransform: "uppercase", color: C.muted, marginBottom: 16, fontFamily: "'Courier New', monospace" }}>
                PEDESTRIAN FOOTFALL
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={hourlyData} margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="pedGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={C.green} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={C.green} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                  <XAxis dataKey="hour" tick={{ fill: C.muted, fontSize: 9, fontFamily: "'Courier New', monospace" }} axisLine={false} tickLine={false} interval={3} />
                  <YAxis tick={{ fill: C.muted, fontSize: 10, fontFamily: "'Courier New', monospace" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="pedestrians" stroke={C.green} fill="url(#pedGrad)" strokeWidth={2} dot={false} name="Pedestrians" />
                </AreaChart>
              </ResponsiveContainer>
            </ChartPanel>
          </div>
        </div>

        {/* ── SECTION 7: RAW DATA TABLE ── */}
        <div style={{ marginBottom: 48 }}>
          <SectionHeader eyebrow="Data Readout" title="Zone Status — Current Snapshot" />
          <ChartPanel>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "'Courier New', monospace", fontSize: 11 }}>
                <thead>
                  <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                    {["ZONE", "TOTAL VEH.", "INCIDENTS", "AVG SPEED", "AVG CONGESTION", "STATUS"].map(h => (
                      <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontSize: 9, letterSpacing: "0.2em", color: C.muted, fontWeight: 700 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {zoneData.map((z, i) => (
                    <tr key={i} style={{ borderBottom: `1px solid #1e1e1e` }}>
                      <td style={{ padding: "12px 16px", color: C.zoneColors[z.zone], fontWeight: 700 }}>{z.zone}</td>
                      <td style={{ padding: "12px 16px", color: C.text }}>{z.total_vehicles.toLocaleString()}</td>
                      <td style={{ padding: "12px 16px", color: z.total_incidents > 10 ? "#f87171" : C.text }}>{z.total_incidents}</td>
                      <td style={{ padding: "12px 16px", color: C.text }}>{z.avg_speed} km/h</td>
                      <td style={{ padding: "12px 16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{ flex: 1, height: 4, background: "#2a2a2a", maxWidth: 80 }}>
                            <div style={{ height: "100%", width: `${z.avg_congestion * 100}%`, background: z.avg_congestion >= 0.6 ? "#f87171" : z.avg_congestion >= 0.4 ? "#f59e0b" : C.green }} />
                          </div>
                          <span style={{ color: C.text }}>{(z.avg_congestion * 100).toFixed(1)}%</span>
                        </div>
                      </td>
                      <td style={{ padding: "12px 16px" }}><CongestionBadge index={z.avg_congestion} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ChartPanel>
        </div>

        {/* ── FOOTER ── */}
        <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 24, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div style={{ fontFamily: "'Courier New', monospace", fontSize: 9, color: C.muted, letterSpacing: "0.15em" }}>
            DRONE TRAFFIC MONITOR — ANALYTICS MODULE v1.0
          </div>
          <div style={{ fontFamily: "'Courier New', monospace", fontSize: 9, color: C.muted, letterSpacing: "0.1em" }}>
            DATA: /public/data/traffic_data.csv · NO LIVE DB CONNECTION
          </div>
        </div>

      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </div>
  );
}