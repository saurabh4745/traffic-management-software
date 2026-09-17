require("dotenv").config(); // ✅ Must be first line

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// ✅ Middleware
app.use(cors({
  origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
}));

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

// ✅ Logging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  if (req.method === "POST" || req.method === "PUT") {
    console.log("Request Body:", JSON.stringify(req.body, null, 2));
  }
  next();
});

// ✅ MongoDB Connection
mongoose.connect(
  "mongodb+srv://major_project:1234%405678@cluster0.y0xfqbi.mongodb.net/trafficDB?retryWrites=true&w=majority"
)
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

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});