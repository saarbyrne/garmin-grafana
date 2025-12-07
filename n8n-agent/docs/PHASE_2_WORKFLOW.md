# Phase 2: n8n Workflow - Complete Guide

## Overview

Phase 2 delivers a complete, working n8n workflow that you can import and run immediately. This workflow orchestrates all the steps from data fetching to email delivery.

---

## ✅ What Was Built

### 1. Complete n8n Workflow JSON
**File**: `n8n-agent/workflow/n8n-workflow.json`

A fully functional workflow with 14 nodes:
- ✅ Schedule Trigger (Sunday 9 AM)
- ✅ Date Calculator (past 7 days)
- ✅ Garmin Authentication
- ✅ User Profile Fetch
- ✅ Activities Fetch
- ✅ Sleep Data Loop (7 days)
- ✅ Daily Stats Loop (7 days)
- ✅ Data Aggregation
- ✅ Data Transformation
- ✅ Claude Prompt Builder
- ✅ Claude API Call
- ✅ Email Formatter
- ✅ Email Sender

### 2. Comprehensive Documentation
**File**: `n8n-agent/workflow/WORKFLOW_GUIDE.md`

Complete guide with:
- Workflow diagram
- Node-by-node documentation
- Configuration details
- Customization examples
- Troubleshooting guide

### 3. Updated API Documentation
**File**: `n8n-agent/docs/API_DOCUMENTATION.md`

Corrected endpoints with `/modern/proxy` prefix based on our testing.

---

## 🚀 How to Use the Workflow

### Step 1: Import into n8n

1. **Open n8n**: Navigate to `http://localhost:5678` (or your n8n URL)

2. **Import workflow**:
   - Click **Workflows** in left sidebar
   - Click **Add Workflow** → **Import from File**
   - Select: `n8n-agent/workflow/n8n-workflow.json`
   - Click **Import**

3. **Workflow imported!** You'll see all 14 nodes connected.

### Step 2: Configure the Workflow

#### A. Update Garmin Token Path

**In the "Load Garmin Auth" node**:

1. Double-click the node to edit
2. Find this line in the code:
   ```javascript
   const tokenDir = process.env.GARMIN_TOKEN_DIR || '/Users/saarbyrne/Documents/GitHub/garmin-grafana/garminconnect-tokens';
   ```
3. Replace `/Users/saarbyrne/...` with YOUR actual path
4. Click **Save**

**How to find your path**:
```bash
cd ~/garmin-grafana
pwd  # This shows your full path
# Example output: /Users/yourname/garmin-grafana
# So token path is: /Users/yourname/garmin-grafana/garminconnect-tokens
```

#### B. Set Up Credentials

