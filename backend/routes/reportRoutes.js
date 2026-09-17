const express = require("express");
const router = express.Router();
const TrafficReport = require("../models/TrafficReport");

// ➕ Add Report
router.post("/add", async (req, res) => {
  try {
    console.log("📨 POST /api/reports/add received");
    console.log("Incoming Data:", req.body);

    // Validate required fields
    if (!req.body.location || !req.body.severity || !req.body.reportedAt) {
      return res.status(400).json({ error: "Missing required fields: location, severity, reportedAt" });
    }

    const report = new TrafficReport({
      location: req.body.location,
      severity: req.body.severity,
      reason: req.body.reason || "",
      delayMinutes: req.body.delayMinutes ? Number(req.body.delayMinutes) : 0,
      reportedAt: new Date(req.body.reportedAt),
      clearedAt: req.body.clearedAt ? new Date(req.body.clearedAt) : null
    });

    await report.save();
    console.log("✅ Report saved:", report);

    res.status(201).json(report);
  } catch (err) {
    console.error("❌ Error saving report:", err);
    res.status(500).json({ error: err.message });
  }
});

// 📥 Get All Reports
router.get("/all", async (req, res) => {
  try {
    const reports = await TrafficReport.find().sort({ reportedAt: -1 });
    res.json(reports);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// 🆕 Save AI Analysis from Drone Feed
router.post("/save-analysis", async (req, res) => {
  try {
    const { droneId, location, coordinates, analysisText, zone } = req.body;

    console.log("🤖 AI Analysis received from drone:", { droneId, location, zone });
    console.log("📝 Analysis text:", analysisText.substring(0, 100) + "...");

    // Validate required fields
    if (!analysisText) {
      return res.status(400).json({ error: "Missing analysisText field" });
    }

    // Parse the AI analysis text
    const parsed = parseAIAnalysis(analysisText);
    
    if (!parsed) {
      return res.status(400).json({ error: "Failed to parse analysis" });
    }

    console.log("✓ Parsed analysis:", parsed);

    // Determine severity based on density
    const severity = determineSeverity(parsed.density);

    // Create traffic report
    const report = new TrafficReport({
      location: location || `${droneId} - ${zone}`,
      coordinates: coordinates || null,
      severity,
      density: parsed.density,
      vehicleCount: parsed.vehicleCount,
      vehicleTypes: parsed.vehicleTypes,
      flowPattern: parsed.flowPattern,
      reason: parsed.incidents,
      recommendation: parsed.recommendation,
      reportedAt: new Date(),
      delayMinutes: estimateDelay(parsed.density, parsed.flowPattern)
    });

    const savedReport = await report.save();

    console.log("✅ AI Analysis saved to MongoDB:", savedReport._id);
    console.log("📊 Report details:", {
      id: savedReport._id,
      location: savedReport.location,
      zone,
      density: savedReport.density,
      vehicleCount: savedReport.vehicleCount,
      severity: savedReport.severity
    });

    res.status(201).json({ 
      success: true, 
      reportId: savedReport._id,
      message: "Analysis saved successfully",
      data: savedReport 
    });

  } catch (err) {
    console.error("❌ Error saving AI analysis:", err);
    res.status(500).json({ 
      error: err.message,
      details: "Failed to save analysis to database"
    });
  }
});

// 🆕 Get Recent AI Analysis Reports
router.get("/ai-reports", async (req, res) => {
  try {
    const reports = await TrafficReport.find({ 
      density: { $exists: true } 
    })
    .sort({ reportedAt: -1 })
    .limit(20);
    
    res.json(reports);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ────────────────────────────────────────────────────────────────────────────
// 🛠️ HELPER FUNCTIONS
// ────────────────────────────────────────────────────────────────────────────

// Parse AI analysis text into structured data
function parseAIAnalysis(text) {
  try {
    const lines = text.split("\n").filter(Boolean);
    const result = {
      density: "",
      vehicleCount: 0,
      vehicleTypes: [],
      flowPattern: "",
      incidents: "",
      recommendation: ""
    };

    lines.forEach(line => {
      // Remove markdown formatting and bullet points
      const cleaned = line.replace(/^[▸\-•\*\d\.]+\s*/, "").trim();

      if (/density:/i.test(cleaned)) {
        result.density = cleaned.replace(/density:\s*/i, "").trim();
      } 
      else if (/vehicles:/i.test(cleaned)) {
        const vehicleText = cleaned.replace(/vehicles:\s*/i, "").trim();
        
        // Extract vehicle count (look for first number)
        const countMatch = vehicleText.match(/(\d+)/);
        if (countMatch) {
          result.vehicleCount = parseInt(countMatch[1]);
        }
        
        // Extract vehicle types
        const types = [];
        if (/car/i.test(vehicleText)) types.push("car");
        if (/truck/i.test(vehicleText)) types.push("truck");
        if (/bus/i.test(vehicleText)) types.push("bus");
        if (/motorcycle|bike|motorbike/i.test(vehicleText)) types.push("motorcycle");
        if (/auto|rickshaw/i.test(vehicleText)) types.push("auto");
        if (/van/i.test(vehicleText)) types.push("van");
        
        result.vehicleTypes = types.length > 0 ? types : ["mixed"];
      }
      else if (/flow:/i.test(cleaned)) {
        result.flowPattern = cleaned.replace(/flow:\s*/i, "").trim();
      }
      else if (/incident/i.test(cleaned)) {
        result.incidents = cleaned.replace(/incidents?:\s*/i, "").trim();
      }
      else if (/recommendation/i.test(cleaned)) {
        result.recommendation = cleaned.replace(/recommendations?:\s*/i, "").trim();
      }
    });

    return result;
  } catch (err) {
    console.error("❌ Parse error:", err);
    return null;
  }
}

// Determine severity from density and flow pattern
function determineSeverity(density) {
  const lower = density.toLowerCase();
  
  if (lower.includes("heavy") || lower.includes("severe") || lower.includes("congestion") || lower.includes("gridlock")) {
    return "critical";
  } else if (lower.includes("moderate") || lower.includes("medium") || lower.includes("busy")) {
    return "moderate";
  } else if (lower.includes("light") || lower.includes("low") || lower.includes("free") || lower.includes("clear")) {
    return "low";
  }
  
  return "moderate"; // default
}

// Estimate delay based on traffic conditions
function estimateDelay(density, flow) {
  const densityLower = density.toLowerCase();
  const flowLower = flow.toLowerCase();
  
  // Critical congestion
  if (densityLower.includes("heavy") || densityLower.includes("severe") || 
      flowLower.includes("standstill") || flowLower.includes("gridlock") || 
      flowLower.includes("stopped")) {
    return Math.floor(Math.random() * 20) + 20; // 20-40 mins
  } 
  // Moderate congestion
  else if (densityLower.includes("moderate") || densityLower.includes("busy") ||
           flowLower.includes("slow") || flowLower.includes("congested")) {
    return Math.floor(Math.random() * 10) + 10; // 10-20 mins
  } 
  // Light traffic
  else {
    return Math.floor(Math.random() * 5) + 2; // 2-7 mins
  }
}

module.exports = router;