import { useState, useRef, useEffect, useCallback } from "react";

import { API_URL, VIDEO_BASE_URL } from "../config";
// ── Video Sources ──────────────────────────────────────────────────────────
// Replace these paths with your actual video files in public or imported
const DRONE_VIDEOS = [
  { id: "DRN-01", src: `${VIDEO_BASE_URL}/feed1.mp4`, battery: 92, signal: "5G", strength: 98, location: "Ghansoli — Node 3", altitude: 118, speed: 14, status: "active", vehicles: 284, zone: "ZONE-A" },
  { id: "DRN-02", src: `${VIDEO_BASE_URL}/feed2.mp4`, battery: 74, signal: "5G", strength: 91, location: "Koparkhairne — Exit 22", altitude: 135, speed: 0, status: "hovering", vehicles: 156, zone: "ZONE-B" },
  { id: "DRN-03", src: `${VIDEO_BASE_URL}/feed3.mp4`, battery: 61, signal: "4G", strength: 73, location: "Vashi — Sector 9", altitude: 98, speed: 22, status: "active", vehicles: 312, zone: "ZONE-C" },
  { id: "DRN-04", src: `${VIDEO_BASE_URL}/feed4.mp4`, battery: 88, signal: "5G", strength: 95, location: "Airoli — Bridge Approach", altitude: 142, speed: 18, status: "active", vehicles: 198, zone: "ZONE-A" },
  { id: "DRN-05", src: `${VIDEO_BASE_URL}/feed5.mp4`, battery: 43, signal: "4G", strength: 61, location: "Ghansoli — Market Street", altitude: 87, speed: 9, status: "active", vehicles: 421, zone: "ZONE-D" },
  { id: "DRN-06", src: `${VIDEO_BASE_URL}/feed6.mp4`, battery: 97, signal: "5G", strength: 99, location: "Koparkhairne — Parking Z2", altitude: 110, speed: 0, status: "hovering", vehicles: 67, zone: "ZONE-B" },
  { id: "DRN-07", src: `${VIDEO_BASE_URL}/feed7.mp4`, battery: 55, signal: "4G", strength: 68, location: "Vashi — Junction 14-B", altitude: 122, speed: 31, status: "active", vehicles: 537, zone: "ZONE-C" },
  { id: "DRN-08", src: `${VIDEO_BASE_URL}/feed8.mp4`, battery: 19, signal: "3G", strength: 34, location: "Airoli — Underpass Tunnel", altitude: 45, speed: 6, status: "warning", vehicles: 89, zone: "ZONE-D" },
  { id: "DRN-09", src: `${VIDEO_BASE_URL}/feed9.mp4`, battery: 76, signal: "5G", strength: 87, location: "Ghansoli — Airport Road Intersection", altitude: 156, speed: 25, status: "active", vehicles: 203, zone: "ZONE-A" },
];

// ── Icons ─────────────────────────────────────────────────────────────────────
const BatteryIcon = ({ pct }) => {
  const color = pct > 60 ? "#4ade80" : pct > 30 ? "#ff8c00" : "#ff4444";
  return (
    <svg width="20" height="11" viewBox="0 0 20 11" fill="none">
      <rect x="0.5" y="0.5" width="17" height="10" rx="1.5" stroke={color} strokeWidth="1"/>
      <rect x="18" y="3.5" width="2" height="4" rx="0.5" fill={color}/>
      <rect x="1.5" y="1.5" width={`${(pct / 100) * 14}`} height="8" rx="1" fill={color}/>
    </svg>
  );
};

const SignalIcon = ({ strength }) => {
  const color = strength > 80 ? "#4ade80" : strength > 50 ? "#ff8c00" : "#ff4444";
  return (
    <svg width="16" height="14" viewBox="0 0 16 14" fill="none">
      {[0.35, 0.6, 0.85, 1].map((h, i) => (
        <rect key={i} x={i * 4} y={14 - 14 * h} width="3" height={14 * h} rx="0.5"
          fill={i < Math.ceil(strength / 25) ? color : "rgba(255,255,255,0.15)"}/>
      ))}
    </svg>
  );
};

const PlayIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21"/></svg>;
const PauseIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>;
const ExpandIcon = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15,3 21,3 21,9"/><polyline points="9,21 3,21 3,15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>;
const MuteIcon = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="11,5 6,9 2,9 2,15 6,15 11,19"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>;
const UnmuteIcon = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="11,5 6,9 2,9 2,15 6,15 11,19"/><path d="M15.54,8.46a5,5 0 0,1 0,7.07"/><path d="M19.07,4.93a10,10 0 0,1 0,14.14"/></svg>;
const CameraIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>;