**Anthropic API** (for Claude):
1. In n8n, go to **Credentials** (top right)
2. Click **Add Credential** → Search "Anthropic"
3. Enter your API key from [console.anthropic.com](https://console.anthropic.com/)
4. Click **Save**

**SMTP Email**:
1. **Credentials** → **Add Credential** → Search "SMTP"
2. Fill in:
   - **Host**: `smtp.gmail.com` (for Gmail)
   - **Port**: `587`
   - **User**: Your email address
   - **Password**: App-specific password (see below)
   - **From Email**: Your email
3. Click **Save**

**Getting Gmail App Password**:
1. Go to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
2. Enable 2FA if not already enabled
3. Generate app password for "Mail"
4. Copy the 16-character password
5. Use this instead of your regular Gmail password

#### C. Connect Credentials to Nodes

**"Get User Profile" node**:
1. Double-click node
2. Under **Authentication**, select your Anthropic credential
3. Save

**"Call Claude API" node**:
1. Double-click node
2. Under **Credentials**, select your Anthropic API credential
3. Save

**"Send Email Report" node**:
1. Double-click node
2. Under **Credentials**, select your SMTP credential
3. Save

#### D. Set Environment Variables (Optional)

These customize the AI analysis:

**In n8n Settings** → **Environment Variables**:
```
FITNESS_LEVEL=intermediate
FITNESS_GOALS=endurance,general_fitness
MAX_WEEKLY_HOURS=8
EMAIL_FROM=your_email@gmail.com
EMAIL_TO=your_email@gmail.com
```

Or edit directly in the "Build Claude Prompt" node:
```javascript
const fitnessLevel = 'intermediate';  // Change here
const fitnessGoals = 'endurance, speed training';  // Change here
```

### Step 3: Test the Workflow

**Manual test run**:

1. Click **Execute Workflow** button (top right)
2. Watch the nodes execute one by one
3. Click on each node to see its output
4. Verify no errors (red nodes)

**What to check**:

- ✅ **Calculate Dates**: Shows 7 dates
- ✅ **Load Garmin Auth**: Shows access token
- ✅ **Get User Profile**: Shows your profileId
- ✅ **Fetch Activities**: Shows activities (or empty array if none)
- ✅ **Fetch Sleep/Daily**: Shows data for each day
- ✅ **Transform Data**: Shows clean, structured data
- ✅ **Call Claude API**: Shows AI analysis text
- ✅ **Send Email**: Email sent (check inbox!)

### Step 4: Activate for Automatic Running

1. **Save the workflow** (Ctrl+S or click Save)
2. **Toggle "Active"** switch (top right)
3. Workflow will now run every Sunday at 9 AM automatically!

---

## 📋 Workflow Architecture

### Data Flow

```
1. TRIGGER
   └─> Sunday 9:00 AM

2. PREPARE
   └─> Calculate: Oct 6 - Oct 13

3. AUTHENTICATE
   └─> Load tokens from: ./garminconnect-tokens/
   └─> Extract Bearer token

4. FETCH USER
   └─> GET /userprofile
   └─> Extract: profileId = 12345678

5. FETCH WORKOUTS
   └─> GET /activities?startDate=2025-10-06&endDate=2025-10-13
   └─> Returns: [5 activities]

6. FETCH DAILY DATA (Loop 7 times)
   For each date (Oct 6, Oct 7, ... Oct 13):
   ├─> GET /sleep/{profileId}?date=2025-10-06
   └─> GET /daily/{profileId}?date=2025-10-06

7. AGGREGATE
   └─> Combine: Activities + 7x Sleep + 7x Daily

8. TRANSFORM
   └─> Clean data structure
   └─> Calculate aggregates
   └─> Format for Claude

9. BUILD PROMPT
   └─> Create comprehensive prompt
   └─> Include all metrics
   └─> Request specific analysis

10. CALL CLAUDE
    └─> POST /v1/messages
    └─> Receive AI analysis
    └─> Cost: ~$0.10-0.30

11. FORMAT EMAIL
    └─> Convert markdown → HTML
    └─> Create subject line
    └─> Prepare email body

12. SEND EMAIL
    └─> SMTP send
    └─> Inbox: Weekly report! ✉️
```

### Node Dependencies

```
Schedule Trigger
  │
  ▼
Calculate Dates
  │
  ▼
Load Garmin Auth
  │
  ▼
Get User Profile
  │
  ├──────────────┬──────────────┐
  │              │              │
  ▼              ▼              ▼
Fetch        Split Dates    (continues...)
Activities   (Loop)
  │              │
  │              ├─> Fetch Sleep
  │              └─> Fetch Daily
  │
  └──────┬───────┘
         │
         ▼
    Aggregate All Data
         │
         ▼
    Transform Data
         │
         ▼
    Build Prompt
         │
         ▼
    Call Claude API
         │
         ▼
    Format Email
         │
         ▼
    Send Email
```

---

## 🎨 Customization Examples

### Change Schedule

**Every Monday at 6 PM**:
```javascript
// In Schedule Trigger node
Cron: 0 18 * * 1
```

**Twice a week (Monday & Friday)**:
```javascript
Cron: 0 9 * * 1,5
```

**First of every month**:
```javascript
Cron: 0 9 1 * *
```

### Fetch More History

**Last 14 days instead of 7**:

In "Calculate Dates" node:
```javascript
// Change this:
const sevenDaysAgo = new Date(today.getTime() - (7 * 24 * 60 * 60 * 1000));

// To this:
const fourteenDaysAgo = new Date(today.getTime() - (14 * 24 * 60 * 60 * 1000));

// Also update loop:
for (let i = 0; i < 14; i++) {
  // ...
}
```

### Modify Claude Prompt

**In "Build Claude Prompt" node**, edit the `userPrompt` string:

Add injury considerations:
```javascript
## User Profile
- Fitness Level: ${fitnessLevel}
- Goals: ${fitnessGoals}
- Injury Notes: Recovering from runner's knee, avoid high-impact
```

Request different analysis:
```javascript
## Analysis Request

Please provide:
1. **Performance vs Last Week**  // New!
   - Compare to previous week's metrics
   - Identify improvement areas

2. **Weekly Performance Summary**
   // ... rest of original
```

### Use Different Claude Model

**Claude Opus (more powerful, more expensive)**:

In "Build Claude Prompt" node:
```javascript
return {
  // ...
  model: 'claude-opus-4-20250514',  // Changed from sonnet
  maxTokens: 8000  // Opus can handle more
};
```

**Cost difference**:
- Sonnet: $3/$15 per million tokens (in/out)
- Opus: $15/$75 per million tokens (in/out)

### Add Slack Notification

**After "Send Email" node**:

1. Add **Slack** node
2. Configure:
   - Credential: Slack API
   - Channel: #fitness-updates
   - Message: `Your weekly workout review is ready! Check your email.`

### Save Data to Google Sheets

**After "Transform Data" node**:

1. Add **Google Sheets** node
2. Operation: Append
3. Map fields:
   - Week Start: `{{ $json.week_start }}`
   - Total Workouts: `{{ $json.aggregates.total_workouts }}`
   - Total Distance: `{{ $json.aggregates.total_distance_km }}`
   - Avg Sleep: `{{ $json.aggregates.avg_sleep_hours }}`

This creates a historical log!

---

## 🐛 Troubleshooting

### Import Issues

**"Invalid JSON"**:
- Download `n8n-workflow.json` again
- Check file isn't corrupted
- Try opening in text editor - should see valid JSON

**"Missing nodes"**:
- Update n8n to latest version
- Some nodes may need manual installation

### Execution Errors

**"Load Garmin Auth" fails**:
```
Error: Token files not found
```
**Fix**: Update token path in node to your actual path

**"Get User Profile" returns 401**:
```
Error: Unauthorized
```
**Fix**:
1. Check tokens aren't expired
2. Re-run: `docker compose run --rm garmin-fetch-data`
3. Test: `node n8n-agent/scripts/test-garmin-connection.js`

**"Fetch Activities" returns 404**:
```
Error: Not Found
```
**Fix**: Endpoint path is wrong - should include `/modern/proxy`

**"Call Claude API" fails**:
```
Error: Invalid API key
```
**Fix**:
1. Verify API key in n8n credentials
2. Check you have credits at console.anthropic.com
3. Ensure API key has correct permissions

**"Send Email" fails**:
```
Error: Authentication failed
```
**Fix** (Gmail):
1. Use app-specific password, not regular password
2. Enable "Less secure app access" if needed
3. Check SMTP settings: smtp.gmail.com:587

### Data Issues

**No activities returned**:
- This is normal if you haven't worked out in 7 days
- Try manual test run after logging a workout
- Check date range is correct

**Sleep data missing**:
- Some days may not have sleep data
- `neverError: true` handles this gracefully
- Claude will analyze available data

**Email formatting looks bad**:
- Edit "Format Email Content" node
- Improve markdown→HTML conversion
- Or use proper HTML template

---

## 📊 Expected Outputs

### Sample Data Flow

**After "Calculate Dates"**:
```json
{
  "startDate": "2025-10-06",
  "endDate": "2025-10-13",
  "dates": ["2025-10-06", "2025-10-07", ..., "2025-10-13"]
}
```

**After "Fetch Activities"**:
```json
[
  {
    "activityId": 17654321098,
    "activityName": "Morning Run",
    "activityType": { "typeKey": "running" },
    "duration": 2700,
    "distance": 7500.5,
    "averageHR": 152
  }
]
```

**After "Transform Data"**:
```json
{
  "activities": [
    {
      "name": "Morning Run",
      "type": "running",
      "duration_minutes": 45,
      "distance_km": "7.50",
      "avg_heart_rate": 152
    }
  ],
  "aggregates": {
    "total_workouts": 5,
    "total_distance_km": "42.50",
    "avg_sleep_hours": "7.5"
  }
}
```

**After "Call Claude API"**:
```json
{
  "content": [{
    "text": "# Weekly Performance Summary\n\nYour training..."
  }],
  "usage": {
    "input_tokens": 2500,
    "output_tokens": 1200
  }
}
```

---

## 💰 Cost Breakdown

### Per-Run Costs

**Claude API** (Sonnet 4.5):
- Input tokens: ~2500 × $3/1M = $0.0075
- Output tokens: ~1200 × $15/1M = $0.018
- **Total: ~$0.025 per run**

**Weekly**: $0.025
**Monthly**: ~$0.10 (4 runs)
**Yearly**: ~$1.20

### n8n Costs

**Self-hosted**: Free (just server costs)
**n8n Cloud**:
- Starter: $20/month (unlimited workflows)
- Pro: $50/month (more features)

### Garmin API

Free! No rate limits for personal use.

### Email

Free (using your existing email provider)

---

## ✅ Success Criteria

You've successfully completed Phase 2 when:

- [x] Workflow imported into n8n
- [x] All credentials configured
- [x] Token path updated
- [x] Manual test run succeeds
- [x] All nodes execute without errors
- [x] Email received in inbox
- [x] Claude analysis looks good
- [x] Workflow activated (will run Sunday 9 AM)

---

## 🎯 Next Steps

### Immediate

1. ✅ Test the workflow manually
2. ✅ Read the email report you received
3. ✅ Customize the Claude prompt based on results
4. ✅ Activate workflow for automatic running

### Phase 3 (Optional Enhancements)

You now have a working system! Future phases can add:

- **Phase 3**: Better email HTML templates
- **Phase 4**: Historical data tracking (database)
- **Phase 5**: Web dashboard for visualizing trends
- **Phase 6**: Advanced Claude prompts with periodization
- **Phase 7**: Integration with training platforms (Strava, TrainingPeaks)
- **Phase 8**: Automated training plan adjustments

---

## 📚 Reference Files

```
n8n-agent/
├── workflow/
│   ├── n8n-workflow.json          ✅ Import this into n8n
│   └── WORKFLOW_GUIDE.md          ✅ Detailed node documentation
├── scripts/
│   ├── garmin-auth.js             ✅ Used by workflow
│   └── test-garmin-connection.js  ✅ For testing auth
├── docs/
│   ├── PHASE_1_AUTHENTICATION.md  ✅ Phase 1 guide
│   ├── PHASE_2_WORKFLOW.md        ✅ This file
│   ├── API_DOCUMENTATION.md       ✅ API reference
│   └── SETUP_GUIDE.md             ✅ Setup instructions
└── .env.example                   ✅ Environment template
```

---

## 🆘 Getting Help

**If workflow fails**:
1. Click on red (failed) node
2. Check error message
3. Look up error in troubleshooting section
4. Verify credentials and paths

**If email not received**:
1. Check spam folder
2. Verify SMTP credentials
3. Test email node separately
4. Check n8n execution log

**If Claude gives poor analysis**:
1. Check input data quality
2. Customize prompt for your goals
3. Try with more workout data
4. Increase maxTokens for longer responses

---

## 🎉 Congratulations!

You now have a fully automated AI-powered fitness analysis system!

Every Sunday, you'll receive:
- ✅ Comprehensive workout analysis
- ✅ Recovery assessment
- ✅ Personalized training plan for next week
- ✅ Specific recommendations based on your data

**The best part**: It runs automatically with zero manual effort! 🚀

---

**Ready to go live?**

1. Activate the workflow
2. Wait until Sunday 9 AM (or trigger manually)
3. Check your email
4. Start following your AI-generated training plan!

Enjoy your automated fitness coach! 💪📊🤖
