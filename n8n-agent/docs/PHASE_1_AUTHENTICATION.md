# Phase 1: Garmin Authentication - Complete Guide

## Overview

This guide explains how your existing Garmin authentication works and how we'll reuse it for the n8n workflow. **You won't need to create new authentication** - we're simply reusing the tokens that your garmin-fetch-data Docker container has already created.

---

## How Garmin Authentication Works

### 1. The Python Library Approach (Your Current Setup)

Your existing `garmin-fetch-data` container uses two Python libraries:
- **garth**: Handles Garmin SSO authentication
- **python-garminconnect**: Wrapper around Garmin Connect API

When you first ran the container, it performed these steps:

```
1. You entered email + password (+ 2FA code)
2. garth library authenticated with Garmin SSO
3. Received OAuth1 tokens (for signature-based requests)
4. Received OAuth2 access token (for bearer token auth)
5. Tokens saved to ./garminconnect-tokens folder
6. Container reuses these tokens for all future API calls
```

### 2. Token Files Location

Your tokens are stored in: `./garminconnect-tokens/`

This folder contains:
```
garminconnect-tokens/
├── oauth1_token.json    # OAuth1 tokens for legacy endpoints
└── oauth2_token.json    # OAuth2 access token (primary)
```

**Important**: These tokens are valid for approximately **1 year**. After expiration, you'll need to re-run the container to re-authenticate.

### 3. Token Structure

**oauth2_token.json** (main authentication):
```json
{
  "access_token": "your_long_bearer_token_here",
  "token_type": "Bearer",
  "expires_at": 1735689600,
  "scope": "GOLF_API WELLNESS_API CONNECTAPI",
  "refresh_token": null
}
```

**oauth1_token.json** (legacy support):
```json
{
  "oauth_token": "...",
  "oauth_token_secret": "...",
  "domain": "garmin.com"
}
```

---

## Our Reuse Strategy

### Why This Approach Works

1. **No duplicate authentication**: We read the existing token files
2. **No MFA hassle**: You already authenticated once
3. **Automatic token refresh**: The Docker container keeps tokens fresh
4. **Simple implementation**: Just read JSON files and add Bearer token to headers

### What We Built

#### 1. `garmin-auth.js` - Authentication Module

This JavaScript module:
- Reads your existing token files
- Extracts the OAuth2 access token
- Provides authentication headers for API requests
- Checks if tokens are expired

**Key Functions**:

```javascript
const auth = new GarminAuth();
auth.loadTokens();                    // Loads tokens from folder
const headers = auth.getAuthHeaders(); // Returns auth headers
```

#### 2. `test-garmin-connection.js` - Test Script

This script:
- Verifies tokens are valid
- Makes a test API call to Garmin Connect
- Fetches your user profile
- Retrieves recent activities
- Confirms everything works before building workflow

---

## Step-by-Step Setup Instructions

### Prerequisites

✅ You should have already:
1. Cloned the garmin-grafana repository
2. Run `docker compose run --rm garmin-fetch-data` at least once
3. Successfully authenticated with Garmin Connect
4. See the `./garminconnect-tokens/` folder with token files inside

### Step 1: Verify Token Files Exist

```bash
# From the garmin-grafana directory
ls -la ./garminconnect-tokens/
```

**Expected output**:
```
oauth1_token.json
oauth2_token.json
```

If you **don't see these files**:
```bash
# Run the container to authenticate
docker compose run --rm garmin-fetch-data

# Enter your Garmin Connect credentials when prompted
# Enter 2FA code if you have it enabled
```

### Step 2: Install Node.js (if not installed)

The authentication module uses Node.js. Check if you have it:

```bash
node --version
```

