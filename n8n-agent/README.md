# n8n Garmin Workout Review Agent

An automated weekly workflow that analyzes your Garmin workout data using Claude AI and sends you personalized training insights and plans.

## 🎯 What This Does

Every Sunday at 9 AM, this workflow:
1. 📊 Fetches your past 7 days of Garmin data (workouts, sleep, recovery)
2. 🤖 Sends data to Claude API for intelligent analysis
3. 📝 Receives personalized workout analysis & next week's training plan
4. 📧 Emails you the complete report

## ✨ Features

- **Reuses existing Garmin authentication** - No need to set up new OAuth
- **Comprehensive data collection** - Activities, sleep, body battery, stress, HRV
- **AI-powered insights** - Claude Sonnet 4.5 analyzes patterns and recovery
- **Personalized planning** - Training recommendations based on your metrics
- **Fully automated** - Set it and forget it, runs every Sunday
- **Customizable** - Adjust prompts, data selection, and schedule

## 📋 Prerequisites

Before starting, you need:

- ✅ **Working garmin-grafana setup** - You should have already:
  - Installed and run the garmin-fetch-data Docker container
  - Successfully authenticated with Garmin Connect
  - Generated OAuth tokens in `./garminconnect-tokens/` folder

- ✅ **n8n running** - Either:
  - Self-hosted: `docker run -p 5678:5678 n8nio/n8n`
  - Cloud: [n8n.cloud](https://n8n.cloud)

- ✅ **Node.js installed** - For testing authentication (v16+)

- ✅ **Anthropic API key** - Get one at [console.anthropic.com](https://console.anthropic.com/)

- ✅ **Email account** - For sending reports (Gmail, Outlook, etc.)

## 🚀 Quick Start

### Step 1: Verify Garmin Authentication

```bash
# Navigate to the project
cd garmin-grafana/n8n-agent/scripts/

# Install dependencies (if needed)
npm install

# Test your existing Garmin authentication
node test-garmin-connection.js
```

You should see:
```
✓ ALL TESTS PASSED!
Your authentication is working correctly.
```

### Step 2: Configure Environment Variables

```bash
# Copy the example environment file
cd ../
cp .env.example .env

# Edit with your values
nano .env  # or use any text editor
```

**Required variables**:
```bash
GARMIN_TOKEN_DIR=./garminconnect-tokens
ANTHROPIC_API_KEY=sk-ant-api03-your-key-here
EMAIL_SMTP_HOST=smtp.gmail.com
EMAIL_SMTP_USER=your_email@gmail.com
EMAIL_SMTP_PASSWORD=your_app_password
```

### Step 3: Import n8n Workflow

1. Open n8n: `http://localhost:5678`
2. Go to **Workflows** → **Import from File**
3. Select: `n8n-agent/workflow/n8n-workflow.json`
4. Activate the workflow

### Step 4: Test the Workflow

1. Click **Execute Workflow** to run manually
2. Check each node output for errors
3. Verify you receive the email report
4. Let it run automatically every Sunday!

## 📁 Project Structure

```
n8n-agent/
├── workflow/
│   ├── n8n-workflow.json          # Importable n8n workflow
│   └── WORKFLOW_GUIDE.md          # Detailed explanation of each node
├── scripts/
│   ├── garmin-auth.js             # Reusable authentication module
│   ├── test-garmin-connection.js  # Authentication test script
│   └── transform-garmin-data.js   # Data transformation logic
├── templates/
│   ├── claude-prompt-template.txt # AI prompt template
│   ├── email-template.html        # HTML email template
│   └── example-response.json      # Sample Claude response
├── docs/
│   ├── SETUP_GUIDE.md             # Complete setup instructions
│   ├── PHASE_1_AUTHENTICATION.md  # Authentication deep dive
│   ├── API_DOCUMENTATION.md       # Garmin API reference
│   ├── PROMPT_CUSTOMIZATION.md    # How to customize AI prompts
│   ├── CLAUDE_API_SETUP.md        # Claude API configuration
│   └── TESTING_GUIDE.md           # Testing procedures
├── test-data/
│   ├── mock-activities.json       # Sample activity data
│   ├── mock-sleep.json            # Sample sleep data
│   └── mock-daily-summary.json    # Sample daily metrics
├── .env.example                   # Environment variables template
└── README.md                      # This file
```

## 🔐 Security Notes

**⚠️ Important**: Your Garmin authentication tokens grant full access to your account.

**Best practices**:
- ✅ Never commit `.env` or token files to Git
- ✅ Keep n8n instance private (use authentication)
- ✅ Use app-specific passwords for email
- ✅ Store tokens in a secure location
- ✅ Rotate tokens periodically (~1 year expiry)

## 📖 Documentation

### Phase-by-Phase Guides

This project is built in 8 phases. Each has detailed documentation:

1. **Phase 1: Authentication** → [PHASE_1_AUTHENTICATION.md](docs/PHASE_1_AUTHENTICATION.md) ✅ COMPLETE
   - Extract and reuse existing Garmin auth
   - Test authentication works
   - Understand token management

2. **Phase 2: n8n Workflow** → [PHASE_2_WORKFLOW.md](docs/PHASE_2_WORKFLOW.md) ✅ COMPLETE
   - Import workflow JSON
   - Configure each node
   - Set up scheduling
   - **Quick Start**: [QUICK_START.md](QUICK_START.md)

3. **Phase 3: Garmin API Integration** → [Coming in Phase 3]
   - Configure HTTP requests
   - Fetch activities, sleep, daily summaries
   - Handle API errors

4. **Phase 4: Data Transformation** → [Coming in Phase 4]
   - Parse Garmin responses
   - Calculate aggregates
   - Structure data for Claude

5. **Phase 5: Claude Prompts** → [Coming in Phase 5]
   - Craft effective prompts
   - Customize for your goals
   - Get better insights

6. **Phase 6: Claude API** → [Coming in Phase 6]
   - Configure Claude requests
   - Handle responses
   - Manage costs

7. **Phase 7: Email Delivery** → [Coming in Phase 7]
   - HTML email templates
   - SMTP configuration
   - Alternative delivery methods

8. **Phase 8: Testing & Deployment** → [Coming in Phase 8]
   - End-to-end testing
   - Troubleshooting
   - Monitoring

## 🎨 Customization

### Change the Schedule

Default: Every Sunday at 9:00 AM

In n8n workflow, edit the **Schedule Trigger** node:
```
Cron Expression: 0 9 * * 0
Timezone: Your local timezone
```

Examples:
- Daily at 8 AM: `0 8 * * *`
- Every Monday at 6 PM: `0 18 * * 1`
- Twice a week (Mon/Fri): `0 9 * * 1,5`

### Customize the Prompt

Edit `templates/claude-prompt-template.txt` to:
- Change analysis focus
- Add specific fitness goals
- Request different output format
- Include injury considerations

See [PROMPT_CUSTOMIZATION.md](docs/PROMPT_CUSTOMIZATION.md) for examples.

### Change Data Fetched

In `.env`, adjust:
```bash
FETCH_DAYS=7           # How many days of data
FITNESS_LEVEL=intermediate
FITNESS_GOALS=endurance,speed
```

## 💰 Cost Estimation

### Claude API Costs

Based on Sonnet 4.5 pricing (as of Oct 2024):
- Input: $3 per million tokens
- Output: $15 per million tokens

**Weekly estimate**: ~$0.10-0.30 per report
- Input: ~10K tokens (your data + prompt)
- Output: ~2K tokens (analysis + plan)

**Monthly cost**: ~$1-2

### Alternative: Use Claude Code

If you have Claude Pro subscription, you can modify the workflow to use Claude Code instead of API for free reports!

## 🐛 Troubleshooting

### Authentication Issues

```bash
# Test authentication
cd n8n-agent/scripts/
node test-garmin-connection.js

# Re-authenticate if tokens expired
cd ../../
docker compose run --rm garmin-fetch-data
```

### n8n Workflow Errors

1. Check individual node outputs
2. Verify environment variables are set
3. Test API keys work externally
4. Check n8n logs: `docker logs n8n` (if self-hosted)

### Email Not Sending

1. Verify SMTP credentials
2. For Gmail: Use App Password (not regular password)
3. Check spam/junk folder
4. Test SMTP settings with [SMTP tester](https://www.smtper.net/)

### Missing Data

1. Ensure Garmin watch synced recently
2. Check date range (some data may not exist)
3. Verify Garmin API endpoints are accessible
4. Review garmin-fetch-data logs

## 🤝 Contributing

Found an issue or want to improve this? Contributions welcome!

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project extends [garmin-grafana](https://github.com/arpanghosh8453/garmin-grafana), which is open source.

## 🙏 Credits

- **garmin-grafana** by [arpanghosh8453](https://github.com/arpanghosh8453) - Base authentication
- **python-garminconnect** by [cyberjunky](https://github.com/cyberjunky) - Garmin API wrapper
- **garth** by [matin](https://github.com/matin) - OAuth authentication
- **Anthropic** - Claude AI API
- **n8n** - Workflow automation platform

## 🆘 Need Help?

1. **Check documentation**: Start with [PHASE_1_AUTHENTICATION.md](docs/PHASE_1_AUTHENTICATION.md)
2. **Run test scripts**: They provide detailed error messages
3. **Review logs**: Docker and n8n logs show what's failing
4. **Open an issue**: Describe the problem and include error messages

## 🎯 Next Steps

**You're currently on Phase 1**. Once authentication is working:

1. ✅ Verify: `node test-garmin-connection.js` passes
2. ➡️ Move to Phase 2: Building the n8n workflow
3. ➡️ Then Phase 3: Garmin API integration
4. ➡️ Continue through Phase 8: Testing & deployment

Each phase builds on the previous one. Take your time and test thoroughly at each step! 🚀
