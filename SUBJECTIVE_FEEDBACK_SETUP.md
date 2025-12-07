# Subjective Feedback System - Setup Guide

## What This Does

Adds a web interface where you can manually enter how you're feeling each day. This subjective feedback (fatigue, soreness, motivation, injury notes) gets combined with your Garmin data so the AI can create better, more personalized training plans.

## Quick Start (Already Done!)

The subjective feedback system is already running!

✅ Web interface: **http://localhost:5001**

## How to Use

### 1. Open the Web Interface

Navigate to http://localhost:5001 in your browser. You'll see a clean form with:
- Date picker (defaults to today)
- 7 sliders for different metrics (feeling, energy, fatigue, etc.)
- 3 text areas for notes

### 2. Fill Out Your Daily Feedback

**Adjust the sliders:**
- All default to 5/10 (middle position)
- Slide left for worse, right for better
- Each slider has context labels (e.g., "Terrible" to "Great")

**Add notes (optional but recommended):**
- **Training Notes**: "10k felt easy" or "Struggled on hills today"
- **Injury Notes**: "Left knee hurting" or "Hamstring feels better"
- **Other Notes**: "Poor sleep" or "Stressful day at work"

### 3. Submit

Click "Submit Feedback" - you'll see a success message and your entry appears in "Recent Entries" below.

### 4. That's It!

Your subjective data is now in InfluxDB alongside your Garmin metrics. When n8n runs (every Sunday), Claude will analyze both objective and subjective data to create your training plan.

## How It Improves Your Training Plan

### Without Subjective Feedback:
```
AI: "Your metrics show good recovery. Here's 5 hard workouts this week."
You: "But I feel terrible and my knee hurts..."
```

### With Subjective Feedback:
```
AI: "Your sleep metrics are good, but you reported high fatigue (8/10)
     and left knee pain. I recommend 3 easy sessions and 2 rest days
     to allow full recovery before building intensity."
```

The AI **prioritizes your reported experience** over pure metrics. If you say you're fatigued or injured, it will adjust the plan accordingly.

## Best Practices

### When to Log Feedback

**Option 1: Daily Morning Routine**
- Fill it out with breakfast
- Reflects how you woke up
- Takes 30 seconds

**Option 2: After Evening Workout**
- Capture how training felt
- Note any issues while fresh
- Reflect on the day

**Option 3: Before Bed**
- Good time to reflect
- Consider entire day
- Note sleep quality from previous night

### What to Track

**Always report:**
- Any pain or injury (even minor)
- Unusually high fatigue
- Very poor sleep
- High stress periods

**Nice to have:**
- How workouts felt (easier/harder than expected)
- Energy levels throughout day
- Recovery progress
- Life events affecting training

### Example Scenarios

**Scenario 1: Coming Back from Injury**
```
Date: Oct 10
Injury Notes: "Right ankle sprain, day 5. Walking without limp now,
               minimal pain. Did gentle mobility work."
Soreness: 3/10
Overall Feeling: 6/10
Motivation: 8/10 (eager to get back)

Result: AI recommends gentle return-to-running protocol
```

**Scenario 2: Work Stress Week**
```
Date: Oct 11
Overall Feeling: 4/10
Fatigue: 7/10
Stress: 9/10
Other Notes: "Major deadline at work, sleeping 5hrs/night, high anxiety"

Result: AI recommends light maintenance training, prioritizes stress management
```

**Scenario 3: Feeling Great**
```
Date: Oct 12
Overall Feeling: 9/10
Energy: 9/10
Fatigue: 2/10
Training Notes: "Crushed my tempo run! Felt amazing, could've gone longer"
Other Notes: "Great sleep, low stress, nutrition on point"

Result: AI may suggest adding intensity or volume since you're ready
```

## n8n Workflow Integration

### Current Workflow (Original)
1. Queries Garmin data from InfluxDB
2. Sends to Claude
3. Gets training plan
4. Emails you the plan

### Updated Workflow (With Subjective Feedback)
1. Queries Garmin data from InfluxDB
2. **Queries SubjectiveFeedback from InfluxDB** ⬅️ NEW
3. Sends both to Claude with enhanced prompt
4. Gets personalized training plan (balancing metrics + feelings)
5. Emails you the plan

### Updating Your n8n Workflow

**Import the new workflow:**

1. Open n8n at your usual URL
2. Go to Workflows
3. Click "Import from File"
4. Select: `/Users/saarbyrne/Documents/GitHub/garmin-grafana/n8n-workflow-with-subjective-feedback.json`
5. Activate the workflow

**What changed:**
- Added new node: "Query Subjective Feedback from InfluxDB"
- Updated "Transform InfluxDB Data" to include subjective data
- Updated "Build Claude Prompt" with enhanced instructions
- Merge node now combines 4 data sources (was 3)

The new workflow file has been created at:
`n8n-workflow-with-subjective-feedback.json`

## Verification

### Check the Service is Running
```bash
docker compose ps subjective-feedback
```

Should show: `Up X seconds`

### Test the Web Interface
1. Go to http://localhost:5001
2. Fill out form
3. Submit
4. Check "Recent Entries" - your entry should appear

### Verify Data in InfluxDB
```bash
docker exec influxdb influx -database GarminStats \
  -execute 'SELECT * FROM "SubjectiveFeedback"'
```

Should show your submitted entries.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     TRAINING AI SYSTEM                       │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Garmin Watch ──────┐                                       │
│                     │                                        │
│  (Automatic) ───────┼─────► InfluxDB ────┐                 │
│                     │                     │                  │
│  You (Manual) ──────┘                     │                 │
│  http://localhost:5001                    ▼                 │
│  (Subjective Feedback)              n8n Workflow            │
│                                           │                  │
│                                           ▼                  │
│                                      Claude AI               │
│                                   (Analyzes both)            │
│                                           │                  │
│                                           ▼                  │
│                                   Training Plan              │
│                                      (Email)                 │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Technical Stack

- **Frontend**: HTML/CSS/JavaScript (vanilla, no frameworks)
- **Backend**: Flask (Python 3.11)
- **Database**: InfluxDB 1.11 (shared with Garmin data)
- **Container**: Docker (integrated with existing compose stack)
- **Port**: 5001

## Files Created

```
garmin-grafana/
├── subjective-feedback/
│   ├── app.py                    # Flask application
│   ├── Dockerfile                # Container definition
│   ├── requirements.txt          # Python dependencies
│   ├── templates/
│   │   └── index.html           # Web interface
│   └── README.md                # Detailed documentation
├── compose.yml                   # Updated with new service
└── n8n-workflow-with-subjective-feedback.json  # Updated workflow
```

## Support

**Something not working?**

1. Check service logs:
   ```bash
   docker compose logs subjective-feedback
   ```

2. Restart the service:
   ```bash
   docker compose restart subjective-feedback
   ```

3. Check InfluxDB connection:
   ```bash
   curl http://localhost:5001/health
   ```

4. Verify all containers running:
   ```bash
   docker compose ps
   ```

**Want to customize the form?**
- Edit `subjective-feedback/templates/index.html`
- Rebuild: `docker compose build subjective-feedback`
- Restart: `docker compose up -d subjective-feedback`

## Privacy Note

All your subjective feedback stays on your local machine. Nothing is sent to external services except when Claude analyzes it (along with your Garmin data) to generate your weekly training plan.
