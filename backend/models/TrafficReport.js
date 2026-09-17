const mongoose = require("mongoose");

const trafficReportSchema = new mongoose.Schema({
    location: {
        type: String,
        required: true
    },

    // 🆕 Add coordinates for heatmap
    coordinates: {
        lat: Number,
        lng: Number
    },

    severity: {
        type: String,
        required: true
    },

    // 🆕 AI analysis fields
    density: {
        type: String // light / moderate / heavy
    },

    vehicleCount: {
        type: Number
    },

    vehicleTypes: {
        type: [String]
    },

    flowPattern: {
        type: String
    },

    reason: {
        type: String
    },

    delayMinutes: {
        type: Number
    },

    // 🆕 Recommendation from AI
    recommendation: {
        type: String
    },

    reportedAt: {
        type: Date,
        required: true
    },

    clearedAt: {
        type: Date
    }

}, { timestamps: true });

module.exports = mongoose.model("TrafficReport", trafficReportSchema);