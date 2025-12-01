# API Toggle Button - Quick Reference

## 🎯 What's Ready
Your Salary Predictor has a toggle button that's already built and functional. You just need to add your API key!

## 📍 Where to Put Your API Key

### File Location
```
📁 Recruiter_Suite/
   └── .env  ← EDIT THIS FILE
```

### What to Add
```env
OWN_API_KEY=paste_your_api_key_here
```

---

## 🔑 How to Get the API Key

### Option 1: OpenWebNinja (FREE) ⭐ RECOMMENDED
1. Go to: https://www.openwebninja.com/job-salary-data
2. Click "Sign Up"
3. Create free account
4. Copy your API key from dashboard
5. Paste in `.env` file

### Option 2: Alternative APIs
- PayScale API
- Salary.com API
- BLS.gov API

---

## 🚀 Quick Setup (3 Steps)

```
Step 1: Get API Key
└─ Visit openwebninja.com → Sign up → Copy key

Step 2: Add to .env
└─ Open .env file → Find OWN_API_KEY → Paste your key

Step 3: Restart Backend
└─ Stop server (Ctrl+C) → npm start → Done!
```

---

## ✅ Test It

### In Your App:
1. Go to **Salary Predictor** page
2. Click **"API Source"** button (it will turn green)
3. Enter a job title (e.g., "Python Developer")
4. Enter location (e.g., "India" or "New York, NY")
5. Click **"Predict Salary"**
6. See live salary data! 💰

---

## 📊 What You'll Get from API

- **Salary Range** (Min - Max)
- **Average Salary**
- **Median Salary**
- **Percentiles** (75th, 90th)
- **Multiple Sources** (Indeed, Glassdoor, etc.)
- **Cost of Living Index**

---

## 🔄 Mode Comparison

| Feature | ML Model | API Source |
|---------|----------|-----------|
| Needs API Key | ❌ No | ✅ Yes |
| Real-time Data | ❌ No | ✅ Yes |
| Offline | ✅ Yes | ❌ No |
| Speed | ⚡ Fast | ⚡ Fast |
| Accuracy | 📊 Good | 📊 Excellent |
| Cost | 🆓 Free | 🆓 Free (tier) |

---

## 🐛 Common Issues & Fixes

| Issue | Solution |
|-------|----------|
| Toggle doesn't work | Restart backend server |
| API returns error | Check API key in `.env` |
| No salary data shown | Verify location format (e.g., "India") |
| 401 Unauthorized | API key is invalid/expired |

---

## 📁 Files Modified
- ✏️ `.env` - Added `OWN_API_KEY` placeholder
- 📄 `SALARY_PREDICTION_API_SETUP.md` - Full setup guide
- 📄 `SALARY_PREDICTION_API_QUICK_REF.md` - This file

The toggle button code is already in:
- `frontend/src/pages/SalaryPredictor.tsx` (lines 215-234)
- `ai-matching-service/app.py` (lines 230-277)

---

## ✨ You're All Set!

Your app is ready. Just add your API key and you're good to go! 🚀
