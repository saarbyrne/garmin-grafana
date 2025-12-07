# Garmin Workout Review Agent - Implementation Guide

## Context
I have a working setup with:
- n8n running in Docker at http://localhost:5678 with persistent storage
- A fork of garmin-grafana (https://github.com/saarbyrne/garmin-grafana) that successfully fetches Garmin Connect data
- The existing garmin-grafana setup uses OAuth authentication to fetch workout data from Garmin Connect API

## Goal
Create an automated weekly workflow that:
1. Fetches my past 7 days of Garmin data (workouts, sleep, recovery metrics)
2. Sends this data to Claude API for analysis
3. Receives a personalized weekly report with workout analysis and a plan for the next week
4. Delivers the report via email
5. Runs automatically every Sunday at 9 AM

## Technical Requirements

### Phase 1: Extract Garmin Authentication
**Task:** Help me extract the Garmin Connect API authentication mechanism from the existing garmin-grafana codebase.

**What I need:**
1. Identify where and how the garmin-grafana project authenticates with Garmin Connect
2. Extract the authentication code into a reusable format for n8n
3. Document what credentials/tokens I need to store as environment variables
4. Create a test script to verify Garmin authentication works independently

**Deliverable:** 
- A standalone authentication module/script
- Documentation of required environment variables
- Test script to verify connection

### Phase 2: Create n8n Workflow Structure
**Task:** Build an n8n workflow that orchestrates the entire process.

**Workflow nodes needed:**
1. **Schedule Trigger** - Runs every Sunday at 9:00 AM
2. **Authentication Node** - Gets Garmin credentials from environment variables
3. **Date Calculator** - Calculates the past 7 days date range
4. **Fetch Activities** - HTTP request to Garmin Connect API for workouts
5. **Fetch Sleep Data** - HTTP request for sleep metrics
6. **Fetch Daily Summaries** - HTTP request for steps, stress, body battery, etc.
7. **Data Transformer** - Cleans and structures all data into a format suitable for Claude
8. **Build Claude Prompt** - Creates a detailed prompt with all the data
9. **Call Claude API** - Sends prompt to Claude Sonnet 4.5
10. **Parse Response** - Extracts Claude's analysis
11. **Format Report** - Creates HTML email format
12. **Send Email** - Delivers the report
13. **Error Handler** - Catches and reports any failures

**What I need from you:**
- The exact n8n workflow as an importable JSON file
- Each node configured with the correct settings
- Comments/documentation for each node explaining what it does
- Placeholder values clearly marked where I need to add my credentials

**Deliverable:**
- `n8n-workflow.json` file ready to import
- `WORKFLOW_GUIDE.md` explaining each node

### Phase 3: Garmin API Integration
**Task:** Configure the HTTP request nodes to fetch data from Garmin Connect API.

**Endpoints needed (based on garmin-grafana):**
1. **Activities:** `https://connect.garmin.com/activitylist-service/activities/search/activities`
2. **Sleep:** `https://connect.garmin.com/wellness-service/wellness/dailySleepData/{userId}`
3. **Daily Summary:** `https://connect.garmin.com/usersummary-service/usersummary/daily/{userId}`

**What I need:**
- Exact HTTP request configurations for each endpoint
- Required headers and authentication method
- Query parameters for date filtering
- Example responses so I know what data structure to expect
- Error handling for failed requests

**Deliverable:**
- Documented API calls with all parameters
- Example request/response for each endpoint
- Troubleshooting guide for common authentication issues

### Phase 4: Data Transformation Logic
**Task:** Create JavaScript code that transforms raw Garmin data into a structured format for Claude.

**Data to extract and structure:**
From Activities:
- Activity type (run, bike, swim, etc.)
- Date and time
- Duration (in minutes)
- Distance (in km)
- Average/max heart rate
- Calories burned
- Pace/speed
- Elevation gain

From Sleep:
- Sleep duration (hours)
- Sleep quality score
- Deep/light/REM sleep breakdown
- Sleep start/end times

From Daily Summaries:
- Steps
- Stress level
- Body battery
- Active calories
- Resting heart rate

**What I need:**
- JavaScript code that safely parses and transforms this data
- Handles missing or null values gracefully
- Calculates useful aggregates (total distance, average sleep, etc.)
- Returns clean JSON structure

**Deliverable:**
- `transform-garmin-data.js` with complete transformation logic
- Example input/output showing the data structure

### Phase 5: Claude Prompt Engineering
**Task:** Create an effective system prompt for Claude that produces useful workout analysis and planning.

**Prompt should include:**
- Role definition (fitness coach/analyst)
- User profile (fitness level, goals, preferences) - templated so I can customize
- Past week's data (all the structured Garmin data)
- Specific instructions for analysis:
  - Assess training load and recovery
  - Identify patterns (consistency, rest days, intensity distribution)
  - Highlight achievements and concerns
  - Consider recovery metrics when planning
- Output format requirements:
  - Weekly summary (2-3 paragraphs)
  - Key metrics (structured bullet points)
  - Next week's detailed plan (day-by-day workouts)
  - Specific recommendations

**What I need:**
- Complete prompt template
- Variables clearly marked for dynamic data insertion
- Examples of what good output looks like
- Guidance on how to customize for my goals

**Deliverable:**
- `claude-prompt-template.txt` with full prompt
- `PROMPT_CUSTOMIZATION.md` guide for adapting it to my needs

### Phase 6: Claude API Integration
**Task:** Configure the HTTP request node to call Claude API correctly.

**Requirements:**
- Endpoint: `https://api.anthropic.com/v1/messages`
- Model: `claude-sonnet-4-20250514`
- Max tokens: 4000
- Proper header configuration
- Error handling for rate limits or API failures

**What I need:**
- Complete HTTP request configuration
- Environment variable setup for API key
- Response parsing logic
- Cost estimation per run

**Deliverable:**
- Documented Claude API configuration
- Error handling examples
- `CLAUDE_API_SETUP.md`

### Phase 7: Report Formatting & Delivery
**Task:** Create an attractive HTML email template and configure email delivery.

**Requirements:**
- Professional HTML email template
- Responsive design (works on mobile)
- Includes all sections from Claude's response
- Proper formatting of lists, metrics, workout plans
- Email configuration for SMTP delivery

**What I need:**
- HTML email template
- Email node configuration for common providers (Gmail, Outlook)
- Alternative output options (save to file, Notion, Slack)

**Deliverable:**
- `email-template.html`
- Email node configuration guide
- Alternative delivery options documented

### Phase 8: Testing & Deployment
**Task:** Create a testing strategy and deployment checklist.

**What I need:**
1. Manual testing guide - how to test each node independently
2. Test data files - mock Garmin responses for testing without API calls
3. End-to-end test procedure
4. Troubleshooting guide for common issues
5. Monitoring suggestions (how to know if it's working weekly)

**Deliverable:**
- `TESTING_GUIDE.md`
- Mock data files
- Troubleshooting checklist

## Project Structure
Please organize all deliverables in this structure:
garmin-grafana/
├── n8n-agent/
│   ├── workflow/
│   │   ├── n8n-workflow.json
│   │   └── WORKFLOW_GUIDE.md
│   ├── scripts/
│   │   ├── garmin-auth.js
│   │   ├── transform-garmin-data.js
│   │   └── test-garmin-connection.js
│   ├── templates/
│   │   ├── claude-prompt-template.txt
│   │   ├── email-template.html
│   │   └── example-response.json
│   ├── docs/
│   │   ├── SETUP_GUIDE.md
│   │   ├── API_DOCUMENTATION.md
│   │   ├── PROMPT_CUSTOMIZATION.md
│   │   ├── CLAUDE_API_SETUP.md
│   │   └── TESTING_GUIDE.md
│   ├── test-data/
│   │   ├── mock-activities.json
│   │   ├── mock-sleep.json
│   │   └── mock-daily-summary.json
│   ├── .env.example
│   └── README.md

## Environment Variables Needed
Create a `.env.example` file with all required variables:
- Garmin Connect credentials
- Anthropic API key
- Email SMTP settings
- Any other secrets

## Success Criteria
The project is complete when:
1. ✅ I can import the n8n workflow successfully
2. ✅ I can add my credentials and test each node independently
3. ✅ The workflow fetches real data from my Garmin account
4. ✅ Claude generates a useful, personalized report
5. ✅ I receive the report via email
6. ✅ The workflow runs automatically every Sunday
7. ✅ I understand how to modify the prompt or workflow for my needs

## My Background
- I'm a designer, not an engineer
- I have basic understanding of APIs and JSON
- I'm comfortable following clear instructions
- I need explanations for technical decisions
- I prefer working examples over theory

## Deliverables Priority
Please help me build this in phases, delivering working code at each step that I can test before moving to the next phase. Start with Phase 1 (authentication) and we'll work through each phase sequentially.

Begin by analyzing the existing garmin-grafana codebase and help me extract the authentication mechanism.