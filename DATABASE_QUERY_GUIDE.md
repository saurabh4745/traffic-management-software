# 🗄️ Database Query Guide - Viewing AI Analysis Results

Your AI analysis results are stored in **MongoDB Atlas** in the **`trafficreport` collection** (automatically pluralized by Mongoose). This guide shows you exactly how to access them.

---

## 📊 Data Structure

When you capture and analyze a drone frame, this is what gets stored in MongoDB:

```javascript
{
  _id: ObjectId("..."),
  location: "Zone A - Downtown District",
  coordinates: {
    lat: 28.6139,
    lng: 77.2090
  },
  severity: "HIGH",                    // Determined from density
  density: "Heavy",                    // AI analysis: light/moderate/heavy
  vehicleCount: 245,                   // Estimated count from AI
  vehicleTypes: ["car", "truck", "bus"],  // Detected vehicle types
  flowPattern: "Congested flow with bottleneck at intersection",
  reason: "Traffic congestion detected",
  recommendation: "Recommend traffic light adjustment...",
  reportedAt: 2024-12-20T14:35:22.123Z,
  createdAt: 2024-12-20T14:35:22.123Z,
  updatedAt: 2024-12-20T14:35:22.123Z,
  __v: 0
}
```

---

## 🌐 Method 1: MongoDB Atlas UI (Easiest)

### Step 1: Open MongoDB Atlas
1. Go to [mongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign in with your account
3. Click on your project
4. Click "Collections" or "Browse Collections"

### Step 2: Navigate to Your Database
- Select your **cluster**
- Select your **database** (likely `drone-traffic-system` or similar)
- Click on **`trafficreports` collection**

### Step 3: View Analysis Results
You'll see all your stored analysis records:

```
├── Record 1: Zone A - Heavy traffic, 245 vehicles
├── Record 2: Zone B - Moderate traffic, 87 vehicles
├── Record 3: Zone C - Light traffic, 32 vehicles
└── ...
```

**Click any record to expand and see full AI analysis details.**

---

## 🖥️ Method 2: MongoDB Shell / Compass

### Option A: MongoDB Atlas Shell (Web-based)
1. In MongoDB Atlas, click **Collections**
2. Click **⚙️ Tools** → **MongoDB Shell**
3. Run any query below

### Option B: MongoDB Compass (Desktop)
1. Download [MongoDB Compass](https://www.mongodb.com/products/compass)
2. Connect using your MongoDB Atlas connection string
3. Navigate: Database → Collection → Run queries

---

## 📝 Sample MongoDB Queries

### 1️⃣ Get ALL Analysis Results
```javascript
db.trafficreports.find()
```

**Output:** All traffic reports in the database

---

### 2️⃣ Get Only AI Analysis Results (with density field)
```javascript
db.trafficreports.find({ density: { $exists: true } })
```

**Output:** Only reports created from AI analysis (have `density` field)

---

### 3️⃣ Get Analysis Results from Last 24 Hours
```javascript
db.trafficreports.find({
  density: { $exists: true },
  reportedAt: { $gte: new Date(Date.now() - 24*60*60*1000) }
}).sort({ reportedAt: -1 })
```

---

### 4️⃣ Get Heavy Traffic Analysis
```javascript
db.trafficreports.find({
  density: "Heavy"
}).sort({ vehicleCount: -1 })
```

**Output:** All "Heavy" traffic analysis, sorted by vehicle count

---

### 5️⃣ Get Analysis by Specific Zone
```javascript
db.trafficreports.find({
  location: /Zone A/i
}).sort({ reportedAt: -1 })
```

Change `Zone A` to any location name from your drone feeds.

---

### 6️⃣ Get Analysis with High Vehicle Count
```javascript
db.trafficreports.find({
  vehicleCount: { $gte: 150 }
}).sort({ vehicleCount: -1 })
```

---

### 7️⃣ Count Total Analysis Records
```javascript
db.trafficreports.countDocuments({ density: { $exists: true } })
```

**Output:** `5` (example - shows how many analysis records exist)

---

### 8️⃣ Get All Recommendations
```javascript
db.trafficreports.find(
  { density: { $exists: true } },
  { location: 1, density: 1, recommendation: 1, _id: 0 }
)
```

**Output:** Shows only location, density, and AI recommendations

---

### 9️⃣ Get Average Vehicle Count by Density
```javascript
db.trafficreports.aggregate([
  { $match: { density: { $exists: true } } },
  { $group: {
      _id: "$density",
      avgVehicles: { $avg: "$vehicleCount" },
      count: { $sum: 1 }
    }
  },
  { $sort: { count: -1 } }
])
```

**Output:**
```
{ _id: "Heavy", avgVehicles: 234, count: 3 }
{ _id: "Moderate", avgVehicles: 98, count: 2 }
{ _id: "Light", avgVehicles: 32, count: 1 }
```

---

### 🔟 Get Latest Analysis Result
```javascript
db.trafficreports.findOne(
  { density: { $exists: true } },
  { sort: { reportedAt: -1 } }
)
```

---

## 🔍 Method 3: Using the API Endpoint

Your backend already has an endpoint to retrieve AI analysis:

### GET Recent AI Reports
```bash
curl http://localhost:5001/api/reports/ai-reports
```

**Response:**
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "location": "Zone A - Downtown District",
    "density": "Heavy",
    "vehicleCount": 245,
    "vehicleTypes": ["car", "truck", "bus"],
    "flowPattern": "Congested flow with bottleneck at intersection",
    "recommendation": "Recommend traffic light adjustment...",
    "reportedAt": "2024-12-20T14:35:22.123Z"
  }
]
```

This endpoint:
- ✅ Returns last 20 AI analysis reports
- ✅ Sorted by most recent first
- ✅ Only includes records with AI density analysis

---

## 📱 Method 4: Frontend Integration (Planned)

You can add a new page to view analysis history:

```javascript
// pages/AnalysisHistory.jsx
import React, { useEffect, useState } from 'react';

