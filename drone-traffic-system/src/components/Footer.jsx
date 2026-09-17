import { Link } from "react-router-dom";

const NAV_LINKS = [
  { label: "Live Drone Feed", to: "/live" },
  { label: "Traffic Map", to: "/" },
  { label: "Drone Control", to: "/control" },
  { label: "Analytics", to: "/analytics" },
  { label: "Alerts", to: "/" },
  { label: "Reports", to: "/" },
];

const SYSTEM_STATUS = [
  { label: "Drone Fleet", ok: true },
  { label: "Data Pipeline", ok: true },
  { label: "AI Engine", ok: true },
  { label: "Alert Service", ok: true },
];

export default function Footer() {
  return (
    <footer
      style={{ background: "#2C2C2C", color: "#F3F4F4" }}
      className="pt-14 pb-8 px-8"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-4 gap-10 mb-12">

          {/* Brand */}
          <div className="col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <svg width="24" height="24" viewBox="0 0 28 28" fill="none">
                <circle cx="7" cy="7" r="4" stroke="#853953" strokeWidth="2" />
                <circle cx="21" cy="7" r="4" stroke="#853953" strokeWidth="2" />
                <circle cx="7" cy="21" r="4" stroke="#853953" strokeWidth="2" />
                <circle cx="21" cy="21" r="4" stroke="#853953" strokeWidth="2" />
                <rect x="11" y="11" width="6" height="6" rx="1" fill="#853953" />
                <line x1="9" y1="9" x2="11" y2="11" stroke="#853953" strokeWidth="1.5" />
                <line x1="19" y1="9" x2="17" y2="11" stroke="#853953" strokeWidth="1.5" />
                <line x1="9" y1="19" x2="11" y2="17" stroke="#853953" strokeWidth="1.5" />
                <line x1="19" y1="19" x2="17" y2="17" stroke="#853953" strokeWidth="1.5" />
              </svg>
              <span className="font-bold text-sm tracking-wider">
                DRONE TRAFFIC MONITOR
              </span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: "#888" }}>
              Next-generation aerial intelligence for smarter, safer, and more
              responsive urban mobility.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4
              className="text-xs font-bold tracking-widest mb-4 uppercase"
              style={{ color: "#853953" }}
            >
              Platform
            </h4>
            <ul className="space-y-2 text-xs" style={{ color: "#aaa" }}>
              {NAV_LINKS.map(({ label, to }) => (
                <li key={label}>
                  <Link
                    to={to}
                    className="hover:text-white transition-colors"
                    style={{ color: "inherit", textDecoration: "none" }}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* System Status */}
          <div>
            <h4
              className="text-xs font-bold tracking-widest mb-4 uppercase"
              style={{ color: "#853953" }}
            >
              System Status
            </h4>
            <ul className="space-y-3 text-xs">
              {SYSTEM_STATUS.map(({ label, ok }) => (
                <li
                  key={label}
                  className="flex items-center gap-2"
                  style={{ color: "#aaa" }}
                >
                  <span
                    className="w-2 h-2 rounded-full inline-block"
                    style={{ background: ok ? "#4ade80" : "#f87171" }}
                  />
                  {label}
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4
              className="text-xs font-bold tracking-widest mb-4 uppercase"
              style={{ color: "#853953" }}
            >
              Contact
            </h4>
            <ul className="space-y-2 text-xs" style={{ color: "#aaa" }}>
              <li>ops@dronetrafficmonitor.io</li>
              <li>+1 (800) 555-DRONE</li>
              <li>Command Center, Block 4-B</li>
              <li>Urban Mobility District</li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className="border-t pt-6 flex justify-between items-center text-xs"
          style={{ borderColor: "#3a3a3a", color: "#555" }}
        >
          <span>© 2025 Drone Traffic Monitor. All rights reserved.</span>
          <span style={{ color: "#853953" }}>● SYSTEM OPERATIONAL</span>
        </div>
      </div>
    </footer>
  );
}