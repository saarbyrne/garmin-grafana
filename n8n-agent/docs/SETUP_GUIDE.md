# Complete Setup Guide - n8n Garmin Workout Review Agent

This guide walks you through the complete setup process from start to finish.

---

## Overview

We're building this in 8 phases, but **you're starting with Phase 1** - getting authentication working.

**What you'll accomplish in Phase 1**:
- ✅ Understand how your existing Garmin authentication works
- ✅ Extract and reuse OAuth tokens from garmin-fetch-data container
- ✅ Create a standalone authentication module for n8n
- ✅ Test that everything works before building the workflow

**Time estimate**: 30-45 minutes

---

## Prerequisites Check

Before starting, verify you have:

### 1. Garmin-Grafana Running

```bash
cd ~/garmin-grafana  # or your installation directory

# Check if containers are running
docker ps
```

You should see:
- `garmin-fetch-data`
- `influxdb`
- `grafana`

### 2. Authentication Tokens Exist

```bash
ls -la ./garminconnect-tokens/
```

You should see:
- `oauth1_token.json`
- `oauth2_token.json`

**If tokens DON'T exist**:
```bash
# Create the folder
mkdir garminconnect-tokens
chown -R 1000:1000 garminconnect-tokens

# Run authentication
docker compose run --rm garmin-fetch-data

# Enter your Garmin Connect email, password, and 2FA code (if enabled)
# Wait for "login to Garmin Connect successful"
# The container will exit - this is normal
```

### 3. Node.js Installed

```bash
node --version
```

Should show v16+ (e.g., `v18.17.0`)