export default function AnalysisHistory() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5001/api/reports/ai-reports')
      .then(res => res.json())
      .then(data => {
        setReports(data);
        setLoading(false);
      });
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h1>📊 AI Analysis History</h1>
      {reports.map(report => (
        <div key={report._id} style={{
          border: '1px solid #ccc',
          padding: '15px',
          marginBottom: '10px',
          borderRadius: '8px'
        }}>
          <h3>{report.location}</h3>
          <p><strong>Density:</strong> {report.density}</p>
          <p><strong>Vehicles:</strong> {report.vehicleCount}</p>
          <p><strong>Flow:</strong> {report.flowPattern}</p>
          <p><strong>AI Recommendation:</strong> {report.recommendation}</p>
          <small>Analyzed: {new Date(report.reportedAt).toLocaleString()}</small>
        </div>
      ))}
    </div>
  );
}
```

---

## 🔐 MongoDB Connection String

Find your connection string in MongoDB Atlas:

1. **Atlas Dashboard** → **Cluster** → **Connect**
2. **Copy** the connection string
3. Should look like: `mongodb+srv://username:password@cluster.mongodb.net/dbname?retryWrites=true&w=majority`

Your backend uses this in `.env`:
```
MONGODB_URI=mongodb+srv://your-username:your-password@cluster.mongodb.net/drone-traffic-system?retryWrites=true&w=majority
```

---

## ✅ Quick Verification Checklist

After running an analysis from the Live Drone Feed:

- [ ] Go to MongoDB Atlas
- [ ] Navigate to `trafficreports` collection
- [ ] Verify a new record appears with:
  - [ ] Your location/zone name
  - [ ] `density` field filled (e.g., "Heavy")
  - [ ] `vehicleCount` field populated
  - [ ] `recommendation` field with AI text
  - [ ] `reportedAt` timestamp = current time

---

## 🐛 Troubleshooting

### Problem: No analysis records appearing in MongoDB
**Solution:** 
1. Check browser console for errors when capturing frame
2. Verify backend is running: `curl http://localhost:5001/api/reports/all`
3. Check MongoDB connection string in backend `.env`
4. Ensure `POST /api/reports/save-analysis` responds with 201 status

### Problem: Records saved but without AI fields (density, vehicleCount, etc)
**Solution:**
1. Check if Gemini API returned valid analysis text
2. Verify `parseAIAnalysis()` is correctly parsing the AI response
3. Add console.log in backend to see parsed data

### Problem: Can't connect to MongoDB Atlas
**Solution:**
1. Verify IP whitelist: Atlas → Network Access → allow your IP
2. Check credentials: username and password are correct
3. Database name matches what's in connection string

---

## 📚 Helpful MongoDB Commands

| Command | Purpose |
|---------|---------|
| `db.trafficreports.find().pretty()` | Show all reports formatted |
| `db.trafficreports.deleteMany({ ... })` | Delete specific records |
| `db.trafficreports.drop()` | Delete entire collection |
| `db.trafficreports.createIndex({ location: 1 })` | Create index for faster searches |
| `db.trafficreports.stats()` | Show collection statistics |

---

## 🎯 Next Steps

1. **View existing analysis** using any method above
2. **Test the flow**: Capture frame → Check MongoDB within 5 seconds
3. **Frontend integration**: Add "View Analysis History" page
4. **Analytics**: Build dashboard showing trends over time

Your analysis data is safely stored and queryable! 🎉
