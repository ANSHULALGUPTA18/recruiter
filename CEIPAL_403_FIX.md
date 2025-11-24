# 🔧 Fix Ceipal 403 Error - Resume Sync

## Problem
```
Error: Resume sync failed: Request failed with status code 403
```

**Status 403 = Forbidden** - Your API credentials or resume endpoint URL is invalid.

---

## ✅ Solution Steps

### Step 1: Verify Your Ceipal Credentials
Check your `.env` file has:
```env
CEIPAL_API_KEY=your_actual_api_key
CEIPAL_USERNAME=your_email@company.com
CEIPAL_PASSWORD=your_password
```

**⚠️ Common mistakes:**
- Using MOCK_API_KEY instead of real key
- Username should be EMAIL, not user ID
- Password should match Ceipal portal login

---

### Step 2: Verify Resume API Endpoint URL
In your Ceipal settings UI:

1. Go to **Settings** → **Ceipal Integration**
2. Check **Resume API URL** field is set to correct endpoint:
   - Should look like: `https://api.ceipal.com/v1/getApplicants/` 
   - Or your custom company endpoint from Ceipal

**❌ If empty or wrong URL:**
- Log into your Ceipal account
- Find the correct resume API endpoint
- Add it to the Resume API URL field
- Test connection first

---

### Step 3: Test Connection First
Before syncing:

1. Click **"Test Connection"** button in Ceipal settings
2. Should see: `✅ Connection successful`
3. If error:
   - Check credentials are exactly correct
   - Ask your Ceipal admin for correct endpoint URL

---

### Step 4: Common Issues

| Issue | Solution |
|-------|----------|
| 403 + Invalid credentials | Verify email/password in portal |
| 403 + Wrong endpoint | Get correct URL from Ceipal admin |
| 401 Unauthorized | Token expired - disable/re-enable Ceipal |
| Connection timeout | Check if Ceipal API is down (check status page) |

---

## 📝 Debug Information
When sync fails, check backend logs:

```
❌ FAILED TO GENERATE TOKEN
   Endpoint: https://api.ceipal.com/v1/createAuthtoken/
   Status: 403
   Error Message: [error details]
```

**OR**

```
❌ ERROR FETCHING PAGE 1
   Status: 403
   URL: [your resume api url]
```

Share these logs with Ceipal support to diagnose.

---

## 🆘 Still Getting 403?

### Option 1: Use Mock Mode (Testing)
- Enable Mock Mode in Ceipal settings
- Resumes will be simulated (no real fetch)
- Useful for testing resume saving logic

### Option 2: Contact Ceipal Support
Get:
- Correct Resume API URL endpoint
- Confirm API key is active
- Verify account permissions

### Option 3: Use Outlook Instead
Meanwhile, use **Outlook Resume Sync** which:
- Doesn't require Ceipal
- Fetches from your email directly
- AI-powered parsing included

---

## ✅ After Fixing

1. **Update credentials** in Ceipal settings
2. **Test connection** - should show ✅
3. **Sync resumes** - should pull from Ceipal
4. Check backend logs for success:
   ```
   📍 Fetching resumes from: [url]
   ✅ Page 1: Found X resumes
   ```

---

**Need help?** Check your backend logs or contact your Ceipal account manager.
