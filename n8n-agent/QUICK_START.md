# Quick Start Guide - Get Running in 15 Minutes

This guide gets your n8n workflow running as fast as possible.

---

## ✅ Prerequisites

Before starting, verify:
- [x] n8n is running (`http://localhost:5678`)
- [x] Garmin auth tokens exist (Phase 1 completed)
- [x] You have an Anthropic API key
- [x] You have email SMTP credentials

---

## 🚀 5-Step Setup

### Step 1: Import Workflow (2 min)

1. Open n8n: `http://localhost:5678`
2. Click **Workflows** → **Import from File**
3. Select: `n8n-agent/workflow/n8n-workflow.json`
4. Click **Import**

✅ You should now see 14 nodes connected

### Step 2: Update Token Path (1 min)

1. Double-click **"Load Garmin Auth"** node
2. Find line 6:
   ```javascript
   const tokenDir = process.env.GARMIN_TOKEN_DIR || '/Users/saarbyrne/Documents/GitHub/garmin-grafana/garminconnect-tokens';
   ```
3. Replace `/Users/saarbyrne/...` with YOUR path:
   ```bash
   # In terminal, run:
   cd ~/garmin-grafana && pwd
   # Copy the output and append /garminconnect-tokens
   ```
4. Update the line, click **Save**

### Step 3: Add Credentials (5 min)

#### Anthropic API

1. Click **Credentials** (top right)
2. **Add Credential** → Search "Anthropic"
3. **API Key**: Get from [console.anthropic.com](https://console.anthropic.com/)
4. **Save**

#### SMTP Email (Gmail example)

1. **Credentials** → **Add Credential** → Search "SMTP"
2. Fill in **EXACTLY** (this fixes SSL errors):
   ```
   Host: smtp.gmail.com
   Port: 587
   Security: STARTTLS  ← CRITICAL! Must select this option
   User: your_email@gmail.com
   Password: [Get app password from myaccount.google.com/apppasswords]
   From Email: your_email@gmail.com
   ```
3. **Save**

**⚠️ Fix for SSL Error**:
- Port MUST be `587` (not 465)
- Security MUST be `STARTTLS` (not SSL/TLS or None)
- Must use app password (not regular Gmail password)

See detailed guide: [EMAIL_SETUP.md](docs/EMAIL_SETUP.md)

### Step 4: Connect Credentials to Nodes (3 min)

1. **"Call Claude API"** node:
   - Double-click → **Credentials** → Select your Anthropic credential

2. **"Send Email Report"** node:
   - Double-click → **Credentials** → Select your SMTP credential

3. Click **Save** on workflow

### Step 5: Test Run (4 min)

1. Click **Execute Workflow** button (top right)
2. Watch nodes execute (turns green when successful)
3. Check your email inbox!

✅ If email arrived: **Success!** You're done!

---

## 🎯 What to Do Next

### Activate for Automatic Running

1. Toggle **Active** switch (top right)
2. Workflow will run every Sunday at 9:00 AM

### Customize (Optional)

**Change schedule**:
- Double-click **"Schedule Trigger"** node
- Edit cron expression

**Customize AI analysis**:
- Double-click **"Build Claude Prompt"** node
- Edit the prompt text

**Change fitness profile**:
```javascript
const fitnessLevel = 'advanced';  // beginner/intermediate/advanced
const fitnessGoals = 'marathon training, endurance';
```

---

## 🐛 Common Issues

### "Token files not found"
**Fix**: Update token path in Step 2

### "401 Unauthorized"
**Fix**: Re-authenticate Garmin
```bash
docker compose run --rm garmin-fetch-data
```

### "Invalid API key"
**Fix**: Check Anthropic credentials are correct

### "Email not sending" or "SSL wrong version number"
**Fix**: Check SMTP settings:
1. Port = `587` (not 465)
2. Security = `STARTTLS` (not SSL/TLS)
3. Use app-specific password:
   - Go to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
   - Generate new app password
   - Use this in SMTP credential

**Full guide**: [EMAIL_SETUP.md](docs/EMAIL_SETUP.md)

### "No activities found"
**Normal**: If you haven't worked out in 7 days, the workflow will still run and analyze whatever data exists.

---

## 📖 Full Documentation

- **Workflow Details**: [WORKFLOW_GUIDE.md](workflow/WORKFLOW_GUIDE.md)
- **Phase 2 Guide**: [PHASE_2_WORKFLOW.md](docs/PHASE_2_WORKFLOW.md)
- **API Reference**: [API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md)
- **Authentication**: [PHASE_1_AUTHENTICATION.md](docs/PHASE_1_AUTHENTICATION.md)

---

## ✅ Success!

If you received the email report, you're all set! 🎉

Your workflow will now run every Sunday at 9 AM, analyzing your workouts and sending personalized training advice.

Enjoy your AI fitness coach! 💪🤖

    