If not installed:
- **Mac**: `brew install node`
- **Windows**: Download from [nodejs.org](https://nodejs.org/)
- **Linux**: `sudo apt install nodejs npm` (Ubuntu/Debian)

### Step 3: Test the Authentication

```bash
# Navigate to the scripts directory
cd n8n-agent/scripts/

# Run the test script
node test-garmin-connection.js
```

**Expected output** (success):
```
============================================================
Garmin Connect Authentication Test
============================================================

Step 1: Loading authentication tokens...
✓ Tokens loaded successfully

Step 2: Token Information:
  - Token Type: Bearer
  - Expires At: 2025-12-31T23:59:59.000Z
  - Scope: GOLF_API WELLNESS_API CONNECTAPI

Step 3: Testing API connection...
  Making request to: /userprofile-service/userprofile
✓ API connection successful!

User Profile Data:
  - Display Name: John Doe
  - User ID: 12345678
  - User Email: john@example.com

Step 4: Testing activities endpoint...
✓ Successfully fetched activities (found 5 in the last 7 days)

Recent Activity:
  - Activity Name: Morning Run
  - Type: running
  - Date: 2025-10-08 07:30:00
  - Duration: 45 minutes
  - Distance: 7.50 km

============================================================
✓ ALL TESTS PASSED!
============================================================

Your authentication is working correctly.
You can now proceed to Phase 2: Building the n8n workflow.
```

---

## Troubleshooting

### Problem: "Token files not found"

**Symptoms**:
```
✗ Failed to load tokens: Token files not found in ./garminconnect-tokens
```

**Solution**:
1. Make sure you've run the garmin-fetch-data container at least once
2. Check that the folder exists: `ls ./garminconnect-tokens/`
3. Re-authenticate:
   ```bash
   docker compose run --rm garmin-fetch-data
   ```

### Problem: "OAuth2 token has expired"

**Symptoms**:
```
✗ OAuth2 token has expired. Please re-authenticate...
```

**Solution**:
Tokens expire after ~1 year. Re-run the container:
```bash
docker compose down
docker compose run --rm garmin-fetch-data
# Enter credentials + 2FA code
docker compose up -d
```

### Problem: "API returned status 401"

**Symptoms**:
```
✗ API test failed: API returned status 401: Unauthorized
```

**Possible causes**:
1. Token expired (see above)
2. Token file corrupted
3. Garmin changed API authentication

**Solution**:
1. Delete old tokens: `rm -rf ./garminconnect-tokens/*`
2. Re-authenticate: `docker compose run --rm garmin-fetch-data`
3. Test again: `node test-garmin-connection.js`

### Problem: "API returned status 429"

**Symptoms**:
```
✗ API test failed: API returned status 429: Too Many Requests
```

**Solution**:
You've hit Garmin's rate limit. Wait 15-30 minutes and try again. This is rare unless you're making many rapid API calls.

### Problem: Permission denied reading token files

**Symptoms**:
```
Error: EACCES: permission denied, open './garminconnect-tokens/oauth2_token.json'
```

**Solution**:
```bash
# Fix permissions
chmod 644 ./garminconnect-tokens/*.json
```

---

## Understanding the Authentication Flow

### For API Requests in n8n

When you make API calls to Garmin Connect from n8n, you'll use this pattern:

```javascript
// 1. Load the auth module
const GarminAuth = require('./garmin-auth.js');
const auth = new GarminAuth();
auth.loadTokens();

// 2. Get authentication headers
const headers = auth.getAuthHeaders();

// 3. Make authenticated request
const response = await fetch('https://connect.garmin.com/some-endpoint', {
  method: 'GET',
  headers: headers
});
```

### Common Garmin Connect API Endpoints

We'll use these endpoints in the n8n workflow:

| Endpoint | Purpose | Returns |
|----------|---------|---------|
| `/userprofile-service/userprofile` | User info | Name, email, user ID |
| `/activitylist-service/activities/search/activities` | Activities | Workouts in date range |
| `/wellness-service/wellness/dailySleepData/{userId}` | Sleep data | Sleep metrics by date |
| `/usersummary-service/usersummary/daily/{userId}` | Daily stats | Steps, stress, body battery |

---

## Security Considerations

### Token Security

⚠️ **Your token files contain sensitive authentication data**

**Best practices**:
1. ✅ Never commit token files to Git (already in .gitignore)
2. ✅ Store tokens in a secure location on your server
3. ✅ Don't share tokens or copy them to public locations
4. ✅ Use environment variables for token directory path
5. ✅ Rotate tokens periodically (they expire in ~1 year anyway)

### n8n Security

When setting up n8n:
1. Keep n8n instance private (don't expose to public internet)
2. Use strong authentication for n8n admin panel
3. Store environment variables securely in n8n
4. Use n8n's credential management for sensitive data

---

## What's Next?

✅ You've completed Phase 1 if:
- [x] Token files exist in `./garminconnect-tokens/`
- [x] Test script runs successfully
- [x] You see your Garmin user profile data
- [x] Recent activities are fetched

**Ready for Phase 2**: Creating the n8n workflow structure

In Phase 2, we'll:
1. Create the complete n8n workflow JSON
2. Set up all the nodes (Schedule, HTTP Requests, Data Transform, etc.)
3. Configure Claude API integration
4. Set up email delivery

---

## Reference: File Locations

```
garmin-grafana/
├── garminconnect-tokens/          # Token storage (created by Docker)
│   ├── oauth1_token.json
│   └── oauth2_token.json
├── n8n-agent/
│   ├── scripts/
│   │   ├── garmin-auth.js         # Authentication module
│   │   └── test-garmin-connection.js  # Test script
│   ├── .env.example               # Environment variables template
│   └── docs/
│       └── PHASE_1_AUTHENTICATION.md  # This file
```

---

## Quick Command Reference

```bash
# Test authentication
cd n8n-agent/scripts
node test-garmin-connection.js

# Re-authenticate with Garmin (if tokens expired)
cd ../..
docker compose run --rm garmin-fetch-data

# Check token files
ls -la ./garminconnect-tokens/

# View token contents (for debugging)
cat ./garminconnect-tokens/oauth2_token.json | jq

# Fix file permissions
chmod 644 ./garminconnect-tokens/*.json
```

---

## Need Help?

If you're stuck:

1. **Check the troubleshooting section** above
2. **Verify Docker container ran successfully**:
   ```bash
   docker compose logs garmin-fetch-data
   ```
3. **Ensure tokens aren't expired**: Look at `expires_at` in oauth2_token.json
4. **Test with the script**: `node test-garmin-connection.js` gives detailed error messages

Once authentication is working, you're ready to move to Phase 2! 🚀
