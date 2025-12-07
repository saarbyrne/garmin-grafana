# 🎯 Subjective Feedback System - Quick Start

## What You Have Now

A web interface at **http://localhost:5001** where you can log daily training notes and how you feel. This data helps the AI create better training plans.

## 🚀 Start Using It (3 Steps)

### Step 1: Open the Web Interface

In your browser, go to:
```
http://localhost:5001
```

You'll see a clean purple-gradient form.

### Step 2: Fill Out Today's Feedback

**The form has:**
- Date picker (defaults to today)
- 7 sliders (all start at 5/10 - neutral)
- 3 text boxes (optional)

**Takes 30 seconds to fill out!**

### Step 3: Click "Submit Feedback"

Done! Your data is now saved and will be included in your next weekly training plan.

## 📝 What to Track

### The Sliders (1-10 scale)

**Overall Feeling** - How you feel in general
- 1 = Terrible, 10 = Great

**Energy Level** - Your energy state
- 1 = Exhausted, 10 = Energized

**Fatigue Level** - How tired you are
- 1 = Fresh, 10 = Very Fatigued

**Soreness Level** - Muscle soreness
- 1 = No Pain, 10 = Very Sore

**Stress Level** - Mental/emotional stress
- 1 = Relaxed, 10 = Very Stressed

**Motivation** - Training motivation
- 1 = Not Motivated, 10 = Very Motivated

**Sleep Quality** - How well you slept
- 1 = Poor, 10 = Excellent

### The Text Boxes (Optional but Recommended)

**Training Notes**
- "10k run felt easy"
- "Struggled on hills today"
- "New PR on 5k split!"

**Injury/Pain Notes**
- "Left knee hurting after yesterday"
- "Hamstring feels much better"
- "Right ankle slight twinge"

**Other Notes**
- "Poor sleep (5 hours)"
- "Stressful day at work"
- "Feeling sick, low energy"

## 💡 Why This Helps

### Before (AI only had numbers):
```
Garmin Data: "Heart rate good, distance up, sleep ok"
AI: "Let's add 2 hard workouts this week!"
You thinking: "But I feel terrible and my knee hurts..."
```

### After (AI has full picture):
```
Garmin Data: "Heart rate good, distance up, sleep ok"
Your Feedback: "Fatigue 8/10, knee pain, high stress"
AI: "Your metrics are good but you need recovery.
     Here's 3 easy sessions and focus on the knee."
```

**The AI prioritizes your experience over pure data.**

## 📅 When to Fill It Out

**Best Practice: Daily**
- Morning with coffee (30 seconds)
- After evening workout
- Before bed

**Minimum: 3x per week**
- Still provides valuable context
- Better than nothing

**Critical Times:**
- When injured or in pain
- After hard workouts
- During high-stress periods
- When feeling unusually good/bad

## 🤖 How It Works with Your AI

### Every Sunday at 9 AM:

1. **n8n queries InfluxDB** for:
   - Your Garmin data (automatic)
   - Your subjective feedback (from this week)

2. **Data sent to Claude AI** with enhanced prompt:
   - "Here's the objective data AND how they reported feeling"
   - "Prioritize any injury/fatigue reports"

3. **Claude analyzes both** to create plan that:
   - Respects your reported limitations
   - Builds on your reported strengths
   - Adjusts for life stress/sleep issues

4. **You get email** with personalized plan

## 📊 Example Entries

### Good Training Day
```
Date: Oct 10
Overall Feeling: 8/10
Energy: 7/10
Fatigue: 3/10
Soreness: 2/10

Training Notes: "Tempo run felt amazing!
                 Could've gone longer. New 5k PR!"
Other Notes: "Great sleep, relaxed weekend"
```

### Recovery Needed Day
```
Date: Oct 11
Overall Feeling: 4/10
Energy: 3/10
Fatigue: 8/10
Soreness: 7/10
Stress: 8/10

Training Notes: "Struggled through easy run,
                 cut it short"
Injury Notes: "Right hamstring very tight"
Other Notes: "Only 5 hours sleep, big work deadline,
              high anxiety"
```

### Coming Back From Injury
```
Date: Oct 12
Overall Feeling: 6/10
Soreness: 4/10
Motivation: 9/10

Injury Notes: "Ankle sprain day 7 - walking
               without limp now! Did gentle
               mobility work."
Training Notes: "Ready to start easy return to running"
```

## 🔄 Updating Your n8n Workflow

To include subjective feedback in your weekly plans:

1. Open your n8n instance
2. Click "Import Workflow"
3. Select: `n8n-workflow-with-subjective-feedback.json`
4. Activate the new workflow
5. (Optional) Deactivate the old one

**That's it!** Next Sunday's plan will include your feedback.

## ✅ Verify It's Working

### Check the Service
```bash
docker compose ps subjective-feedback
```
Should show: `Up`

### Check Recent Entries
After submitting feedback, scroll down on the page to see "Recent Entries" - your submission should appear there.

### Check in InfluxDB
```bash
docker exec influxdb influx -database GarminStats \
  -execute 'SELECT * FROM "SubjectiveFeedback"'
```

## 🆘 Troubleshooting

### Web page won't load
```bash
# Check if service is running
docker compose ps subjective-feedback

# Restart it
docker compose restart subjective-feedback
```

### Submission not working
```bash
# Check logs
docker compose logs subjective-feedback

# Verify InfluxDB is running
docker compose ps influxdb
```

### Can't see recent entries
- Refresh the page
- Check browser console for errors (F12)
- Verify data was submitted successfully

## 📚 Full Documentation

- **[SUBJECTIVE_FEEDBACK_SETUP.md](SUBJECTIVE_FEEDBACK_SETUP.md)** - Complete setup guide
- **[subjective-feedback/README.md](subjective-feedback/README.md)** - Technical documentation
- **[IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md)** - What was built

## 🎉 You're All Set!

Just open **http://localhost:5001** and start logging your daily feedback. Takes 30 seconds a day, makes your AI training plans 10x better.

**The AI can now understand:**
- ✅ When you're injured (even if metrics look OK)
- ✅ When you're overtrained (even if you hit your targets)
- ✅ When you're ready to push harder (feeling great!)
- ✅ When life stress is affecting training
- ✅ When you need extra recovery

Enjoy your smarter, more personalized training plans! 🚀
