# Salary Prediction API Setup Guide

## Overview
Your Salary Predictor app has a **toggle button** to switch between two modes:
1. **ML Model** - Uses a pre-trained machine learning model for predictions
2. **API Source** - Fetches real salary data from OpenWebNinja API

---

## How to Setup the API Toggle

### Step 1: Get Your API Key
1. Visit: **https://www.openwebninja.com/job-salary-data**
2. Sign up for a free account
3. Get your API key from the dashboard
4. Copy the API key (you'll need it in Step 2)

### Step 2: Add API Key to Environment
1. Open the file: `.env` (in the root directory of your project)
2. Find this line:
   ```
   OWN_API_KEY=your_openwebninja_api_key_here
   ```
3. Replace `your_openwebninja_api_key_here` with your actual API key:
   ```
   OWN_API_KEY=abc123xyz789...
   ```
4. **Save the file**

### Step 3: Restart Your Backend
1. Stop the backend server (Ctrl+C)
2. Run it again:
   ```
   npm start
   # or
   node server.js
   ```

### Step 4: Test the API Toggle
1. Go to the **Salary Predictor** page in your app
2. Click on the **"API Source"** button (top of the form)
3. Fill in:
   - **Job Title**: e.g., "Software Engineer"
   - **Location**: e.g., "San Francisco, CA" or "India"
   - **Years of Experience**: Use the slider
4. Click **"Predict Salary"**
5. You should now see salary data from the API! 🎉

---

## Understanding the Two Modes

### ML Model Mode
- Uses a trained machine learning model
- Works offline (no API needed)
- Faster predictions
- Based on historical data patterns

### API Source Mode
- Fetches real, current salary data
- Requires `OWN_API_KEY` in `.env`
- More accurate and up-to-date
- Uses OpenWebNinja salary database

---

## File Locations

| File | Purpose |
|------|---------|
| `.env` | Where you paste your API key |
| `backend/server.js` or `ai-matching-service/app.py` | Backend that handles API calls |
| `frontend/src/pages/SalaryPredictor.tsx` | Frontend toggle button UI |

---

## Troubleshooting

### Error: "Invalid mode. Use 'ml' or 'api'"
- Make sure the backend is running
- Check that you're using the latest code

### Error: API returns empty or "error"
- ✅ Verify your API key is correct in `.env`
- ✅ Make sure the backend has been restarted after adding the API key
- ✅ Check that your location format is correct (e.g., "New York, NY" or "India")

### "Failed to predict salary"
- Check browser console for detailed error message
- Verify the AI matching service is running on port 5001
- Check that `.env` has the correct API key

---

## Summary

| Step | Action |
|------|--------|
| 1 | Get API key from openwebninja.com |
| 2 | Add to `.env` as `OWN_API_KEY=your_key_here` |
| 3 | Restart backend server |
| 4 | Click "API Source" toggle in Salary Predictor |
| 5 | Predict salaries! 🚀 |

---

## Need Help?
- **OpenWebNinja Docs**: https://www.openwebninja.com/documentation
- Check your API key in the OpenWebNinja dashboard
- Review the backend logs for detailed error messages
