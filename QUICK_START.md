# 🚀 Quick Start Guide - Drone Traffic Monitoring System

## ⚡ Get Running in 2 Steps

### Step 1: Start Backend Server
```bash
cd /Users/saurabh/Desktop/MAJOR_PROJECT\ copy/trial1/backend
node server.js
```
✅ You should see:
```
✅ MongoDB connected successfully
🚀 Server running on http://localhost:5001
```

### Step 2: Start Frontend
```bash
# In a NEW terminal window
cd /Users/saurabh/Desktop/MAJOR_PROJECT\ copy/trial1/drone-traffic-system
npm run dev
```
✅ You should see:
```
  VITE v4.x.x  ready in xxx ms
  ➜  Local:   http://localhost:5173
```

---

## 🎯 Access the Application

| Page | URL | Purpose |
|------|-----|---------|
| **Home** | http://localhost:5173 | Landing page & feature showcase |
| **Reports** | http://localhost:5173/reports | Create & view traffic incidents |
| **Live Drones** | http://localhost:5173/live | Multi-drone surveillance |
| **Analytics** | http://localhost:5173/analytics | AI-powered traffic analysis |
| **Drone Control** | http://localhost:5173/control | Fleet management |
| **Alerts** | http://localhost:5173/alerts | Alert monitoring |
| **Map** | http://localhost:5173/map | Traffic visualization |

---

## 📋 Test Workflow

### 1️⃣ Create Your First Report
```
1. Go to http://localhost:5173/reports
2. Fill out the form:
   ✓ Location: "Main Street - Junction 5"
   ✓ Severity: "High"
   ✓ Reason: "Traffic Accident"
   ✓ Delay Minutes: 15
   ✓ Reported At: (choose current time)
3. Click "Submit Report" ✓
4. See success message & table auto-refresh
```

### 2️⃣ View Reports Table
```
1. Reports appear instantly in the table below form
2. Check severity badges (colors: green/burgundy/orange)
3. View status: "Active" (orange) or "Cleared" (green)
4. See formatted dates and times
```

### 3️⃣ Test AI Analysis
```
1. Go to http://localhost:5173/analytics
2. Upload any traffic image (JPG, PNG, WEBP)
3. Click "Analyze Traffic →"
4. Wait 5-10 seconds for Gemini AI response
5. Read detailed traffic analysis report
```

### 4️⃣ Explore Other Pages
```
- Live Drone Feed: See drone telemetry data
- Drone Control: Manage fleet commands
- Alerts: View incident monitoring
- Traffic Map: See map placeholder
```

---

## 🔍 API Testing

### Create a Report via API
```bash
curl -X POST http://localhost:5001/api/reports/add \
  -H "Content-Type: application/json" \
  -d '{
    "location": "Highway 7 - Exit 22",
    "severity": "Medium",
    "reason": "Congestion",
    "delayMinutes": 10,
    "reportedAt": "2025-07-15T10:30:00Z"
  }'
```

### Get All Reports
```bash
curl http://localhost:5001/api/reports/all
```

---

## 🎨 UI Features to Explore

### Reports Page
- ✅ Multi-field form with validation
- ✅ Real-time table with sorting potential
- ✅ Color-coded severity badges
- ✅ Status indicators (Active/Cleared)
- ✅ Auto-refresh on new report
- ✅ Delete button (UI ready, backend pending)

### Home Page
- ✅ Hero section with drone visualization
- ✅ Feature showcase (6 features)
- ✅ Stats bar (drones, vehicles, uptime)
- ✅ How it works (4-step process)
- ✅ CTA buttons
- ✅ Professional footer

### Live Drone Feed
- ✅ Multi-drone grid view
- ✅ Zone filtering (ZONE-A, ZONE-B, etc.)
- ✅ Grid layout toggle (2x, 3x, 4x)
- ✅ Real-time telemetry data
- ✅ Battery & signal indicators
- ✅ Status badges

