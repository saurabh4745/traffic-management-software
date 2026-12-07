// Runtime configuration (set via VITE_* env vars at build time).
// Local dev falls back to the local backend and the bundled /videos folder.
export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5001").replace(/\/$/, "");
export const VIDEO_BASE_URL = (import.meta.env.VITE_VIDEO_BASE_URL || "/videos").replace(/\/$/, "");