// ── CRT Overlay ───────────────────────────────────────────────────────────────
const CRTOverlay = () => (
  <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 2 }}>
    <div style={{
      position: "absolute", inset: 0,
      backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.07) 2px, rgba(0,0,0,0.07) 4px)",
    }}/>
    <div style={{
      position: "absolute", inset: 0,
      background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.7) 100%)",
    }}/>
    {[
      { top: 8, left: 8, borderTop: "2px solid rgba(133,57,83,0.55)", borderLeft: "2px solid rgba(133,57,83,0.55)" },
      { top: 8, right: 8, borderTop: "2px solid rgba(133,57,83,0.55)", borderRight: "2px solid rgba(133,57,83,0.55)" },
      { bottom: 8, left: 8, borderBottom: "2px solid rgba(133,57,83,0.55)", borderLeft: "2px solid rgba(133,57,83,0.55)" },
      { bottom: 8, right: 8, borderBottom: "2px solid rgba(133,57,83,0.55)", borderRight: "2px solid rgba(133,57,83,0.55)" },
    ].map((s, i) => <div key={i} className="absolute" style={{ ...s, width: 16, height: 16 }}/>)}
  </div>
);

// ── Live Clock Hook ───────────────────────────────────────────────────────────
function useClock() {
  const [t, setT] = useState("");
  useEffect(() => {
    const tick = () => {
      const n = new Date();
      setT(`${String(n.getHours()).padStart(2, "0")}:${String(n.getMinutes()).padStart(2, "0")}:${String(n.getSeconds()).padStart(2, "0")}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return t;
}

// ── Feed Card ─────────────────────────────────────────────────────────────────
function FeedCard({ drone, onExpand }) {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const time = useClock();

  const battColor = drone.battery > 60 ? "#4ade80" : drone.battery > 30 ? "#ff8c00" : "#ff4444";
  const statColor = drone.status === "warning" ? "#ff4444" : drone.status === "hovering" ? "#ff8c00" : "#4ade80";
  const isWarning = drone.status === "warning";

  const togglePlay = useCallback((e) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    playing ? videoRef.current.pause() : videoRef.current.play();
    setPlaying(p => !p);
  }, [playing]);

  const toggleMute = useCallback((e) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    videoRef.current.muted = !muted;
    setMuted(m => !m);
  }, [muted]);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative", overflow: "hidden", aspectRatio: "16/9",
        background: "#080408",
        border: `1px solid ${isWarning ? "rgba(255,68,68,0.45)" : hovered ? "rgba(133,57,83,0.45)" : "rgba(255,255,255,0.05)"}`,
        boxShadow: isWarning ? "0 0 22px rgba(255,68,68,0.12)" : hovered ? "0 0 28px rgba(133,57,83,0.1)" : "none",
        transition: "border-color .25s, box-shadow .25s",
        fontFamily: "'Courier New', monospace",
        cursor: "default",
      }}
    >
      {/* Video */}
      <video
        ref={videoRef}
        src={drone.src}
        crossOrigin="anonymous"
        autoPlay
        muted
        loop
        playsInline
        onCanPlay={() => setLoaded(true)}
        style={{
          position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", zIndex: 1,
          filter: isWarning ? "hue-rotate(300deg) saturate(1.4) brightness(0.8)" : "saturate(0.65) brightness(0.8)",
          transition: "filter .4s",
        }}
      />

      {!loaded && (
        <div style={{ position: "absolute", inset: 0, background: "#080408", zIndex: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ color: "#2a1020", fontSize: "9px", letterSpacing: "0.25em" }}>INITIALIZING…</span>
        </div>
      )}

      <CRTOverlay />

      {/* ── TOP OVERLAY ── */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, padding: "10px 12px", zIndex: 5, display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        {/* ID + status */}
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
            <span style={{
              width: 6, height: 6, borderRadius: "50%", display: "inline-block",
              background: statColor, boxShadow: `0 0 5px ${statColor}`,
              animation: "pdot 1.8s ease-in-out infinite",
            }} />
            <span style={{ fontSize: 11, fontWeight: "900", letterSpacing: "0.12em", color: "#F3F4F4", textShadow: "0 1px 4px #000" }}>
              {drone.id}
            </span>
          </div>
          <span style={{
            fontSize: 8, letterSpacing: "0.12em", padding: "2px 6px",
            background: isWarning ? "rgba(255,68,68,0.18)" : "rgba(0,0,0,0.6)",
            border: `1px solid ${isWarning ? "rgba(255,68,68,0.35)" : "rgba(255,255,255,0.1)"}`,
            color: isWarning ? "#ff4444" : "#888",
            backdropFilter: "blur(4px)",
          }}>
            {isWarning ? "⚠ LOW BATTERY" : drone.status.toUpperCase()}
          </span>
        </div>

        {/* REC + clock */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "3px 8px", background: "rgba(0,0,0,0.65)", border: "1px solid rgba(255,255,255,0.07)", backdropFilter: "blur(4px)" }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#ff4444", animation: "blnk 1s step-end infinite" }} />
            <span style={{ fontSize: 8, color: "#ff4444", fontWeight: "bold", letterSpacing: "0.14em" }}>REC</span>
          </div>
          <span style={{ fontSize: 8, color: "rgba(255,255,255,0.3)", letterSpacing: "0.1em" }}>{time}</span>
        </div>
      </div>

      {/* ── BOTTOM OVERLAY ── */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "8px 12px 10px", zIndex: 5 }}>
        {/* Location */}
        <div style={{ marginBottom: 6 }}>
          <span style={{ fontSize: 8, color: "rgba(255,255,255,0.35)", letterSpacing: "0.08em", textShadow: "0 1px 4px #000" }}>
            📍 {drone.location}
          </span>
        </div>

        {/* Stats + controls */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 4 }}>
            {/* Battery */}
            <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "3px 7px", background: "rgba(0,0,0,0.7)", border: "1px solid rgba(255,255,255,0.07)", backdropFilter: "blur(4px)" }}>
              <BatteryIcon pct={drone.battery} />
              <span style={{ fontSize: 8, color: battColor, fontWeight: "bold", letterSpacing: "0.08em" }}>{drone.battery}%</span>
            </div>
            {/* Signal */}
            <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "3px 7px", background: "rgba(0,0,0,0.7)", border: "1px solid rgba(255,255,255,0.07)", backdropFilter: "blur(4px)" }}>
              <SignalIcon strength={drone.strength} />
              <span style={{ fontSize: 8, color: "#888", letterSpacing: "0.08em" }}>{drone.signal}</span>
            </div>
            {/* Alt */}
            <div style={{ padding: "3px 7px", background: "rgba(0,0,0,0.7)", border: "1px solid rgba(255,255,255,0.07)", backdropFilter: "blur(4px)" }}>
              <span style={{ fontSize: 8, color: "#666", letterSpacing: "0.08em" }}>{drone.altitude}m AGL</span>
            </div>
          </div>

          {/* Controls */}
          <div style={{
            display: "flex", gap: 3,
            opacity: hovered ? 1 : 0,
            transform: hovered ? "translateY(0)" : "translateY(5px)",
            transition: "opacity .25s, transform .25s",
          }}>
            <CtrlBtn onClick={togglePlay} accent>{playing ? <PauseIcon /> : <PlayIcon />}</CtrlBtn>
            <CtrlBtn onClick={toggleMute}>{muted ? <MuteIcon /> : <UnmuteIcon />}</CtrlBtn>
            <CtrlBtn onClick={(e) => { e.stopPropagation(); onExpand(); }}><ExpandIcon /></CtrlBtn>
          </div>
        </div>
      </div>

      {/* Vehicles badge (hover) */}
      <div style={{
        position: "absolute", top: "50%", right: 10, transform: "translateY(-50%)", zIndex: 5,
        opacity: hovered ? 1 : 0, transition: "opacity .25s",
        background: "rgba(0,0,0,0.75)", backdropFilter: "blur(6px)",
        border: "1px solid rgba(133,57,83,0.3)", padding: "7px 10px", textAlign: "center",
      }}>
        <div style={{ fontSize: 15, fontWeight: "900", color: "#F3F4F4", lineHeight: 1 }}>{drone.vehicles}</div>
        <div style={{ fontSize: 7, letterSpacing: "0.15em", color: "#853953", marginTop: 2 }}>VEHICLES</div>
      </div>

      {/* Zone badge */}
      <div style={{
        position: "absolute", top: 10, left: "50%", transform: "translateX(-50%)", zIndex: 5,
        opacity: hovered ? 1 : 0, transition: "opacity .25s",
        background: "rgba(133,57,83,0.15)", border: "1px solid rgba(133,57,83,0.3)",
        padding: "2px 8px",
      }}>
        <span style={{ fontSize: 8, color: "#853953", fontWeight: "bold", letterSpacing: "0.15em" }}>{drone.zone}</span>
      </div>
    </div>
  );
}

// Small control button helper
function CtrlBtn({ onClick, children, accent }) {
  const [h, setH] = useState(false);
  return (
    <button onClick={onClick}
      onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{
        width: 26, height: 26, display: "flex", alignItems: "center", justifyContent: "center",
        background: h ? (accent ? "#853953" : "rgba(255,255,255,0.18)") : (accent ? "rgba(133,57,83,0.65)" : "rgba(0,0,0,0.6)"),
        border: `1px solid ${accent ? "rgba(133,57,83,0.5)" : "rgba(255,255,255,0.1)"}`,
        color: "#fff", cursor: "pointer", transition: "background .15s",
      }}>
      {children}
    </button>
  );
}

// ── Fullscreen Modal with AI Analysis ────────────────────────────────────────
function FullscreenModal({ drone, onClose }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [capturedFrame, setCapturedFrame] = useState(null);
  const time = useClock();
  const battColor = drone.battery > 60 ? "#4ade80" : drone.battery > 30 ? "#ff8c00" : "#ff4444";

  useEffect(() => {
    const handleKeyDown = async (e) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.code === "Space") {
        e.preventDefault();
        await captureAndAnalyze();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    playing ? videoRef.current.pause() : videoRef.current.play();
    setPlaying(p => !p);
  };

  const captureAndAnalyze = async () => {
    if (!videoRef.current || analyzing) return;

    const video = videoRef.current;
    const canvas = canvasRef.current || document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0);

    const frameDataUrl = canvas.toDataURL("image/jpeg", 0.9);
    const base64Data = frameDataUrl.split(",")[1];
    
    setCapturedFrame(frameDataUrl);
    setAnalyzing(true);
    setAnalysis(null);

    try {
      const response = await fetch(`${API_URL}/api/reports/analyze-frame`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: base64Data, mimeType: "image/jpeg" })
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error || "Analysis request failed");
      }

      const text = data?.text;
      if (!text) throw new Error("No analysis received from backend.");

      setAnalysis(text);

      // Save analysis to backend
      try {
        const saveResponse = await fetch(`${API_URL}/api/reports/save-analysis`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            droneId: drone.id,
            location: drone.location,
            zone: drone.zone,
            analysisText: text,
            coordinates: { lat: 25.5360, lng: 84.8517 }, // IIT Patna, Bihta
            capturedFrameData: frameDataUrl,
            timestamp: new Date().toISOString()
          })
        });

        const saveData = await saveResponse.json();
        
        if (!saveResponse.ok) {
          console.warn("❌ Failed to save analysis:", saveData);
        } else {
          console.log("✅ Analysis saved to database:", saveData);
        }
      } catch (saveErr) {
        console.error("❌ Error saving to backend:", saveErr);
      }
    } catch (err) {
      setAnalysis(`ERROR: ${err.message}`);
    } finally {
      setAnalyzing(false);
    }
  };

  const renderAnalysis = (text) => {
    const lines = text.split("\n").filter(Boolean);
    return lines.map((line, i) => {
      if (/^#{1,3}\s/.test(line)) {
        return <h3 key={i} className="text-[#4ade80] font-black text-base mt-4 mb-2 tracking-widest uppercase" style={{ letterSpacing: "0.15em" }}>{line.replace(/^#+\s/, "")}</h3>;
      }
      if (/^\d+\./.test(line) || /^[-•*]/.test(line.trim())) {
        return (
          <div key={i} className="flex gap-3 my-2">
            <span className="text-[#4ade80] mt-0.5 text-sm font-bold">▸</span>
            <p className="text-[#F3F4F4] text-sm font-semibold leading-relaxed">{line.replace(/^[\d\.\-•*]+\s*/, "")}</p>
          </div>
        );
      }
      if (line.startsWith("**") && line.endsWith("**")) {
        return <p key={i} className="text-[#4ade80] font-black text-sm mt-3 mb-2" style={{ letterSpacing: "0.08em" }}>{line.replace(/\*\*/g, "")}</p>;
      }
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      return (
        <p key={i} className="text-[#F3F4F4] text-sm font-semibold leading-relaxed my-2">
          {parts.map((part, j) =>
            part.startsWith("**") && part.endsWith("**")
              ? <strong key={j} className="text-[#4ade80] font-black">{part.replace(/\*\*/g, "")}</strong>
              : part
          )}
        </p>
      );
    });
  };

  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, zIndex: 100,
      background: "rgba(0,0,0,0.96)", backdropFilter: "blur(8px)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Courier New', monospace",
    }}>
      <canvas ref={canvasRef} style={{ display: "none" }} />
      
      <div onClick={e => e.stopPropagation()} style={{ width: "100%", maxWidth: 1400, margin: "0 32px", display: "flex", gap: 16 }}>

        {/* Left: Video Panel */}
        <div style={{ flex: analysis ? "0 0 65%" : "1 1 100%" }}>
          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#4ade80", boxShadow: "0 0 8px #4ade80", animation: "pdot 1.5s ease-in-out infinite" }} />
                <span style={{ fontSize: 16, fontWeight: "900", color: "#F3F4F4", letterSpacing: "-0.5px" }}>{drone.id}</span>
              </div>
              <span style={{ color: "#666" }}>·</span>
              <span style={{ fontSize: 11, color: "#aaa", letterSpacing: "0.08em" }}>{drone.location}</span>
              <span style={{ color: "#666" }}>·</span>
              <span style={{ fontSize: 11, color: "#853953", letterSpacing: "0.1em" }}>{drone.zone}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 11, color: "#aaa", letterSpacing: "0.1em" }}>{time} UTC+5:30</span>
              <button onClick={onClose} style={{
                padding: "8px 16px", fontSize: 10, fontWeight: "bold", letterSpacing: "0.12em",
                background: "transparent", border: "1px solid rgba(133,57,83,0.3)", color: "#aaa", cursor: "pointer",
                fontFamily: "'Courier New', monospace", transition: "all .15s",
              }}
                onMouseEnter={e => { e.currentTarget.style.background = "rgba(133,57,83,0.15)"; e.currentTarget.style.color = "#F3F4F4"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#aaa"; }}>
                ESC / CLOSE ✕
              </button>
            </div>
          </div>

          {/* Video */}
          <div style={{ position: "relative", aspectRatio: "16/9", background: "#000", overflow: "hidden" }}>
            <video
              ref={videoRef}
              src={drone.src}
              crossOrigin="anonymous"
              autoPlay
              muted
              loop
              playsInline
              style={{ width: "100%", height: "100%", objectFit: "cover", filter: "saturate(0.7) brightness(0.85)" }}
            />
            <CRTOverlay />

            {/* Click-to-toggle */}
            <div onClick={togglePlay} style={{ position: "absolute", inset: 0, zIndex: 6, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {!playing && (
                <div style={{
                  width: 80, height: 80, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                  background: "rgba(133,57,83,0.75)", border: "2px solid rgba(133,57,83,0.6)", backdropFilter: "blur(8px)",
                }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="white"><polygon points="5,3 19,12 5,21" /></svg>
                </div>
              )}
            </div>

            {/* REC badge */}
            <div style={{ position: "absolute", top: 16, left: 16, zIndex: 7, display: "flex", alignItems: "center", gap: 6, padding: "4px 10px", background: "rgba(0,0,0,0.7)", border: "1px solid rgba(255,68,68,0.3)", backdropFilter: "blur(6px)" }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#ff4444", animation: "blnk 1s step-end infinite" }} />
              <span style={{ fontSize: 10, color: "#ff4444", fontWeight: "bold", letterSpacing: "0.14em" }}>LIVE REC</span>
            </div>

            {/* Spacebar hint */}
            <div style={{ position: "absolute", top: 16, right: 16, zIndex: 7, display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", background: "rgba(133,57,83,0.75)", border: "1px solid rgba(133,57,83,0.5)", backdropFilter: "blur(6px)" }}>
              <CameraIcon />
              <span style={{ fontSize: 10, color: "#F3F4F4", fontWeight: "bold", letterSpacing: "0.12em" }}>SPACEBAR = ANALYZE</span>
            </div>

            {/* HUD top-right */}
            <div style={{ position: "absolute", bottom: 16, right: 16, zIndex: 7, background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.07)", padding: "14px 18px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px 28px" }}>
                {[
                  { l: "ALTITUDE", v: `${drone.altitude}m`, c: "#F3F4F4" },
                  { l: "SPEED", v: `${drone.speed} km/h`, c: "#F3F4F4" },
                  { l: "BATTERY", v: `${drone.battery}%`, c: battColor },
                  { l: "SIGNAL", v: `${drone.signal} ${drone.strength}%`, c: "#F3F4F4" },
                  { l: "VEHICLES", v: drone.vehicles, c: "#853953" },
                  { l: "ZONE", v: drone.zone, c: "#853953" },
                ].map(({ l, v, c }) => (
                  <div key={l}>
                    <div style={{ fontSize: 8, color: "#666", letterSpacing: "0.15em", marginBottom: 3 }}>{l}</div>
                    <div style={{ fontSize: 13, fontWeight: "900", color: c }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom controls */}
            <div style={{ position: "absolute", bottom: 16, left: 16, zIndex: 7, display: "flex", alignItems: "flex-end", justifyContent: "space-between", right: analysis ? 16 : 200 }}>
              <span style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", letterSpacing: "0.08em" }}>📍 {drone.location}</span>
              <div style={{ display: "flex", gap: 6 }}>
                {[
                  { label: playing ? "PAUSE" : "PLAY", icon: playing ? <PauseIcon /> : <PlayIcon />, fn: togglePlay, accent: true },
                  { label: muted ? "UNMUTE" : "MUTE", icon: muted ? <MuteIcon /> : <UnmuteIcon />, fn: () => { if (videoRef.current) { videoRef.current.muted = !muted; setMuted(m => !m); } } },
                  { label: "ANALYZE", icon: <CameraIcon />, fn: captureAndAnalyze, accent: true },
                ].map(({ label, icon, fn, accent }) => (
                  <button key={label} onClick={fn} style={{
                    display: "flex", alignItems: "center", gap: 6, padding: "8px 14px",
                    fontSize: 10, fontWeight: "bold", letterSpacing: "0.12em",
                    background: accent ? "#853953" : "rgba(255,255,255,0.08)",
                    color: accent ? "#fff" : "#aaa",
                    border: `1px solid ${accent ? "rgba(133,57,83,0.5)" : "rgba(255,255,255,0.1)"}`,
                    cursor: "pointer", fontFamily: "'Courier New', monospace",
                  }}>
                    {icon} {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Stat strip */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 1, marginTop: 4, background: "#0a060a" }}>
            {[
              { l: "STATUS", v: drone.status.toUpperCase(), c: drone.status === "warning" ? "#ff4444" : "#4ade80" },
              { l: "ALTITUDE", v: `${drone.altitude}m`, c: "#F3F4F4" },
              { l: "SPEED", v: `${drone.speed} km/h`, c: "#F3F4F4" },
              { l: "BATTERY", v: `${drone.battery}%`, c: battColor },
              { l: "VEHICLES", v: drone.vehicles, c: "#853953" },
              { l: "ZONE", v: drone.zone, c: "#853953" },
            ].map(({ l, v, c }) => (
              <div key={l} style={{ background: "rgba(14,8,12,0.95)", border: "1px solid rgba(255,255,255,0.04)", padding: "10px 0", textAlign: "center" }}>
                <div style={{ fontSize: 8, letterSpacing: "0.14em", color: "#666", marginBottom: 5 }}>{l}</div>
                <div style={{ fontSize: 13, fontWeight: "900", color: c }}>{v}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Analysis Panel */}
        {(analyzing || analysis || capturedFrame) && (
          <div style={{ flex: "0 0 33%", display: "flex", flexDirection: "column", gap: 10 }}>
            {/* Analysis Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 10, borderBottom: "1px solid rgba(133,57,83,0.2)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 3, height: 20, background: "#853953" }} />
                <span style={{ fontSize: 12, fontWeight: "900", color: "#F3F4F4", letterSpacing: "0.1em" }}>ANALYSIS PANEL</span>
              </div>
              {analysis && (
                <span style={{ fontSize: 9, color: "#666", letterSpacing: "0.1em" }}>ANALYSIS COMPLETE</span>
              )}
            </div>

            {/* Captured Frame Preview */}
            {capturedFrame && (
              <div style={{ position: "relative", aspectRatio: "16/9", overflow: "hidden", border: "1px solid rgba(133,57,83,0.2)" }}>
                <img src={capturedFrame} alt="Captured" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                <div style={{ position: "absolute", top: 8, left: 8, padding: "3px 8px", background: "rgba(133,57,83,0.85)", border: "1px solid rgba(133,57,83,0.5)" }}>
                  <span style={{ fontSize: 8, color: "#F3F4F4", fontWeight: "bold", letterSpacing: "0.12em" }}>CAPTURED FRAME</span>
                </div>
              </div>
            )}

            {/* Analysis Content */}
            <div style={{ flex: 1, background: "rgba(14,8,12,0.95)", border: "1px solid rgba(133,57,83,0.2)", padding: 16, overflowY: "auto", minHeight: 300 }}>
              {analyzing && (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 200 }}>
                  <div style={{ position: "relative", width: 64, height: 64, marginBottom: 16 }}>
                    <div style={{ position: "absolute", inset: 0, border: "2px solid rgba(133,57,83,0.2)", borderRadius: "50%" }} />
                    <div style={{ position: "absolute", inset: 0, border: "2px solid transparent", borderTopColor: "#853953", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
                    <div style={{ position: "absolute", inset: 8, border: "1px solid transparent", borderTopColor: "rgba(133,57,83,0.5)", borderRadius: "50%", animation: "spin 0.8s linear infinite reverse" }} />
                  </div>
                  <span style={{ fontSize: 11, color: "#853953", letterSpacing: "0.14em", fontWeight: "bold" }}>PROCESSING UNDERWAY</span>
                  <span style={{ fontSize: 9, color: "#666", letterSpacing: "0.1em", marginTop: 8 }}>Analyzing traffic patterns...</span>
                </div>
              )}

              {!analyzing && analysis && (
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 16, paddingBottom: 12, borderBottom: "2px solid #4ade80" }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#4ade80", animation: "pdot 1.5s ease-in-out infinite", boxShadow: "0 0 8px #4ade80" }} />
                    <span style={{ fontSize: 11, color: "#4ade80", letterSpacing: "0.16em", fontWeight: "900" }}>✓ ANALYSIS COMPLETE</span>
                    <span style={{ marginLeft: "auto", fontSize: 9, color: "#aaa" }}>{new Date().toLocaleTimeString()}</span>
                  </div>
                  <div style={{ background: "rgba(74,222,128,0.08)", border: "1px solid rgba(74,222,128,0.25)", borderRadius: "4px", padding: "16px", marginBottom: "12px" }}>
                    {renderAnalysis(analysis)}
                  </div>
                </div>
              )}

              {!analyzing && !analysis && capturedFrame && (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 200 }}>
                  <span style={{ fontSize: 10, color: "#666", letterSpacing: "0.12em" }}>Press SPACEBAR again to analyze</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function LiveDroneFeedPage() {
  const [fullscreen, setFullscreen] = useState(null);
  const [gridCols, setGridCols] = useState(4);
  const [filterZone, setFilterZone] = useState("all");
  const time = useClock();

  const zones = ["all", "ZONE-A", "ZONE-B", "ZONE-C", "ZONE-D"];
  const visible = filterZone === "all" ? DRONE_VIDEOS : DRONE_VIDEOS.filter(d => d.zone === filterZone);
  const active = DRONE_VIDEOS.filter(d => d.status !== "warning").length;
  const warning = DRONE_VIDEOS.filter(d => d.status === "warning").length;

  return (
    <div style={{
      background: "#2C2C2C", minHeight: "100vh", color: "#F3F4F4"
    }}>
      <div style={{ position: "relative" }}>

        {/* ── Header ── */}
        <div style={{ background: "rgba(14,8,12,0.95)", borderBottom: "1px solid rgba(133,57,83,0.2)", boxShadow: "0 1px 3px rgba(0,0,0,0.3)" }}>
          <div style={{ maxWidth: 1600, margin: "0 auto", padding: "18px 32px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>

              {/* Left: title + pills */}
              <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <div style={{ width: 3, height: 22, background: "#853953" }} />
                    <span style={{ fontSize: 10, letterSpacing: "0.18em", color: "#853953" }}>LIVE SURVEILLANCE</span>
                  </div>
                  <h1 style={{ fontSize: 26, fontWeight: "900", letterSpacing: "-1px", color: "#F3F4F4", lineHeight: 1 }}>
                    DRONE FEED <span style={{ color: "#853953" }}>COMMAND</span>
                  </h1>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  {[
                    { l: `${active} ACTIVE`, c: "#4ade80", b: "rgba(74,222,128,0.2)" },
                    { l: `${warning} WARNING`, c: "#ff4444", b: "rgba(255,68,68,0.2)" },
                    { l: `${DRONE_VIDEOS.length} DRONES`, c: "#888", b: "rgba(0,0,0,0.1)" },
                  ].map(({ l, c, b }) => (
                    <div key={l} style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 10px", background: "rgba(133,57,83,0.05)", border: `1px solid ${b}` }}>
                      <span style={{ width: 5, height: 5, borderRadius: "50%", background: c }} />
                      <span style={{ fontSize: 9, color: c, fontWeight: "bold", letterSpacing: "0.12em" }}>{l}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: clock + zones + grid toggle */}
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <span style={{ fontSize: 10, color: "#aaa", letterSpacing: "0.1em" }}>{time} UTC+5:30</span>

                {/* Zone filter */}
                <div style={{ display: "flex", gap: 2 }}>
                  {zones.map(z => (
                    <button key={z} onClick={() => setFilterZone(z)} style={{
                      padding: "5px 10px", fontSize: 9, fontWeight: "bold", letterSpacing: "0.12em", cursor: "pointer",
                      background: filterZone === z ? "#853953" : "rgba(255,255,255,0.04)",
                      color: filterZone === z ? "#F3F4F4" : "#666",
                      border: `1px solid ${filterZone === z ? "#853953" : "rgba(255,255,255,0.08)"}`,
                      fontFamily: "'Courier New', monospace", transition: "all .15s",
                    }}>
                      {z === "all" ? "ALL" : z}
                    </button>
                  ))}
                </div>

                {/* Grid cols */}
                <div style={{ display: "flex", gap: 2 }}>
                  {[2, 3, 4].map(n => (
                    <button key={n} onClick={() => setGridCols(n)} style={{
                      width: 30, height: 30, display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 10, fontWeight: "bold", cursor: "pointer",
                      background: gridCols === n ? "#853953" : "rgba(255,255,255,0.04)",
                      color: gridCols === n ? "#fff" : "#666",
                      border: `1px solid ${gridCols === n ? "#853953" : "rgba(255,255,255,0.08)"}`,
                      fontFamily: "'Courier New', monospace", transition: "all .15s",
                    }}>{n}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Warning banner */}
        {warning > 0 && (
          <div style={{ background: "rgba(255,68,68,0.07)", borderBottom: "1px solid rgba(255,68,68,0.18)" }}>
            <div style={{ maxWidth: 1600, margin: "0 auto", padding: "8px 32px", display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#ff4444", flexShrink: 0, animation: "blnk .8s step-end infinite" }} />
              <span style={{ fontSize: 10, color: "#ff4444", fontWeight: "bold", letterSpacing: "0.1em" }}>
                ⚠ ATTENTION — {warning} drone{warning > 1 ? "s" : ""} reporting critical battery. Recommend immediate return-to-base protocol.
              </span>
            </div>
          </div>
        )}

        {/* ── Grid ── */}
        <div style={{ maxWidth: 1600, margin: "0 auto", padding: "20px 32px 48px" }}>
          {visible.length === 0 ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "96px 0", border: "1px solid rgba(255,255,255,0.05)", background: "rgba(255,255,255,0.01)" }}>
              <span style={{ fontSize: 11, color: "#2a1020", letterSpacing: "0.2em" }}>NO FEEDS IN {filterZone}</span>
            </div>
          ) : (
            <div style={{
              display: "grid",
              gridTemplateColumns: `repeat(${gridCols}, 1fr)`,
              gap: 2,
              transition: "grid-template-columns .3s ease",
            }}>
              {visible.map(drone => (
                <FeedCard key={drone.id} drone={drone} onExpand={() => setFullscreen(drone)} />
              ))}
            </div>
          )}

          {/* Legend */}
          <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 20, paddingTop: 16, borderTop: "1px solid rgba(255,255,255,0.04)" }}>
            {[
              { c: "#4ade80", l: "Active — In flight, normal operations" },
              { c: "#ff8c00", l: "Hovering — Stationary surveillance mode" },
              { c: "#ff4444", l: "Warning — Critical battery or system alert" },
            ].map(({ c, l }) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: c }} />
                <span style={{ fontSize: 9, color: "#F3F4F4", letterSpacing: "0.08em" }}>{l}</span>
              </div>
            ))}
            <span style={{ marginLeft: "auto", fontSize: 9, color: "#aaa", letterSpacing: "0.1em" }}>
              FEEDS ENCRYPTED · AES-256 · 5G UPLINK
            </span>
          </div>
        </div>
      </div>

      {fullscreen && <FullscreenModal drone={fullscreen} onClose={() => setFullscreen(null)} />}

      <style>{`
        @keyframes pdot  { 0%,100%{opacity:1;transform:scale(1)}  50%{opacity:.4;transform:scale(.75)} }
        @keyframes blnk  { 0%,100%{opacity:1} 50%{opacity:0} }
      `}</style>
    </div>
  );
}