### Alerts Page
- ✅ Alert list with filtering
- ✅ Severity badges (Critical/High/Medium/Low)
- ✅ Type filters (Accident/Congestion/Parking)
- ✅ Search functionality
- ✅ Critical incident banners
- ✅ Modal details view

---

## ⚙️ Configuration

### Backend (.env)
```
MONGODB_URI=mongodb+srv://<db_username>:<db_password>@cluster0.y0xfqbi.mongodb.net/trafficDB
PORT=5001
```

### Frontend (hardcoded currently)
- Gemini API Key: Already in `TrafficAnalytics.jsx`
- Backend URL: `http://localhost:5001`
- Frontend Port: `5173`

---

## 🐛 Troubleshooting

### Port 5001 Already in Use?
```bash
lsof -i :5001
kill -9 <PID>
```

### Port 5173 Already in Use?
```bash
lsof -i :5173
kill -9 <PID>
# Or just let Vite use 5174
```

### MongoDB Connection Error?
- ✅ Check internet connectivity
- ✅ Verify MongoDB Atlas IP whitelist includes your computer
- ✅ Confirm connection string in `backend/server.js`

### Gemini API Error?
- ✅ Image must be JPG, PNG, or WEBP format
- ✅ File size should be reasonable (<10MB)
- ✅ Check API key is valid

### Frontend Not Showing Data?
- ✅ Verify backend server is running on 5001
- ✅ Check browser console for errors (F12)
- ✅ Check network tab to see API calls
- ✅ Verify CORS is enabled (should see response headers)

---

## 📊 Data Structure

### Sample Report Document
```json
{
  "_id": "65f7a2c1d8e9c4b3a1f2e3d4",
  "location": "Main Street - Junction 5",
  "severity": "High",
  "reason": "Traffic Accident",
  "delayMinutes": 15,
  "reportedAt": "2025-07-15T08:42:31.000Z",
  "clearedAt": null,
  "createdAt": "2025-07-15T08:45:20.123Z"
}
```

---

## 🎯 Next Steps (Features to Build)

1. **DELETE Report API** - Remove reports from database
2. **UPDATE Report API** - Modify existing reports
3. **Export Reports** - PDF & CSV download
4. **Authentication** - User login & roles
5. **Real-time Updates** - WebSocket for live data
6. **Geofencing** - Alert when incidents occur in zones

---

## 📚 Technology Stack

- **Backend:** Node.js + Express.js
- **Database:** MongoDB Atlas
- **Frontend:** React 18 + Vite
- **Styling:** Tailwind CSS + Custom CSS
- **HTTP:** Axios
- **AI:** Google Gemini 2.0 Flash
- **Fonts:** Google Fonts (Poppins, Inter)

---

## 📞 Important URLs

| Service | URL |
|---------|-----|
| Frontend Dev Server | http://localhost:5173 |
| Backend API Server | http://localhost:5001 |
| MongoDB Atlas Console | https://cloud.mongodb.com |
| Gemini API Docs | https://ai.google.dev/ |

---

## ✅ Success Indicators

When everything is working:
- ✅ Both servers running without errors
- ✅ Home page displays with correct styling
- ✅ Reports page form accepts input
- ✅ Submit button creates database entry
- ✅ Table refreshes with new report
- ✅ All pages have consistent burgundy/charcoal theme
- ✅ Navigation links work without 404s
- ✅ Analytics page accepts image uploads
- ✅ No console errors in browser DevTools

---

## 🎓 Learning Resources

- [Express.js Guide](https://expressjs.com)
- [React Documentation](https://react.dev)
- [MongoDB Atlas](https://docs.atlas.mongodb.com)
- [Tailwind CSS](https://tailwindcss.com)
- [Vite Documentation](https://vitejs.dev)
- [Gemini API](https://ai.google.dev)

---

**Quick Start Status:** ✅ Ready to Launch!  
**Last Updated:** April 8, 2026  
**Questions?** Check SYSTEM_STATUS.md or VERIFICATION_CHECKLIST.md