**If not installed**:
- **Mac**: `brew install node`
- **Windows**: Download from [nodejs.org](https://nodejs.org/)
- **Linux**: `sudo apt install nodejs npm`

### 4. n8n Running

Check if n8n is running:

```bash
# If using Docker:
docker ps | grep n8n

# If cloud-hosted:
# Just verify you can access your n8n instance URL
```

**If n8n NOT installed**:

Quick Docker setup:
```bash
docker run -d \
  --name n8n \
  -p 5678:5678 \
  -v ~/.n8n:/home/node/.n8n \
  n8nio/n8n
```

Then access: `http://localhost:5678`

---

## Phase 1: Authentication Setup

### Step 1: Verify Token Files

```bash
cd ~/garmin-grafana  # or your installation directory

# Check tokens exist
ls -la ./garminconnect-tokens/

# Expected output:
# -rw-r--r-- 1 user user  oauth1_token.json
# -rw-r--r-- 1 user user  oauth2_token.json
```

**If missing**, see "Prerequisites Check" section above.

### Step 2: Examine Token Structure (Optional)

```bash
# View OAuth2 token (this is what we'll use)
cat ./garminconnect-tokens/oauth2_token.json | jq

# Or if jq not installed:
cat ./garminconnect-tokens/oauth2_token.json
```

You'll see something like:
```json
{
  "access_token": "eyJhbG...very_long_token",
  "token_type": "Bearer",
  "expires_at": 1735689600,
  "scope": "GOLF_API WELLNESS_API CONNECTAPI"
}
```

**Key info**:
- `access_token`: This is your authentication key
- `expires_at`: Unix timestamp (~1 year from creation)
- Valid until this date, then you'll need to re-authenticate

### Step 3: Navigate to Project

```bash
cd n8n-agent/scripts/
```

### Step 4: Run Authentication Test

```bash
node test-garmin-connection.js
```

### Expected Results

**✅ SUCCESS** looks like:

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
  - Display Name: Your Name
  - User ID: 12345678
  - User Email: your_email@example.com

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

**If you see this ↑ you're done with Phase 1! 🎉**

---

## Troubleshooting Common Issues

### Issue 1: "Token files not found"

**Error**:
```
✗ Failed to load tokens: Token files not found in ./garminconnect-tokens
```

**Solution**:
```bash
# Go back to garmin-grafana root
cd ~/garmin-grafana

# Check if folder exists
ls -la | grep garminconnect-tokens

# If missing, create it:
mkdir garminconnect-tokens
chown -R 1000:1000 garminconnect-tokens

# Run authentication
docker compose run --rm garmin-fetch-data

# Enter credentials when prompted
# Wait for success message
```

### Issue 2: "OAuth2 token has expired"

**Error**:
```
✗ OAuth2 token has expired. Please re-authenticate...
```

**Why**: Tokens expire after ~1 year

**Solution**:
```bash
cd ~/garmin-grafana

# Stop containers
docker compose down

# Re-authenticate
docker compose run --rm garmin-fetch-data
# Enter email, password, 2FA code

# Restart containers
docker compose up -d

# Test again
cd n8n-agent/scripts/
node test-garmin-connection.js
```

### Issue 3: "API returned status 401"

**Error**:
```
✗ API test failed: API returned status 401: Unauthorized
```

**Possible causes**:
1. Token expired (see Issue 2)
2. Token file corrupted
3. Garmin changed authentication

**Solution**:
```bash
cd ~/garmin-grafana

# Delete old tokens
rm -rf ./garminconnect-tokens/*.json

# Re-authenticate
docker compose run --rm garmin-fetch-data

# Test again
cd n8n-agent/scripts/
node test-garmin-connection.js
```

### Issue 4: "Cannot find module"

**Error**:
```
Error: Cannot find module './garmin-auth.js'
```

**Solution**:
```bash
# Make sure you're in the right directory
cd ~/garmin-grafana/n8n-agent/scripts/

# Verify files exist
ls -la

# Should see:
# garmin-auth.js
# test-garmin-connection.js
# package.json

# Run test again
node test-garmin-connection.js
```

### Issue 5: "429 Too Many Requests"

**Error**:
```
✗ API test failed: API returned status 429: Too Many Requests
```

**Why**: You've hit Garmin's rate limit

**Solution**:
- Wait 15-30 minutes before trying again
- Don't run the test multiple times rapidly
- Garmin limits requests per IP address

### Issue 6: Permission denied

**Error**:
```
Error: EACCES: permission denied, open './garminconnect-tokens/oauth2_token.json'
```

**Solution**:
```bash
cd ~/garmin-grafana

# Fix permissions
chmod 644 ./garminconnect-tokens/*.json

# Or make readable by all:
chmod 755 ./garminconnect-tokens
chmod 644 ./garminconnect-tokens/*.json

# Test again
cd n8n-agent/scripts/
node test-garmin-connection.js
```

---

## Understanding What You Built

### Files Created

```
n8n-agent/
├── scripts/
│   ├── garmin-auth.js              ← Authentication module
│   ├── test-garmin-connection.js   ← Test script
│   └── package.json                ← Node.js config
├── docs/
│   ├── PHASE_1_AUTHENTICATION.md   ← Deep dive on auth
│   ├── API_DOCUMENTATION.md        ← Garmin API reference
│   └── SETUP_GUIDE.md              ← This file
├── .env.example                    ← Environment variables template
└── README.md                       ← Project overview
```

### How Authentication Works

```
1. Your Docker container authenticated with Garmin
   ↓
2. Received OAuth tokens (saved in ./garminconnect-tokens/)
   ↓
3. garmin-auth.js reads these tokens
   ↓
4. Extracts the Bearer token
   ↓
5. Adds it to HTTP request headers
   ↓
6. Makes authenticated API calls to Garmin Connect
```

### The Authentication Module

`garmin-auth.js` provides:

```javascript
const auth = new GarminAuth();
auth.loadTokens();                    // Load from folder
const token = auth.getAccessToken();  // Get bearer token
const headers = auth.getAuthHeaders(); // Get full headers
```

You'll use this in n8n to:
1. Load tokens at workflow start
2. Add auth headers to every Garmin API request
3. Fetch workout data, sleep data, daily summaries

---

## What's Next?

### ✅ Phase 1 Complete Checklist

Before moving to Phase 2, verify:

- [x] Token files exist in `./garminconnect-tokens/`
- [x] `node test-garmin-connection.js` runs successfully
- [x] You see your Garmin user profile data
- [x] Recent activities are fetched (if you have any)
- [x] No error messages in test output

### ➡️ Phase 2: Building the n8n Workflow

In Phase 2, we'll:
1. Create the complete n8n workflow JSON
2. Import it into n8n
3. Configure all the nodes:
   - Schedule Trigger (Sunday 9 AM)
   - Date Calculator (last 7 days)
   - Authentication Setup
   - HTTP Requests (activities, sleep, daily stats)
   - Data Transformation
   - Claude API Call
   - Email Delivery
4. Test the complete workflow manually

**Time estimate**: 1-2 hours

### Phase 2 Preview

The workflow will look like:

```
┌─────────────────────┐
│ Schedule Trigger    │ Every Sunday 9 AM
│ (Cron: 0 9 * * 0)  │
└──────────┬──────────┘
           │
┌──────────▼──────────┐
│ Calculate Dates     │ Get last 7 days range
└──────────┬──────────┘
           │
┌──────────▼──────────┐
│ Load Garmin Auth    │ Read tokens, get bearer
└──────────┬──────────┘
           │
┌──────────▼──────────┐
│ Get User Profile    │ Fetch userId
└──────────┬──────────┘
           │
┌──────────▼──────────┐
│ Fetch Activities    │ HTTP: Get workouts
└──────────┬──────────┘
           │
┌──────────▼──────────┐
│ Fetch Sleep Data    │ Loop 7 days
└──────────┬──────────┘
           │
┌──────────▼──────────┐
│ Fetch Daily Stats   │ Steps, stress, etc.
└──────────┬──────────┘
           │
┌──────────▼──────────┐
│ Transform Data      │ Structure for Claude
└──────────┬──────────┘
           │
┌──────────▼──────────┐
│ Call Claude API     │ Get AI analysis
└──────────┬──────────┘
           │
┌──────────▼──────────┐
│ Format Email        │ HTML template
└──────────┬──────────┘
           │
┌──────────▼──────────┐
│ Send Email          │ SMTP delivery
└─────────────────────┘
```

---

## Quick Reference Commands

```bash
# Test authentication
cd ~/garmin-grafana/n8n-agent/scripts/
node test-garmin-connection.js

# Re-authenticate Garmin (if tokens expired)
cd ~/garmin-grafana
docker compose run --rm garmin-fetch-data

# Check token expiry
cat ./garminconnect-tokens/oauth2_token.json | jq .expires_at

# Convert expires_at to human date
date -r $(cat ./garminconnect-tokens/oauth2_token.json | jq -r .expires_at)

# View Garmin container logs
docker compose logs garmin-fetch-data

# Restart n8n
docker restart n8n

# Access n8n
open http://localhost:5678
```

---

## Getting Help

If you're stuck:

1. **Re-read the error message** - They're usually specific
2. **Check the troubleshooting section** - Common issues covered
3. **Review Phase 1 docs**: [PHASE_1_AUTHENTICATION.md](PHASE_1_AUTHENTICATION.md)
4. **Test components individually**:
   - Token files exist?
   - Node.js installed?
   - Garmin container ran successfully?
5. **Check logs**:
   ```bash
   docker compose logs garmin-fetch-data
   ```

---

## Success! 🎉

If the test script passed, you've successfully completed Phase 1!

**What you accomplished**:
- ✅ Extracted authentication from existing setup
- ✅ Created reusable authentication module
- ✅ Verified API connection works
- ✅ Tested with real Garmin data

**You're now ready for Phase 2**: Building the n8n workflow! 🚀

The hard part (authentication) is done. Phase 2 is more straightforward - we'll create the workflow JSON file that you can import into n8n with all nodes pre-configured.

Take a break, then let's build the workflow! ☕
