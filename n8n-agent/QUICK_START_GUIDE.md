# 🚀 Quick Start Guide - Fixed n8n Workflow

## ⚡ Super Quick Setup (5 Minutes)

### 1. Import Workflow
```bash
# Open n8n
http://localhost:5678

# Click: Workflows → Import from File
# Select: n8n-agent/workflow/n8n-workflow-FIXED.json
```

### 2. Add Credentials

**Claude API:**
- Node: "Call Claude API"
- Click "Credentials" → "Create New"
- Type: Anthropic API
- API Key: Get from https://console.anthropic.com/

**Email (SMTP):**
- Node: "Send Email"
- Click "Credentials" → "Create New"
- Type: SMTP
- For Gmail:
  - Host: `smtp.gmail.com`
  - Port: `465`
  - User: `your_email@gmail.com`
  - Password: [App Password](https://support.google.com/accounts/answer/185833)

### 3. Update Email Addresses

In "Send Email" node, change:
- `From Email`: your_email@gmail.com
- `To Email`: your_email@gmail.com

### 4. Test It!

Click **"Execute Workflow"** button → Check your email! 📧

### 5. Activate Schedule

Toggle **"Active"** switch (top right) → Done! 🎉

---

## ✅ What's Fixed

| Issue | Old | New |
|-------|-----|-----|
| Multiple emails | 3 emails ❌ | 1 email ✅ |
| Empty data | No data ❌ | Full data ✅ |
| Complexity | 15 nodes | 10 nodes |
| Token expiry | Breaks every year | Never breaks |

---

## 🔧 Common Issues

### "No data returned from InfluxDB"

Check if data exists:
```bash
docker exec influxdb influx -database GarminStats -execute "SELECT COUNT(*) FROM ActivitySummary"
```

### "Email not sending"

For Gmail, you MUST use an [App Password](https://support.google.com/accounts/answer/185833), not your regular password.

### "Still getting 3 emails"

**Deactivate the old workflow!**
- Go to Workflows
- Find old "Garmin Weekly Workout Review & Training Plan v2"
- Toggle **Active** to OFF

---

## 📅 Change Schedule

Default: Every Sunday at 9 AM

To change, edit "Schedule: Every Sunday 9AM" node:

- Daily 8 AM: `0 8 * * *`
- Twice weekly (Mon/Fri): `0 9 * * 1,5`
- Every 3 days: `0 9 */3 * *`

---

## 💰 Cost

~**$0.05 per report** = **$0.20/month**

Much cheaper than old version!

---

## 🆘 Still Having Issues?

1. Check n8n execution logs (click on failed nodes)
2. Verify containers running: `docker ps | grep -E "influxdb|n8n"`
3. Test InfluxDB connection: `docker exec n8n ping influxdb`
4. Read full guide: `SETUP_INSTRUCTIONS_FIXED.md`

---

## 🎯 That's It!

Your AI-powered weekly training reports will arrive every Sunday at 9 AM with:
- Full week activity summary
- Sleep quality analysis
- Body battery & recovery insights
- Personalized training plan for next week

All automatically, using YOUR data from InfluxDB! 🏃‍♂️📊🤖
