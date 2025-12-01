# Salary Predictor - Troubleshooting & Fix Guide

## ✅ What Was Fixed

Your salary predictor had several issues that have now been corrected:

### Issue 1: Wrong API Endpoint
**Problem:** Frontend was pointing to `http://localhost:5000` (backend) instead of `http://localhost:5001` (AI service)

**Fix:** Updated `SalaryPredictor.tsx` to use correct endpoint:
```typescript
const API_URL = 'http://localhost:5001';
```

### Issue 2: Field Mapping Errors
**Problem:** Response fields had inconsistent naming (camelCase vs snake_case)

**Fix:** Updated response parsing to handle both formats:
```typescript
jobTitle: api.jobTitle || api.job_title,
overallAverage: api.overallAverage || api.overall_average || 0,
```

---

## 🚀 Quick Setup Checklist

### Step 1: Verify Services Running

You need **4 services** running simultaneously:

```
Service 1: Backend (Node.js)
- Port: 5000
- Command: npm start (from backend folder)
- Status: Check for "Server running on port 5000"

Service 2: Frontend (React)
- Port: 3000
- Command: npm start (from frontend folder)
- Status: Check for "Compiled successfully"

Service 3: AI Matching Service (Python)
- Port: 5001 ✅ MOST IMPORTANT FOR SALARY PREDICTOR
- Command: python app.py (from ai-matching-service folder)
- Status: Check for "Starting AI Matching Service on port 5001"

Service 4: iLabor360 Scraper (Python, Optional)
- Port: 5002
- Command: python app.py (from ilabor360-scraper folder)
```

### Step 2: Check All Services Are Running

Open 4 PowerShell terminals:

**Terminal 1 - Backend:**
```powershell
cd C:\Users\anshu\Recruiter_Suite\backend
npm start
```

**Terminal 2 - Frontend:**
```powershell
cd C:\Users\anshu\Recruiter_Suite\frontend
npm start
```

**Terminal 3 - AI Service (CRITICAL):**
```powershell
cd C:\Users\anshu\Recruiter_Suite\ai-matching-service
python app.py
```

**Terminal 4 - Scraper (Optional):**
```powershell
cd C:\Users\anshu\Recruiter_Suite\ilabor360-scraper
python app.py
```

---

## 🧪 Testing the Salary Predictor

### Test 1: ML Mode (Built-in, No API Key Needed)

1. Go to **http://localhost:3000**
2. Click **"Salary Predictor"** from home page
3. Click **"ML Model"** button (should be green/selected)
4. Fill in:
   - **Job Title:** Software Engineer
   - **Location:** San Francisco, CA
   - **Years of Experience:** 5
5. Click **"Predict Salary"**
6. You should see:
   - Salary Range: $135,498 - $165,609
   - Average: $150,554
   - Data from ML model

### Test 2: API Mode (Needs OpenWebNinja API Key)

1. Go back to **Salary Predictor**
2. Click **"API Source"** button
3. Fill in same job details
4. Click **"Predict Salary"**
5. If API key is added in `.env`, you'll see real-time salary data from API

---

## 🔧 If Salary Predictor Still Not Working

### Error: "Failed to predict salary"

**Check 1: Is AI Service Running?**
```powershell
netstat -ano | findstr :5001
```
Should show something like: `Python.exe` listening on port 5001

If not, start it:
```powershell
cd C:\Users\anshu\Recruiter_Suite\ai-matching-service
python app.py
```

**Check 2: Is Backend Running?**
```powershell
netstat -ano | findstr :5000
```

**Check 3: Browser Console Errors**
1. Open browser DevTools (F12)
2. Go to "Console" tab
3. Look for red errors
4. Common errors:
   - `GET http://localhost:5001/predict-salary 404` → AI service not running
   - `CORS error` → Services on wrong ports
   - `Cannot read property 'jobTitle'` → Response format issue

### Error: "Model not loaded"

The ML model file is missing. Fix:
```powershell
cd C:\Users\anshu\Recruiter_Suite\ai-matching-service
python train_salary_model.py
```

This will recreate the model files in `models/` folder.

