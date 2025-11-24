# Ceipal Resume Sync 403 Error - Complete Guide

## ❌ Error: `Resume sync failed: Request failed with status code 403`

**Status 403 = Forbidden** - Your API request was rejected. This happens when:
1. **Ceipal is NOT configured** (most common)
2. **Credentials are invalid/expired**
3. **API endpoint URL is wrong**

---

## ✅ Quick Fix (3 Steps)

### Step 1: Configure Ceipal Credentials

**Option A: Using Setup Script** (Recommended)
```bash
cd backend
node setup-ceipal.js
```

Prompts for:
- 📧 Email (Ceipal login)
- 🔐 Password (Ceipal login)
- 🔑 API Key (from Ceipal account)
- 📍 Resume API URL
- 🧪 Mock Mode (y/n)

**Option B: Using API Directly**
```bash
curl -X POST http://localhost:5000/api/ceipal/config \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "default-user",
    "username": "your-email@company.com",
    "password": "your-password",
    "apiKey": "your-api-key-from-ceipal",
    "resumeApiUrl": "https://api.ceipal.com/v1/getApplicants/",
    "mockMode": false
  }'
```

**Option C: Using Frontend UI**
1. Open http://localhost:3000
2. Go to **Settings** → **Ceipal Integration**
3. Enter credentials:
   - Email: your Ceipal login email
   - Password: your Ceipal login password
   - API Key: from Ceipal account
   - Resume API URL: endpoint from Ceipal
4. Click **Save**

---

### Step 2: Test Connection

```bash
curl -X POST http://localhost:5000/api/ceipal/test-connection \
  -H "Content-Type: application/json" \
  -d '{ "userId": "default-user" }'
```

**Expected response:**
```json
{
  "success": true,
  "message": "Connection successful",
  "statusCode": 200
}
```

**If you get error:**
- Check your credentials are exactly correct
- Verify Resume API URL matches Ceipal's endpoint
- Ask your Ceipal admin for correct details

---

### Step 3: Sync Resumes

```bash
curl -X POST http://localhost:5000/api/ceipal/sync-resumes \
  -H "Content-Type: application/json" \
  -d '{ "userId": "default-user" }'
```

**Success response:**
```json
{
  "success": true,
  "message": "Resume sync completed",
  "data": {
    "added": 25,
    "updated": 5,
    "skipped": 0,
    "total": 30
  }
}
```

---

## 🔧 Troubleshooting

### Issue 1: "Ceipal not configured"
**Cause:** You haven't set up credentials yet
**Fix:** Run Step 1 above

### Issue 2: "API Key is required"
**Cause:** API Key field is empty or set to `MOCK_API_KEY`
**Fix:** Get real API key from your Ceipal account admin

### Issue 3: "Email and Password are required"
**Cause:** Username/password fields are missing
**Fix:** Use your Ceipal portal login credentials

### Issue 4: "Resume API URL is required"
**Cause:** No endpoint URL configured
**Fix:** Get the Resume API endpoint from Ceipal support
- Typically: `https://api.ceipal.com/v1/getApplicants/`
- Or your custom company endpoint

### Issue 5: 403 After Configuration
**Cause:** Credentials are incorrect or endpoint URL is wrong
**Fix:** 
1. Double-check email matches exactly
2. Double-check password is correct
3. Verify API key is active and not expired
4. Ask Ceipal support for correct Resume API URL

### Issue 6: 401 Unauthorized
**Cause:** Authentication token expired
**Fix:** 
1. Go to Ceipal settings
2. Disable and re-enable integration (clears old token)
3. Test connection again

---

## 📋 What You Need from Ceipal

Before configuring, get these from your Ceipal account:

| Field | Example | Where to Find |
|-------|---------|---------------|
| Email | john@company.com | Your Ceipal login |
| Password | SecurePass123 | Your Ceipal login |
| API Key | abc123def456xyz | Ceipal → Settings → API Keys |
| Resume Endpoint | https://api.ceipal.com/v1/getApplicants/ | Ceipal → API Documentation |

---

## 🧪 Test Mode (No Real API Needed)

Want to test without Ceipal credentials?

```bash
curl -X POST http://localhost:5000/api/ceipal/config \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "default-user",
    "username": "demo@example.com",
    "password": "demo",
    "apiKey": "MOCK_API_KEY",
    "mockMode": true
  }'
```

Then sync resumes (will use mock data):
```bash
curl -X POST http://localhost:5000/api/ceipal/sync-resumes \
  -H "Content-Type: application/json" \
  -d '{ "userId": "default-user" }'
```

---

## 🆘 Still Getting 403?

### Debug: Check Backend Logs

Look for messages like:
```
🔄 Starting Ceipal resume sync for user: default-user
🔐 Generating access token for resume sync...
📍 Fetching resumes from: [URL]
🔐 Authorization header: Bearer [token]...
```

### If you see:
```
❌ ERROR FETCHING PAGE 1
   Status: 403
   Error: [details]
   URL: [the endpoint]
```

**Solutions:**
1. **Wrong URL** - Get correct endpoint from Ceipal
2. **Invalid credentials** - Verify email/password/API key
3. **API key expired** - Generate new key in Ceipal
4. **Insufficient permissions** - Ask admin for Resume API access

### Contact Support

Get from Ceipal:
- Correct Resume API endpoint URL
- Confirm API key is valid and active
- Verify your account has "Resume API" permission
- Check if there's API access rate limiting

---

## 💡 Alternative: Use Outlook Resume Fetch

If Ceipal isn't working, you can fetch resumes from Outlook:
1. Go to Resume Dashboard
2. Click **"Fetch from Outlook"**
3. No Ceipal config needed
4. Uses AI-powered parsing

---

**Need help?** Run `node setup-ceipal.js` to configure, or check backend logs for specific errors.
