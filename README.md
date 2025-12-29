# Garmin Health Analytics with AI-Powered Training Plans

> **Self-hosted Garmin data visualization + Claude AI weekly training plans** - Fork of [garmin-grafana](https://github.com/arpanghosh8453/garmin-grafana) with agentic workflow for personalized training recommendations delivered via email.

[![Docker](https://img.shields.io/badge/Docker-Ready-blue)](https://www.docker.com/)
[![InfluxDB](https://img.shields.io/badge/InfluxDB-1.11-green)](https://www.influxdata.com/)
[![Grafana](https://img.shields.io/badge/Grafana-Latest-orange)](https://grafana.com/)
[![n8n](https://img.shields.io/badge/n8n-Workflow-red)](https://n8n.io/)
[![Claude AI](https://img.shields.io/badge/AI-Claude%20Sonnet%204.5-purple)](https://www.anthropic.com/claude)

---

## 🆕 What This Fork Adds

This fork transforms passive health data visualization into an **intelligent, proactive training assistant**:

### **AI-Powered Weekly Training Plans**
- **Automated Analysis**: n8n workflow analyzes last 7 days of Garmin data every Sunday
- **Claude AI Integration**: Sonnet 4.5 generates personalized training plans based on your metrics
- **Email Delivery**: Plans delivered directly to your inbox - no need to check dashboards
- **Subjective Feedback**: Web interface to log how you *feel* (fatigue, soreness, motivation)
- **Balanced Recommendations**: AI prioritizes subjective feedback over pure metrics for recovery-focused training

### **Subjective Feedback System** (Unique Feature)
- **Web UI**: Simple form at `localhost:5001` to log daily wellness
- **7 Slider Metrics** (1-10 scales):
  - Overall feeling
  - Energy level
  - Fatigue
  - Muscle soreness
  - Stress level
  - Motivation
  - Sleep quality
- **3 Text Fields**: Training notes, injury/pain notes, other observations
- **Stored in InfluxDB**: Same database as Garmin data for unified analysis
- **AI Priority**: Subjective feedback weighted higher than objective metrics for smarter recovery recommendations

### **Complete Self-Hosted Stack**
- All data stays local except Claude API calls (same privacy as using ChatGPT manually)
- Docker Compose orchestrates 5 containers: InfluxDB, Grafana, Garmin fetcher, n8n, subjective feedback
- Works on Linux, macOS, Windows (WSL), Synology, Kubernetes

---

## 📊 System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    GARMIN CONNECT (Cloud)                        │
│                Data syncs from your watch                        │
└──────────────────────┬──────────────────────────────────────────┘
                       │ OAuth 2.0
                       ▼
┌───────────────────────────────────────────────────────────────────┐
│        GARMIN-FETCH-DATA CONTAINER (Every 5 minutes)              │
│  • Pulls health data (HR, sleep, stress, HRV, activities, etc.)  │
│  • Parses FIT files for GPS data                                 │
│  • Stores in InfluxDB                                             │
└────────────┬──────────────────────────────────────────────────────┘
             │
             ▼
┌───────────────────────────────────────────────────────────────────┐
│                    INFLUXDB 1.11 DATABASE                         │
│  • Time-series optimized storage                                 │
│  • Comprehensive metrics: HR, sleep, stress, HRV, etc.           │
│  • Subjective feedback from web form                             │
└─────┬──────────────────────────┬──────────────────────────────────┘
      │                          │
      ▼                          ▼
┌─────────────────┐    ┌─────────────────────────────────────────┐
│   GRAFANA       │    │     N8N WORKFLOW (Sunday 9 AM)          │
│   • Port 3000   │    │  1. Query InfluxDB (past 7 days)        │
│   • Dashboards  │    │  2. Fetch activities, sleep, daily data │
│   • Visualize   │    │  3. Fetch subjective feedback           │
│                 │    │  4. Build Claude prompt with context    │
└─────────────────┘    │  5. Send to Claude API                  │
                       │  6. Parse training plan response         │
      ┌────────────────┤  7. Send HTML email                     │
      │                └─────┬────────────────────────────────────┘
      │                      │ HTTPS POST
      ▼                      ▼
┌──────────────────┐   ┌──────────────────────────────────────┐
│  USER BROWSER    │   │      CLAUDE API (Cloud)              │
│  localhost:5001  │   │  • Analyzes weekly patterns          │
│  • Log feelings  │   │  • Generates 3 personalized goals    │
│  • Daily check-in│   │  • Balances metrics + feelings       │
└──────────────────┘   └──────────┬───────────────────────────┘
                                  │ JSON Response
                                  ▼
                       ┌──────────────────────────────────┐
                       │      EMAIL (SMTP)                │
                       │  • HTML formatted plan           │
                       │  • Delivered Sunday AM           │
                       └──────────────────────────────────┘
```

---

## ✨ Features

### **From Base Project** (garmin-grafana)
- ✅ **Automatic Garmin Data Sync**: Fetches every 5 minutes (configurable)
- ✅ **Comprehensive Metrics**:
  - Heart Rate (resting, intraday, zones)
  - Sleep (stages, SpO2, breathing rate, HRV, movements)
  - Activity GPS (track, pace, altitude, cadence, power)
  - Stress, Body Battery, Calories
  - Steps (daily count, hourly heatmap)
  - VO2 max, race predictions, body composition
- ✅ **Grafana Dashboards**: Pre-built comprehensive dashboard
- ✅ **Historical Backfilling**: Import years of past data
- ✅ **Multi-deployment**: Docker Compose, Kubernetes/Helm, Synology
- ✅ **Multi-user Support**: Separate data for household members

### **New in This Fork**
- 🆕 **n8n Workflow Automation**: Weekly scheduled AI analysis
- 🆕 **Claude AI Integration**: Personalized training plan generation
- 🆕 **Subjective Feedback System**: Web UI to log how you feel
- 🆕 **Email Delivery**: Training plans in your inbox
- 🆕 **Balanced AI Approach**: Prioritizes subjective feedback for recovery

---

## 🚀 Quick Start

### **Prerequisites**
- **Docker** & **Docker Compose** installed ([Installation guide](https://docs.docker.com/engine/install/))
- **Garmin Connect account** with data synced from watch
- **Anthropic API key** for Claude AI ([Get one here](https://console.anthropic.com/))
- **Email account** with SMTP access (Gmail, Outlook, etc.)
- **OS**: Linux, macOS, or Windows with WSL

### **Method 1: Easy Install** (Recommended for Beginners)

```bash
# 1. Clone this fork
cd ~ && git clone https://github.com/saarbyrne/garmin-grafana-n8n.git garmin-grafana
cd garmin-grafana

# 2. Run automated installer
sudo bash ./easy-install.sh
# Follow prompts to enter Garmin email, password, 2FA code
```

The script will:
- Check/install Docker if needed
- Create token storage folders
- Set up Docker Compose stack
- Authenticate with Garmin (handles 2FA)
- Start all 5 containers (InfluxDB, Grafana, Garmin fetcher, n8n, subjective feedback)

### **Method 2: Manual Install** (Advanced Users)

```bash
# 1. Clone repository
git clone https://github.com/saarbyrne/garmin-grafana-n8n.git
cd garmin-grafana-n8n

# 2. Create token storage
mkdir garminconnect-tokens
chown -R 1000:1000 garminconnect-tokens

# 3. Configure Docker Compose
mv compose-example.yml compose.yml
# Edit compose.yml with your settings

# 4. Initial Garmin authentication
docker pull thisisarpanghosh/garmin-fetch-data:latest
docker compose run --rm garmin-fetch-data
# Enter Garmin email, password, 2FA code

# 5. Update Grafana dashboard variable
sed -i 's/\${DS_GARMIN_STATS}/garmin_influxdb/g' Grafana_Dashboard/Garmin-Grafana-Dashboard.json

# 6. Start all services
docker compose up -d

# 7. Verify with logs
docker compose logs --follow
```

### **Post-Installation Setup**

#### **1. Access Grafana Dashboard**
```bash
# Open browser to http://localhost:3000
# Login: admin / admin (change on first login)
# Navigate to Dashboards → Garmin-Stats
```

#### **2. Configure n8n Workflow** (For AI Training Plans)

```bash
# 2.1. Set up environment variables
cd n8n-agent/
cp .env.example .env
# Edit .env with your keys:
#   ANTHROPIC_API_KEY=sk-ant-api03-...
#   EMAIL_SMTP_HOST=smtp.gmail.com
#   EMAIL_SMTP_USER=your_email@gmail.com
#   EMAIL_SMTP_PASSWORD=your_app_password

# 2.2. Access n8n
# Open http://localhost:5678
# Login: admin / admin

# 2.3. Import workflow
# Settings → Import from File → n8n-workflow-with-subjective-feedback.json
# Click "Activate" to enable weekly Sunday 9 AM runs
```

#### **3. Test Subjective Feedback**
```bash
# Open browser to http://localhost:5001
# Fill out wellness form
# Submit and verify data appears in "Recent Entries"

# Verify in InfluxDB:
docker exec influxdb influx -database GarminStats \
  -execute 'SELECT * FROM "SubjectiveFeedback" LIMIT 5'
```

#### **4. Historical Data Backfill** (Optional)
```bash
# Import past data (rate-limited to 5s per day)
docker compose run --rm \
  -e MANUAL_START_DATE=2024-01-01 \
  -e MANUAL_END_DATE=2024-12-31 \
  garmin-fetch-data

# This can run for hours/days depending on date range
# Takes ~2-5 hours for 1 year of data
```

---

## 📁 Project Structure

```
garmin-grafana-n8n/
├── compose.yml                      # Docker orchestration (5 containers)
├── easy-install.sh                  # Automated setup script
├── pyproject.toml                   # Python dependencies
├── uv.lock                          # Locked dependency versions
│
├── src/garmin_grafana/              # Main Python application
│   ├── garmin_fetch.py              # Garmin API client
│   ├── influxdb_writer.py           # InfluxDB integration
│   └── influxdb_exporter.py         # CSV export utility
│
├── Grafana_Dashboard/               # Grafana configuration
│   ├── Garmin-Grafana-Dashboard.json  # Pre-built dashboard
│   └── influxdb.yaml                # Auto-provisioned datasource
│
├── n8n-agent/                       # AI workflow configuration
│   ├── .env.example                 # Environment template
│   ├── n8n-workflow-with-subjective-feedback.json  # n8n workflow
│   ├── README.md                    # Setup guide
│   └── docs/                        # Detailed documentation
│
├── subjective-feedback/             # Web form application
│   ├── app.py                       # Flask web server
│   ├── Dockerfile                   # Container config
│   ├── requirements.txt             # Python dependencies
│   └── README.md                    # Usage guide
│
├── supabase/                        # (Unused legacy, can ignore)
├── Documents/                       # Additional docs
├── README.md                        # This file
├── IMPLEMENTATION_SUMMARY.md        # Technical architecture
├── PORTFOLIO_NARRATIVE.md           # Personal story
├── SUBJECTIVE_FEEDBACK_SETUP.md     # Subjective feedback guide
├── DEPLOYMENT_GUIDE.md              # Deployment instructions
└── LICENSE                          # MIT License
```

---

## 🔧 Configuration

### **Required Environment Variables**

#### **For Garmin Data Fetcher:**
```bash
# InfluxDB connection
INFLUXDB_HOST=influxdb
INFLUXDB_PORT=8086
INFLUXDB_USERNAME=influxdb_user
INFLUXDB_PASSWORD=influxdb_secret_password
INFLUXDB_DATABASE=GarminStats

# Garmin credentials (optional, can enter at runtime)
GARMINCONNECT_EMAIL=your_email@example.com
GARMINCONNECT_BASE64_PASSWORD=base64_encoded_password
GARMINCONNECT_IS_CN=False  # True for mainland China accounts

# Advanced options
UPDATE_INTERVAL_SECONDS=300  # 5 minutes
FETCH_SELECTION=daily_avg,sleep,steps,heartrate,stress,breathing,hrv,vo2,activity
KEEP_FIT_FILES=False
USER_TIMEZONE=  # e.g., "Europe/Budapest" (auto-detected if empty)
```

#### **For n8n Workflow (AI Training Plans):**
```bash
# Anthropic AI
ANTHROPIC_API_KEY=sk-ant-api03-your-key-here

# Email delivery
EMAIL_SMTP_HOST=smtp.gmail.com
EMAIL_SMTP_USER=your_email@gmail.com
EMAIL_SMTP_PASSWORD=your_app_password  # Use app password, not account password

# Workflow configuration
FETCH_DAYS=7
FITNESS_LEVEL=intermediate  # beginner, intermediate, advanced
FITNESS_GOALS=endurance,speed
```

#### **For Subjective Feedback:**
```bash
INFLUXDB_HOST=influxdb
INFLUXDB_PORT=8086
INFLUXDB_USERNAME=influxdb_user
INFLUXDB_PASSWORD=influxdb_secret_password
INFLUXDB_DATABASE=GarminStats
```

See `.env.example` files in each directory for complete configurations.

---

## 📖 How It Works

### **Daily Workflow** (Automatic)
1. **Garmin Watch Syncs** → Data uploads to Garmin Connect (background)
2. **Fetch Data** → Every 5 minutes, garmin-fetch-data pulls new data
3. **Store in InfluxDB** → Metrics saved to local time-series database
4. **Visualize in Grafana** → Dashboard updates automatically

### **Weekly AI Analysis** (Automated, Sunday 9 AM)
1. **n8n Triggers** → Scheduled workflow runs every Sunday at 9 AM
2. **Query InfluxDB** → Fetches past 7 days of:
   - Activities (workouts, GPS data)
   - Sleep data (stages, HRV, SpO2)
   - Daily summaries (steps, calories, HR, stress)
   - Subjective feedback (how you felt each day)
3. **Build Context** → Merges objective + subjective data
4. **Call Claude AI** → Sends comprehensive prompt to Sonnet 4.5
5. **Generate Plan** → AI analyzes patterns and creates 3 personalized training goals
6. **Email Delivery** → HTML-formatted plan sent to your inbox

### **Manual Workflow** (Optional)
1. **Log Daily Feelings** → Visit `localhost:5001`, fill form (30 seconds)
2. **Review Dashboard** → Check Grafana for trends
3. **Export Data** → Generate CSV for external analysis
4. **Customize Workflow** → Edit n8n workflow in visual editor

---

## 💡 Use Cases

### **1. Injury Recovery** (Original Motivation)
- Track objective metrics (HR, sleep) + subjective pain levels
- AI generates conservative training plans adapted to recovery progress
- Medical staff can review email reports
- **Example**: Achilles surgery recovery tracking with gradual load increases

### **2. Marathon Training**
- Import 1 year of historical data
- Analyze VO2 max and training load trends
- AI progressively builds volume based on patterns
- Subjective fatigue prevents overtraining (AI suggests recovery week)
- Export CSVs for coach review

### **3. Health Monitoring**
- Focus on sleep quality and stress management
- Identify patterns (poor sleep after high-stress days)
- AI recommendations prioritize stress reduction
- Share dashboard with doctor for consultations

### **4. Multi-Athlete Household**
- Separate garmin-fetch-data container per person
- Shared Grafana with user-filtered dashboards
- Individual n8n workflows for personalized training plans

---

## 🛠️ Advanced Topics

### **Historical Data Backfilling**
```bash
# Import specific date range (rate-limited to 5s per day)
docker compose run --rm \
  -e MANUAL_START_DATE=2024-01-01 \
  -e MANUAL_END_DATE=2024-12-31 \
  garmin-fetch-data

# Import last 30 days
docker compose run --rm \
  -e MANUAL_START_DATE=$(date -d '30 days ago' +%Y-%m-%d) \
  garmin-fetch-data

# Note: Intraday data older than 6 months may be in Garmin's cold storage
# Daily averages are always available regardless of age
```

### **Export Data to CSV**
```bash
# Method 1: Export from InfluxDB (all measurements)
docker exec garmin-fetch-data uv run /app/garmin_grafana/influxdb_exporter.py --last-n-days=30

# Copy exported ZIP to host
docker cp garmin-fetch-data:/tmp/GarminStats_Export_XYZ.zip ./

# Method 2: Export from Grafana panels (native CSV export)
# Click panel → Inspect → Data → Download CSV
```

### **Backup InfluxDB Database**
```bash
#!/bin/bash
TIMESTAMP=$(date +%F_%H-%M)
BACKUP_DIR="./influxdb_backups/$TIMESTAMP"
mkdir -p "$BACKUP_DIR"
docker exec influxdb influxd backup -portable -db GarminStats /tmp/influxdb_backup
docker cp influxdb:/tmp/influxdb_backup "$BACKUP_DIR"
docker exec influxdb rm -r "/tmp/influxdb_backup"
echo "Backup saved to $BACKUP_DIR"
```

### **Update to New Versions**
```bash
cd ~/garmin-grafana
docker compose pull        # Pull latest images
docker compose down        # Stop containers
docker compose up -d       # Start with new versions
docker compose logs --follow  # Verify success
```

### **OAuth Token Renewal** (Yearly)
```bash
# Tokens valid for ~1 year, then need manual renewal
docker compose down
docker compose run --rm garmin-fetch-data
# Re-enter Garmin email, password, 2FA code
docker compose up -d
```

### **Multi-User Setup**
See [Discussion #96](https://github.com/arpanghosh8453/garmin-grafana/discussions/96) for detailed guide on:
- Running multiple garmin-fetch-data containers
- Separate InfluxDB databases per user
- Shared Grafana with filtered dashboards
- Individual n8n workflows

---

## 🧪 Troubleshooting

### **Common Issues**

#### **1. "429 Client Error" (Rate Limited)**
- **Cause**: Too many login attempts from same IP
- **Solution**:
  - Wait 24 hours
  - Switch to different WiFi network
  - Use mobile hotspot for initial login
  - See [Discussion #60](https://github.com/matin/garth/discussions/60)

#### **2. "401 Client Error" (Authentication Failed)**
- **Cause**: Incorrect credentials or VPN blocking
- **Solutions**:
  - Verify Garmin email/password are correct
  - If using ENV variables, password must be Base64 encoded
  - Disconnect from VPN during initial setup
  - Try different network (mobile hotspot)

#### **3. Permission Errors**
```bash
# Fix garminconnect-tokens folder permissions
chmod -R 777 garminconnect-tokens

# Or change ownership to Docker user (uid 1000)
chown -R 1000:1000 garminconnect-tokens

# Or run container as root (add to compose.yml)
user: root
```

#### **4. Missing Activity GPS Data**
- Ensure an activity is selected in "Activity with GPS" dropdown (top-left of dashboard)
- Go to Dashboard Variables → verify datasource is correct
- Query should be: `SHOW TAG VALUES FROM "ActivityGPS" WITH KEY = "ActivitySelector" WHERE $timeFilter`

#### **5. Missing Battery Levels**
- Garmin Connect doesn't sync watch battery automatically
- Solution: Install [HomeAssistant](https://www.home-assistant.io/) + [GarminHomeAssistant](https://github.com/house-of-abbey/GarminHomeAssistant)
- See "Collecting periodic watch battery levels" section in original README

#### **6. n8n Workflow Not Running**
```bash
# Check n8n logs
docker compose logs n8n

# Verify workflow is activated
# Open http://localhost:5678 → Workflows → Check "Active" toggle

# Test manually
# Open workflow → Click "Execute Workflow" button

# Check environment variables
cat n8n-agent/.env
```

#### **7. Subjective Feedback Not Saving**
```bash
# Check Flask app logs
docker compose logs subjective-feedback

# Verify InfluxDB connection
docker exec influxdb influx -database GarminStats \
  -execute 'SHOW MEASUREMENTS'
# Should show "SubjectiveFeedback" measurement

# Test form submission
# Open localhost:5001 → Submit test entry
```

### **Getting Help**
- **Documentation**: See [n8n-agent/README.md](./n8n-agent/README.md), [IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md)
- **Original Project Issues**: [garmin-grafana/issues](https://github.com/arpanghosh8453/garmin-grafana/issues)
- **Fork-Specific Issues**: Open issue on this repository
- **AI Assistance**: Paste error messages into ChatGPT/Claude for debugging help

---

## 📊 Tech Stack

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Data Fetcher** | Python 3.13 + garminconnect | Pulls data from Garmin API |
| **Database** | InfluxDB 1.11 | Time-series storage |
| **Visualization** | Grafana (latest) | Dashboards and analytics |
| **Workflow** | n8n (latest) | Weekly automation |
| **AI** | Claude Sonnet 4.5 (Anthropic) | Training plan generation |
| **Web Form** | Flask 3.0 (Python 3.11) | Subjective feedback UI |
| **Deployment** | Docker + Docker Compose | Container orchestration |
| **Authentication** | OAuth 2.0 (Garth library) | Garmin SSO |

### **Key Python Libraries**
- `garminconnect` 0.2.26 - Garmin API wrapper
- `garth` - OAuth authentication
- `influxdb` 5.3.2 - InfluxDB client (1.x)
- `influxdb3-python` 0.12.0 - InfluxDB client (3.x)
- `fitparse` 1.2.0 - FIT file parsing
- `pandas` 2.2.3 - Data manipulation

---

## 💰 Cost Estimate

### **For 10 Active Users (Monthly)**

| Service | Cost | Notes |
|---------|------|-------|
| **Anthropic Claude API** | $5-15 | ~4-12 API calls/user/month (weekly plans) |
| **Email (Gmail)** | $0 | Free via SMTP |
| **Docker Hosting** | $0-50 | Self-hosted or cloud VPS |
| **InfluxDB Storage** | Included | ~500MB/user/year |
| **Grafana** | $0 | Open source |
| **n8n** | $0 | Open source |
| **Total** | **$5-65/month** | Mostly Claude API costs |

### **Single User Breakdown**
- **Claude API**: $0.50-1.50/month (4 weekly analysis calls)
- **Self-hosting**: Free if running on existing hardware
- **Cloud VPS**: $5-10/month (DigitalOcean, Linode, etc.)

---

## 🤝 Contributing

This is a fork of [arpanghosh8453/garmin-grafana](https://github.com/arpanghosh8453/garmin-grafana). Contributions welcome!

### **How to Contribute**
1. Fork this repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

### **Areas for Improvement**
- Additional AI providers (OpenAI, local LLMs)
- WhatsApp integration for training plans
- Mobile app for subjective feedback
- More pre-built Grafana dashboards
- Integration with training platforms (Strava, TrainingPeaks)

See [.github/CONTRIBUTING.md](./.github/CONTRIBUTING.md) for detailed guidelines.

---

## 📄 License

MIT License - See [LICENSE](./LICENSE) file.

**Original Project**: [garmin-grafana](https://github.com/arpanghosh8453/garmin-grafana) by [arpanghosh8453](https://github.com/arpanghosh8453)

---

## 🙏 Credits & Acknowledgments

### **This Fork**
Built by combining:
- Original garmin-grafana project
- n8n workflow automation
- Claude AI integration
- Custom subjective feedback system

**Motivation**: Created during Achilles surgery recovery to balance objective biometric data with subjective recovery feelings for smarter training recommendations.

### **Base Project Credits**
Original [garmin-grafana](https://github.com/arpanghosh8453/garmin-grafana) made possible by:
- Community funding via [r/garmin subreddit](https://www.reddit.com/r/Garmin/)
- [cyberjunky/python-garminconnect](https://github.com/cyberjunky/python-garminconnect) - Garmin API wrapper
- [matin/garth](https://github.com/matin/garth) - OAuth authentication library

---

## ⭐ Show Your Support

If you find this project helpful:

**Star this repository** to show support and spread the word!

**Support the original project**:
- ⭐ Star [arpanghosh8453/garmin-grafana](https://github.com/arpanghosh8453/garmin-grafana)
- ☕ [Buy the original author a coffee](https://ko-fi.com/A0A84F3DP)

**Support this fork**:
- Share your training plan success stories
- Contribute features and improvements
- Help others in Issues/Discussions

---

## 📚 Additional Documentation

- **[IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md)** - Complete technical architecture
- **[PORTFOLIO_NARRATIVE.md](./PORTFOLIO_NARRATIVE.md)** - Personal story and design philosophy
- **[SUBJECTIVE_FEEDBACK_SETUP.md](./SUBJECTIVE_FEEDBACK_SETUP.md)** - Detailed subjective feedback guide
- **[DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)** - Production deployment instructions
- **[n8n-agent/README.md](./n8n-agent/README.md)** - Complete n8n setup guide
- **[subjective-feedback/README.md](./subjective-feedback/README.md)** - Flask app documentation

---

## 🎯 Roadmap

### **Completed**
- ✅ Base Garmin data fetching
- ✅ Grafana dashboards
- ✅ n8n workflow integration
- ✅ Claude AI training plans
- ✅ Subjective feedback system
- ✅ Email delivery
- ✅ Docker Compose orchestration

### **In Progress**
- ⚠️ WhatsApp integration for training plan delivery
- ⚠️ Mobile-friendly subjective feedback form
- ⚠️ Additional AI providers (OpenAI, local LLMs)

### **Future Plans**
- 📋 Training plan history tracking
- 📋 Goal achievement analytics
- 📋 Integration with Strava, TrainingPeaks
- 📋 Comparative analysis (week-over-week, month-over-month)
- 📋 Custom AI prompts per user

---

## 📞 Support & Community

- **Issues**: [Open an issue](https://github.com/saarbyrne/garmin-grafana-n8n/issues) for bugs or questions
- **Discussions**: Share your training plans and results
- **Original Project**: [garmin-grafana issues](https://github.com/arpanghosh8453/garmin-grafana/issues)

---

**Built with ❤️ for athletes recovering from injury and anyone seeking data-driven training insights**

[Original Project](https://github.com/arpanghosh8453/garmin-grafana) • [Technical Docs](./IMPLEMENTATION_SUMMARY.md) • [Setup Guide](./n8n-agent/README.md)
