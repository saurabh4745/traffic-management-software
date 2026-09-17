# 🔍 Fetch Failure - Diagnostic Guide

## Quick Diagnosis (5 minutes)

Follow these steps to find out why fetch is failing:

---

## Step 1: Check Backend is Running

```bash
# In terminal, run:
curl http://localhost:5001/api/reports/all

# You should see JSON like:
[
  {"_id":"...", "location":"Main Street", ...},
  {"_id":"...", "location":"Highway 7", ...}
]
```

**If you get error:**
- Backend not running
- Wrong port
- MongoDB not connected

**Solution:** Start backend
```bash
cd /Users/saurabh/Desktop/MAJOR_PROJECT\ copy/trial1/backend
npm start
```

---

## Step 2: Check Frontend Console (F12)

Open DevTools → Console tab

**Expected when page loads:**
```
📥 Fetching reports from backend...
✅ Reports fetched successfully: Array(5)
```

**If you see error:**
```
❌ Error fetching reports: [error message]
Full error: Error: ...
```

**Copy the error message** - it tells you the problem!

---

## Step 3: Check Network Request (F12 → Network)

1. Open DevTools
2. Go to Network tab
3. Reload page
4. Look for request called `all`

**Check these:**
- **Status:** Should be `200` (green)
- **URL:** Should be `http://localhost:5001/api/reports/all`
- **Response:** Should show JSON array

**If status is not 200:**
- `404`: Route not found - wrong URL
- `500`: Server error - check backend console
- `0` or blank: Network error - backend not running or wrong port

---

## Step 4: Common Error Messages & Fixes

### ❌ "Network Error" or "Cannot reach server"
**Cause:** Backend not running or wrong port
**Fix:**
```bash
# Check if backend is running
curl http://localhost:5001/api/reports/all

# If fails, start backend:
npm start
```

### ❌ "404 Not Found"
**Cause:** Route doesn't exist
**Fix:** Check backend has the route:
```bash
grep -n "router.get.*all" /Users/saurabh/Desktop/MAJOR_PROJECT\ copy/trial1/backend/routes/reportRoutes.js
# Should show a match
```

### ❌ "CORS error"
**Cause:** Backend CORS not configured for frontend URL
**Fix:** Check `backend/server.js` has:
```javascript
app.use(cors({
  origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
  // ...
}));
```

### ❌ "Request timeout"
**Cause:** MongoDB slow or not connected
**Fix:** Check MongoDB connection in backend console:
```
MongoDB Connected ✅
```
Should appear on startup

### ❌ Empty array (no reports show)
**Cause:** No reports in database yet
**Fix:** Add a report through the form first

---

## Step 5: Test API with CURL

```bash
# Test GET reports
curl http://localhost:5001/api/reports/all
# Should return JSON array

# Test POST add report
curl -X POST http://localhost:5001/api/reports/add \
  -H "Content-Type: application/json" \
  -d '{
    "location": "Test Location",
    "severity": "Low",
    "reportedAt": "2024-04-10T10:00:00"
  }'
# Should return 201 and created report
```

---

## Step 6: Check MongoDB Directly

```bash
# If using MongoDB Compass:
1. Open MongoDB Compass
2. Connect to your cluster
3. Select database: trafficDB
4. Select collection: trafficreports
5. You should see documents

# Or via MongoDB Atlas web UI:
1. Go to https://www.mongodb.com/cloud/atlas
2. Click your cluster → Collections
3. Database → trafficreports
4. Should see your reports
```

---

## Step 7: Check Logs

### Browser Console (F12)
Should show:
```
📥 Fetching reports from backend...
✅ Reports fetched successfully: Array(5)
```

### Backend Console
Should show:
```
[timestamp] GET /api/reports/all
```

### If Errors Show

**Check:**
1. Backend console for server errors
2. Browser console for fetch errors
3. Network tab for response errors

---

## Full Diagnostic Checklist

- [ ] Backend running on port 5001
- [ ] MongoDB connected (check backend console)
- [ ] CORS configured in backend
- [ ] Frontend making request to correct URL
- [ ] API returns 200 status
- [ ] Response contains JSON array
- [ ] Browser console shows "✅ Reports fetched"
- [ ] MongoDB has reports in trafficreports collection
- [ ] Reports displayed in table

**If all ✅, fetch is working!**

---

## Most Common Issues

### 1. Backend Not Running (60% of cases)
```bash
npm start
# In backend directory
```

### 2. Wrong Port
Frontend expects: `http://localhost:5001`
Check backend is running on `:5001`
```bash
# In backend logs, should show:
Server running on port 5001
```

### 3. MongoDB Not Connected (20% of cases)
Backend console should show: `MongoDB Connected ✅`
If not, check:
- Connection string in `server.js`
- Network access in MongoDB Atlas
- Credentials correct

### 4. CORS Not Configured (10% of cases)
Backend must have CORS for port 5173 (where frontend runs)

### 5. Reports Not in Database (10% of cases)
Add a report first through the form
Then refresh page

---

## Quick Fix (80% of time)

```bash
# 1. Kill existing backend
# Press Ctrl+C in backend terminal

# 2. Start fresh
npm start

# 3. Reload frontend page (Cmd+R or F5)

# 4. Should work!
```

---

## Need Help?

1. **Run all curl commands above** - shows what's working
2. **Check browser console (F12)** - shows exact error
3. **Check backend console** - shows server-side errors
4. **Check MongoDB directly** - shows if data is saved

The error message will tell you exactly what's wrong!