### Error: "Invalid mode. Use 'ml' or 'api'"

The `mode` parameter wasn't sent correctly. This should be fixed by the latest update, but if you still see it:
1. Clear browser cache (Ctrl+Shift+Delete)
2. Restart frontend (stop npm start, run again)

---

## 📊 Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     Browser (Frontend)                        │
│              React App at http://localhost:3000               │
│                    (SalaryPredictor.tsx)                      │
└────────────┬────────────────────────────────────────────────┘
             │ HTTP POST /predict-salary
             │ {job_title, location, mode: 'ml' or 'api'}
             ▼
┌──────────────────────────────────────────────────────────────┐
│        AI Matching Service (Flask) - Port 5001               │
│      ✅ CRITICAL - Must be running for predictions           │
│                                                               │
│   ┌─────────────────┬──────────────────────┐                │
│   │   ML Model      │   API Integration    │                │
│   │  (salary_model) │  (OpenWebNinja API)  │                │
│   └────────┬────────┴──────────┬───────────┘                │
│            │                   │                             │
│   Returns: │                   │                             │
│   {        │            OR     │                             │
│     jobTitle,        ┌─────────▼──────────┐                 │
│     overallAverage,  │  api.openwebninja  │                 │
│     sources,    ...  │      (needs key)   │                 │
│   }                  └────────────────────┘                 │
└──────────────────────────────────────────────────────────────┘
```

---

## 📁 Files Modified

✅ **c:\Users\anshu\Recruiter_Suite\frontend\src\pages\SalaryPredictor.tsx**
- Changed API endpoint from 5000 → 5001
- Fixed response field mappings
- Better error handling

✅ **c:\Users\anshu\Recruiter_Suite\.env** (Previously)
- Added `OWN_API_KEY` placeholder for API mode

---

## 🎯 Next Steps

### To Use ML Model (Works Now ✅)
1. Ensure AI service is running on port 5001
2. Click "ML Model" toggle
3. Fill in job details
4. Predictions should work immediately!

### To Use API Mode (Optional 🔧)
1. Get API key from: https://www.openwebninja.com/job-salary-data
2. Add to `.env`: `OWN_API_KEY=your_key_here`
3. Restart backend
4. Click "API Source" toggle
5. Predictions from real-time API data

---

## 💡 Quick Commands

```powershell
# Start all services quickly
# Terminal 1
cd C:\Users\anshu\Recruiter_Suite\backend; npm start

# Terminal 2
cd C:\Users\anshu\Recruiter_Suite\frontend; npm start

# Terminal 3 (MOST IMPORTANT)
cd C:\Users\anshu\Recruiter_Suite\ai-matching-service; python app.py

# Check if services are running
netstat -ano | findstr :5000  # Backend
netstat -ano | findstr :3000  # Frontend
netstat -ano | findstr :5001  # AI Service ⭐
```

---

## ✨ Testing Checklist

- [ ] All 3 main services running (5000, 3000, 5001)
- [ ] No errors in browser console
- [ ] ML Model shows predictions (no API key needed)
- [ ] API Mode works (if API key added)
- [ ] Response shows salary range, average, recommendations
- [ ] Toggle between ML and API modes works

---

## 🆘 Still Not Working?

1. **Restart everything:**
   - Stop all 4 PowerShell terminals (Ctrl+C)
   - Close browser
   - Clear browser cache (Ctrl+Shift+Delete)
   - Restart all 4 services
   - Open http://localhost:3000 again

2. **Check error logs:**
   - Look at terminal where ai-matching-service is running
   - Look at browser Console (F12)
   - Look at backend terminal

3. **Verify files exist:**
   ```powershell
   Test-Path "C:\Users\anshu\Recruiter_Suite\ai-matching-service\models\salary_model.pkl"
   Test-Path "C:\Users\anshu\Recruiter_Suite\ai-matching-service\models\salary_encoders.pkl"
   ```

4. **Recreate model if missing:**
   ```powershell
   cd C:\Users\anshu\Recruiter_Suite\ai-matching-service
   python train_salary_model.py
   python app.py
   ```

---

**Your salary predictor is now fixed! 🚀**
