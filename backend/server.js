require("dotenv").config(); // ✅ Must be first line

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// ✅ Middleware
// Cloud Run / reverse proxies: needed so rate limiting sees the real client IP
app.set("trust proxy", 1);

// Allowed browser origins: local dev + any in CORS_ORIGINS (comma-separated)
const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  ...(process.env.CORS_ORIGINS || "").split(",").map(o => o.trim().replace(/\/$/, "")).filter(Boolean),
];
app.use(cors({
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
}));

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

// ✅ Logging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  if (process.env.NODE_ENV !== "production" && (req.method === "POST" || req.method === "PUT")) {
    console.log("Request Body:", JSON.stringify(req.body, null, 2).slice(0, 1000));
  }
  next();
});

// ✅ MongoDB Connection
if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI is not set in backend/.env");
  process.exit(1);
}
mongoose.connect(process.env.MONGODB_URI)
.then(() => console.log("MongoDB Connected ✅"))
.catch(err => console.log("DB Error:", err));

// 🔥 Create geo index for heatmap
mongoose.connection.once("open", async () => {
  try {
    const db = mongoose.connection.db;
    await db.collection("trafficreports").createIndex({ coordinates: "2dsphere" });
    console.log("Geo Index Created ✅");
  } catch (err) {
    console.log("Index Error:", err.message);
  }
});

// ✅ Routes
const reportRoutes = require("./routes/reportRoutes");
const authorityReportRoutes = require("./routes/authorityReport"); // ✅ NEW

const rateLimit = require("express-rate-limit");
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10, // 10 AI/email calls per IP per minute
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests, please slow down." },
});
app.use(["/api/reports/analyze-frame", "/api/reports/generate-authority-report", "/api/reports/send-authority-email"], aiLimiter);

const analyzeFrameRoutes = require("./routes/analyzeFrame");
app.use("/api/reports", analyzeFrameRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/reports", authorityReportRoutes); // ✅ NEW

// 🔥 Heatmap API
const TrafficReport = require("./models/TrafficReport");

app.get("/api/heatmap", async (req, res) => {
  try {
    const data = await TrafficReport.find(
      { coordinates: { $exists: true } },
      { coordinates: 1, density: 1, severity: 1 }
    );
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🔥 Daily Report API
app.get("/api/daily-data", async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const data = await TrafficReport.find({
      reportedAt: { $gte: today }
    });

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Test route
app.get("/", (req, res) => {
  res.send("API is running 🚀");
});

// ✅ Start server
const PORT = process.env.PORT || 5001;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});