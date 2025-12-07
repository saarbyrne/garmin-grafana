# Subjective Feedback System for Garmin Training AI

## Overview

This web application allows you to manually enter subjective feedback about your training, recovery, and overall well-being. This data complements the objective Garmin metrics and helps the AI generate better, more personalized training plans.

## Features

- **Simple Web Interface** - Clean, responsive form accessible at `http://localhost:5001`
- **Multiple Metrics** - Track feeling, energy, fatigue, soreness, stress, motivation, and sleep quality (1-10 scales)
- **Free-form Notes** - Add detailed training notes, injury concerns, and other observations
- **InfluxDB Integration** - Data stored in the same database as your Garmin metrics
- **Recent Entries View** - See your last 10 feedback entries
- **Zero Configuration** - Works out of the box with your existing setup

## What Gets Tracked

### Slider Metrics (1-10 scale)
- **Overall Feeling** - How you feel in general (1=Terrible, 10=Great)
- **Energy Level** - Your energy state (1=Exhausted, 10=Energized)
- **Fatigue Level** - How fatigued you are (1=Fresh, 10=Very Fatigued)
- **Soreness Level** - Muscle soreness (1=No Pain, 10=Very Sore)
- **Stress Level** - Mental/emotional stress (1=Relaxed, 10=Very Stressed)
- **Motivation** - Training motivation (1=Not Motivated, 10=Very Motivated)
- **Sleep Quality (Perceived)** - How well you slept (1=Poor, 10=Excellent)

### Text Notes
- **Training Notes** - How workouts felt, PRs, struggles, etc.
- **Injury/Pain Notes** - Any injuries, pains, or areas of concern
- **Other Notes** - Work stress, life events, nutrition changes, etc.

## How It Works

1. Navigate to `http://localhost:5001` in your browser
2. Fill out the form with today's date (or any past date)
3. Adjust the sliders based on how you feel
4. Add any relevant notes
5. Click "Submit Feedback"
6. Data is instantly saved to InfluxDB under the `SubjectiveFeedback` measurement

## Integration with n8n Workout Planner

When your n8n workflow runs (every Sunday), it:
1. Queries objective Garmin data (activities, sleep, daily stats)
2. Queries your subjective feedback from the past week
3. Sends both to Claude AI for analysis
4. Claude generates a personalized training plan that balances:
   - Your objective performance metrics
   - Your reported feelings and recovery state
   - Any injury concerns or high fatigue signals

**Important**: Claude prioritizes your subjective feedback. If you report high fatigue or injury pain, it will recommend recovery even if your metrics look good.

## Usage Tips

### When to Add Feedback
- **Daily** - Best results come from daily entries
- **After workouts** - Capture how training felt while it's fresh
- **Before bed** - Good time to reflect on the day
- **When injured/fatigued** - Critical for AI to know

### What to Include
- Be honest about fatigue and pain
- Note external stressors (work deadlines, poor sleep, etc.)
- Mention if workouts felt easier/harder than expected
- Track injury progression (getting better/worse)

### Example Entries

**Good Day:**
```
Overall Feeling: 8/10
Energy: 7/10
Fatigue: 3/10
Training Notes: "10k run felt easy, finished strong. PR on 5k split!"
Other Notes: "Good sleep, low stress week at work"
```

**Recovery Day:**
```
Overall Feeling: 4/10
Energy: 3/10
Fatigue: 8/10
Soreness: 7/10
Injury Notes: "Left hamstring tight after yesterday's hills"
Training Notes: "Took it easy, just light stretching"
Other Notes: "Poor sleep (5hrs), work deadline stress"
```

## Technical Details

### API Endpoints

**POST `/submit`**
- Submits new feedback entry
- Content-Type: application/json
- Returns: `{"success": true, "message": "Feedback saved successfully!"}`

**GET `/recent`**
- Returns last 10 entries
- Returns: `{"success": true, "entries": [...]}`

**GET `/health`**
- Health check
- Returns: `{"status": "healthy", "influxdb_connected": true}`

### Data Schema

Stored in InfluxDB measurement: `SubjectiveFeedback`

**Fields:**
- `overall_feeling` (int 1-10)
- `energy_level` (int 1-10)
- `fatigue_level` (int 1-10)
- `soreness_level` (int 1-10)
- `stress_level` (int 1-10)
- `motivation` (int 1-10)
- `sleep_quality_perceived` (int 1-10)
- `training_notes` (string)
- `injury_notes` (string)
- `other_notes` (string)

**Tags:**
- `source`: "manual_entry"

## Testing

Check if the service is running:
```bash
docker compose ps subjective-feedback
```

Test the health endpoint:
```bash
curl http://localhost:5001/health
```

Submit test data:
```bash
curl -X POST http://localhost:5001/submit \
  -H "Content-Type: application/json" \
  -d '{
    "date": "2025-10-10",
    "overall_feeling": 7,
    "energy_level": 6,
    "fatigue_level": 4,
    "training_notes": "Great workout today!"
  }'
```

Query InfluxDB directly:
```bash
docker exec influxdb influx -database GarminStats \
  -execute 'SELECT * FROM "SubjectiveFeedback" LIMIT 5'
```

## Troubleshooting

**Service won't start:**
```bash
docker compose logs subjective-feedback
```

**Can't connect to InfluxDB:**
- Check that influxdb container is running: `docker compose ps influxdb`
- Verify credentials match in compose.yml

**Data not appearing:**
- Check `/recent` endpoint to see if data was saved
- Verify InfluxDB query: `docker exec influxdb influx -database GarminStats -execute 'SELECT * FROM "SubjectiveFeedback"'`

## Maintenance

**View logs:**
```bash
docker compose logs -f subjective-feedback
```

**Restart service:**
```bash
docker compose restart subjective-feedback
```

**Rebuild after changes:**
```bash
docker compose build subjective-feedback
docker compose up -d subjective-feedback
```

## Privacy & Data

- All data stays on your local machine
- No external services or tracking
- Data stored in your local InfluxDB
- Only you and your local AI see this information
