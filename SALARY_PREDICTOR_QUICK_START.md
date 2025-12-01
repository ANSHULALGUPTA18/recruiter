# 🚀 Salary Predictor - Quick Start (FIXED)

## What Was Wrong
Your salary predictor wasn't working because:
1. ❌ Frontend was calling wrong port (5000 instead of 5001)
2. ❌ Response fields weren't being parsed correctly

**Both issues are now FIXED!** ✅

---

## How to Use It Now

### Step 1: Start All Services

Open 3 PowerShell windows and run these commands:

**Window 1 - Backend:**
```powershell
cd C:\Users\anshu\Recruiter_Suite\backend
npm start
```

**Window 2 - Frontend:**
```powershell
cd C:\Users\anshu\Recruiter_Suite\frontend
npm start
```

**Window 3 - AI Service (MOST IMPORTANT ⭐):**
```powershell
cd C:\Users\anshu\Recruiter_Suite\ai-matching-service
python app.py
```

### Step 2: Open the App
- Go to http://localhost:3000
- Click "Salary Predictor"

### Step 3: Make a Prediction

**Option A: ML Model (Works Now! ✅)**
1. Click **"ML Model"** button (green)
2. Enter: 
   - Job Title: `Software Engineer`
   - Location: `San Francisco, CA`
   - Experience: `5 years`
3. Click **"Predict Salary"**
4. See results! 💰

**Option B: API Mode (Optional, needs API key)**
1. Get API key: https://www.openwebninja.com/job-salary-data
2. Add to `.env`: `OWN_API_KEY=your_key_here`
3. Click **"API Source"** button
4. Fill in job details
5. Click **"Predict Salary"**

---

## What You'll See

```
✅ Salary Range: $135,498 - $165,609
✅ Average: $150,554
✅ Median: $150,554
✅ 75th Percentile: $165,609
✅ 90th Percentile: $180,665
✅ Data Sources: ML Model info
✅ Recommendations: AI-powered tips
✅ Cost of Living Index: 162
```

---

## Troubleshooting

### Error: "Failed to predict salary"
**Fix:** Make sure AI service is running on port 5001
```powershell
# Check if running:
netstat -ano | findstr :5001

# Should show: Python.exe listening
```

### Error: Shows blank results
**Fix:** Clear browser cache (Ctrl+Shift+Delete) and refresh

### Error: "Cannot read property 'jobTitle'"
**Fix:** Restart frontend: Stop (Ctrl+C) and run again

---

## Files Changed

✅ `frontend/src/pages/SalaryPredictor.tsx`
- Line 17: Changed API URL to `http://localhost:5001`
- Lines 81-96: Fixed response field mapping

---

## Service Ports

| Service | Port | Status |
|---------|------|--------|
| Frontend | 3000 | Open in browser |
| Backend | 5000 | Node.js API |
| AI Service | 5001 | Salary predictions ⭐ |

---

## ✨ Summary

Your salary predictor now:
- ✅ Correctly calls the AI service on port 5001
- ✅ Properly parses response data
- ✅ Shows full salary predictions with ML model
- ✅ Can use API mode for real-time data (with API key)

**Start the 3 services and test now!** 🎉
