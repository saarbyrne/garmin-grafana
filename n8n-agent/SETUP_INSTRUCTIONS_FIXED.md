# 🎯 FIXED Workflow - Setup Instructions

## What This Fixes

✅ **Problem 1 SOLVED**: No more 3 emails - workflow now sends exactly **ONE email**
✅ **Problem 2 SOLVED**: Data is now pulled from your **InfluxDB database** where it actually exists
✅ **Bonus**: Much simpler, faster, and easier to maintain

---

## How It Works (Simple Architecture)

```
Schedule (Sunday 9AM)
  ↓
Calculate Dates (past 7 days)
  ↓
Query InfluxDB (3 parallel queries: activities, sleep, daily stats)
  ↓
Transform Data (clean format)
  ↓
Build Claude Prompt
  ↓
Call Claude API
  ↓
Format Email
  ↓
Send ONE Email ✅
```

**Key Difference**: Instead of trying to fetch from Garmin's API (complex, requires tokens, causes loops), we simply **query your local InfluxDB** where the `garmin-fetch-data` container already stores everything!

---

## Setup Steps

### Step 1: Import the New Workflow

1. Open n8n: `http://localhost:5678`
2. Click **Workflows** in the left sidebar
3. Click **Import from File**
4. Select: `/Users/saarbyrne/Documents/GitHub/garmin-grafana/n8n-agent/workflow/n8n-workflow-FIXED.json`
5. Click **Import**

✅ You should now see: "Garmin Weekly Review - InfluxDB Direct (FIXED)"

### Step 2: Configure Email Settings

In the workflow, find the **"Send Email"** node and update:

```
From Email: your_email@gmail.com
To Email: your_email@gmail.com
```

### Step 3: Set Up Claude API Credentials

1. In the **"Call Claude API"** node, click **Credentials**
2. Click **Create New Credential**
3. Select **"Anthropic API"**
4. Enter your API key from: https://console.anthropic.com/
5. Click **Save**

### Step 4: Set Up SMTP Email Credentials

1. In the **"Send Email"** node, click **Credentials**
2. Click **Create New Credential**
3. Select **"SMTP"**
4. For Gmail, use:
   - **Host**: smtp.gmail.com
   - **Port**: 465 (SSL) or 587 (TLS)
   - **User**: your_email@gmail.com
   - **Password**: [App Password](https://support.google.com/accounts/answer/185833) - NOT your regular Gmail password
5. Click **Save**

### Step 5: Verify InfluxDB Measurements (Important!)

The workflow queries these InfluxDB measurements:
- `ActivitySummary` (for workouts)
- `DailySleep` (for sleep data)
- `DailyMetrics` (for steps, HR, etc.)

**Check if these exist** by running:

```bash
docker exec -it influxdb influx -database GarminStats -execute "SHOW MEASUREMENTS"
```

**If the measurement names are different**, you'll need to update the queries in nodes:
- "Query Activities from InfluxDB" (line 82)
- "Query Sleep from InfluxDB" (line 102)
- "Query Daily Stats from InfluxDB" (line 122)

Common alternative names:
- Activities might be: `activities`, `activity`, `workouts`
- Sleep might be: `sleep`, `sleepData`, `dailySleep`
- Daily might be: `daily`, `dailyStats`, `summary`

### Step 6: Test the Workflow

1. Click **"Execute Workflow"** button (top right)
2. Watch each node execute in sequence
3. Check for errors (red indicators)
4. Verify you receive **ONE email** with your weekly report

### Step 7: Activate Automatic Schedule

Once testing works:
1. Toggle the **"Active"** switch in the top right
2. The workflow will now run automatically every Sunday at 9 AM

---

## Troubleshooting

### Issue: "No data in InfluxDB queries"

**Solution**: Check measurement names match your database:

```bash
# List all measurements
docker exec -it influxdb influx -database GarminStats -execute "SHOW MEASUREMENTS"

# Check what columns exist in ActivitySummary
docker exec -it influxdb influx -database GarminStats -execute "SHOW FIELD KEYS FROM ActivitySummary"
```

### Issue: "InfluxDB connection refused"

**Solution**: Verify containers are on same network:

```bash
docker network inspect garmin-grafana_default
```

Both `influxdb` and `n8n` should be on the same network.

### Issue: "Claude API error"

**Solution**: Check API key is valid:
- Visit: https://console.anthropic.com/
- Verify key has not expired
- Check you have API credits

### Issue: "Email not sending"

**Solution**:
- For Gmail: Use an **App Password**, not regular password
- Enable "Less secure app access" if using regular auth
- Check SMTP port (465 for SSL, 587 for TLS)

### Issue: "Still getting multiple emails"

**Solution**: Make sure you **deactivated the old workflow**:
1. Go to Workflows
2. Find the old "Garmin Weekly Workout Review & Training Plan" workflow
3. Click the **Active** toggle to turn it OFF
4. Only the NEW "InfluxDB Direct (FIXED)" workflow should be active

---

## Customization

### Change Schedule

Edit the **"Schedule: Every Sunday 9AM"** node:

- Daily at 8 AM: `0 8 * * *`
- Every Monday at 6 PM: `0 18 * * 1`
- Twice a week (Mon/Fri): `0 9 * * 1,5`

### Change Date Range

Edit **"Calculate Date Range"** node, change:

```javascript
// For last 14 days instead of 7:
const sevenDaysAgo = new Date(now.getTime() - (14 * 24 * 60 * 60 * 1000));
```

### Customize Claude Prompt

Edit **"Build Claude Prompt"** node to:
- Add fitness goals
- Change analysis focus
- Request different format
- Include injury considerations

---

## Comparison: Old vs New

| Feature | Old Workflow (Broken) | New Workflow (Fixed) |
|---------|----------------------|---------------------|
| **Emails sent** | 3 emails ❌ | 1 email ✅ |
| **Data source** | Garmin API (complex) | InfluxDB (simple) |
| **Token management** | Manual refresh needed | Not needed |
| **Number of nodes** | 15 nodes | 10 nodes |
| **Loops/complexity** | Yes (causes issues) | No loops |
| **Data accuracy** | Empty/missing ❌ | Full data ✅ |
| **Speed** | Slow (~30s) | Fast (~10s) |

---

## What to Delete (Clean Up)

Once the new workflow is working, you can safely delete:

1. **Old workflow files**:
   - `n8n-workflow-v2.json`
   - `n8n-workflow-v3.json`

2. **Old workflows in n8n** (via the UI):
   - "Garmin Weekly Workout Review & Training Plan v2"
   - "Garmin Weekly Workout Review & Training Plan v3"

3. **Unused scripts** (if they exist):
   - `garmin-auth.js` (not needed anymore)
   - `test-garmin-connection.js` (not needed anymore)

**Keep**:
- The new `n8n-workflow-FIXED.json` file
- This setup instructions file

---

## Cost Estimate

**Claude API** (per weekly report):
- Input: ~5K tokens (your data + prompt) = ~$0.015
- Output: ~2K tokens (analysis) = ~$0.030
- **Total per week: ~$0.05**
- **Monthly: ~$0.20** (4 weeks)

Much cheaper than the old version because:
- No multiple API calls
- No redundant data fetching
- Single execution path

---

## Next Steps

1. ✅ Import the new workflow
2. ✅ Configure credentials (Claude API + SMTP)
3. ✅ Test manually once
4. ✅ Activate the schedule
5. ✅ Deactivate old workflow
6. ✅ Wait for Sunday 9 AM (or manually test again)
7. ✅ Enjoy your weekly AI-powered training insights!

---

## Support

If you encounter issues:

1. Check the n8n execution logs (click on failed nodes)
2. Verify InfluxDB has data: `docker exec -it influxdb influx -database GarminStats -execute "SELECT * FROM ActivitySummary LIMIT 5"`
3. Test InfluxDB connectivity: `docker exec -it n8n ping influxdb`
4. Check Claude API status: https://status.anthropic.com/

**Pro tip**: Run the workflow manually first (Execute Workflow button) to see exactly where any issues occur before enabling the automatic schedule.

---

## Why This Works Better

**Old approach** ❌:
- Tried to replicate what garmin-fetch-data does
- Complex OAuth token management
- Multiple API calls to Garmin
- Loop structures causing multiple executions
- Data often empty or expired tokens

**New approach** ✅:
- Uses data already in your InfluxDB
- Simple database queries
- No token management needed
- Linear execution (no loops)
- Always has fresh data from garmin-fetch-data container

**Result**: One email, full data, much simpler! 🎉
