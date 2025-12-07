# Garmin Connect API Documentation

Complete reference for Garmin Connect API endpoints used in the n8n workflow.

---

## Base URL

```
https://connect.garmin.com/modern/proxy
```

**Important**: Most endpoints require the `/modern/proxy` prefix before the service path.

## Authentication

All requests require Bearer token authentication:

```http
Authorization: Bearer {access_token}
User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36
Accept: application/json
```

Get the access token using the `garmin-auth.js` module:

```javascript
const GarminAuth = require('./garmin-auth.js');
const auth = new GarminAuth();
auth.loadTokens();
const headers = auth.getAuthHeaders();
```

---

## 🧑 User Profile Endpoints

### Get User Profile

Retrieve basic user information.

**Endpoint**: `/modern/proxy/userprofile-service/userprofile`

**Method**: `GET`

**Request**:
```http
GET https://connect.garmin.com/modern/proxy/userprofile-service/userprofile
Authorization: Bearer {token}
```

**Response** (200 OK):
```json
{
  "profileId": 12345678,
  "displayName": "John Doe",
  "userName": "john@example.com",
  "locale": "en-US",
  "timeZone": "America/Los_Angeles"
}
```

**Use in n8n**: Extract userId for other API calls

---

## 🏃 Activity Endpoints

### Search Activities

Fetch activities within a date range.

**Endpoint**: `/modern/proxy/activitylist-service/activities/search/activities`

**Method**: `GET`

**Query Parameters**:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `startDate` | string | Yes | Start date (YYYY-MM-DD) |
| `endDate` | string | Yes | End date (YYYY-MM-DD) |
| `start` | integer | No | Pagination offset (default: 0) |
| `limit` | integer | No | Results per page (default: 20, max: 100) |

**Request**:
```http
GET https://connect.garmin.com/modern/proxy/activitylist-service/activities/search/activities?startDate=2025-10-01&endDate=2025-10-08&limit=50
Authorization: Bearer {token}
```

**Response** (200 OK):
```json
[
  {
    "activityId": 17654321098,
    "activityName": "Morning Run",
    "activityType": {
      "typeId": 1,
      "typeKey": "running"
    },
    "startTimeLocal": "2025-10-08 07:30:00",
    "startTimeGMT": "2025-10-08 14:30:00",
    "distance": 7500.5,
    "duration": 2700.0,
    "elapsedDuration": 2730.0,
    "movingDuration": 2700.0,
    "averageSpeed": 2.778,
    "maxSpeed": 4.167,
    "calories": 450,
    "averageHR": 152,
    "maxHR": 178,
    "averageRunningCadenceInStepsPerMinute": 168.0,
    "elevationGain": 85.0,
    "elevationLoss": 82.0,
    "locationName": "San Francisco, CA",
    "hasPolyline": true
  }
]
```

**Key Fields**:
- `activityId`: Unique identifier
- `activityType.typeKey`: Activity type (running, cycling, swimming, etc.)
- `distance`: In meters
- `duration`: In seconds (active time)
- `elapsedDuration`: In seconds (total time including pauses)
- `averageSpeed`: In m/s (multiply by 3.6 for km/h)
- Heart rate in BPM

**Activity Types**:
- `running`, `cycling`, `swimming`, `walking`
- `strength_training`, `yoga`, `hiking`
- `indoor_cycling`, `treadmill_running`
- Many more...

**Use in n8n**: Loop through results to extract workout data

---

## 😴 Sleep Endpoints

### Get Daily Sleep Data

Fetch sleep metrics for a specific date.

**Endpoint**: `/wellness-service/wellness/dailySleepData/{userId}`

**Method**: `GET`

**Path Parameters**:
- `userId`: User profile ID from `/userprofile`

**Query Parameters**:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `date` | string | Yes | Date (YYYY-MM-DD) |

**Request**:
```http
GET https://connect.garmin.com/wellness-service/wellness/dailySleepData/12345678?date=2025-10-08
Authorization: Bearer {token}
```

**Response** (200 OK):
```json
{
  "dailySleepDTO": {
    "id": 98765432,
    "calendarDate": "2025-10-08",
    "sleepTimeSeconds": 28800,
    "deepSleepSeconds": 7200,
    "lightSleepSeconds": 18000,
    "remSleepSeconds": 3600,
    "awakeSleepSeconds": 1800,
    "sleepStartTimestampGMT": 1728345600000,
    "sleepEndTimestampGMT": 1728374400000,
    "averageSpO2Value": 96.5,
    "lowestSpO2Value": 94.0,
    "highestSpO2Value": 98.0,
    "averageRespirationValue": 14.2,
    "avgSleepStress": 18.5,
    "sleepScores": {
      "overall": {
        "value": 82,
        "qualifierKey": "GOOD"
      }
    }
  },
  "avgOvernightHrv": 42.3,
  "bodyBatteryChange": 65,
  "restingHeartRate": 52
}
```

**Key Fields**:
- Sleep durations in seconds (divide by 3600 for hours)
- SpO2 values in percentage
- Respiration in breaths per minute
- Sleep score (0-100)
- HRV (heart rate variability)
- Body battery change during sleep

**Use in n8n**:
- Calculate total sleep hours
- Extract sleep quality metrics
- Monitor recovery indicators

---

## 📊 Daily Summary Endpoints

### Get User Summary

Fetch daily statistics like steps, stress, body battery.

**Endpoint**: `/usersummary-service/usersummary/daily/{userId}`

**Method**: `GET`

**Path Parameters**:
- `userId`: User profile ID

**Query Parameters**:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `calendarDate` | string | Yes | Date (YYYY-MM-DD) |

**Request**:
```http
GET https://connect.garmin.com/usersummary-service/usersummary/daily/12345678?calendarDate=2025-10-08
Authorization: Bearer {token}
```

**Response** (200 OK):
```json
{
  "calendarDate": "2025-10-08",
  "totalSteps": 12543,
  "totalDistanceMeters": 9234.5,
  "activeKilocalories": 890,
  "bmrKilocalories": 1650,
  "moderateIntensityMinutes": 45,
  "vigorousIntensityMinutes": 22,
  "floorsAscended": 12,
  "minHeartRate": 48,
  "maxHeartRate": 165,
  "restingHeartRate": 52,
  "stressPercentage": {
    "lowStressPercentage": 45,
    "mediumStressPercentage": 35,
    "highStressPercentage": 12,
    "restStressPercentage": 8
  },
  "bodyBatteryHighestValue": 95,
  "bodyBatteryLowestValue": 23,
  "bodyBatteryChargedValue": 72,
  "bodyBatteryDrainedValue": 72
}
```

**Key Fields**:
- Steps and distance for the day
- Calories (active + BMR)
- Activity minutes (moderate/vigorous)
- Heart rate min/max/resting
- Stress breakdown (%)
- Body battery (0-100 scale)

**Use in n8n**:
- Daily activity summary
- Recovery metrics (body battery, stress)
- Compare with workout intensity

---

## 📈 Additional Endpoints (Optional)

### Get HRV Data

Heart Rate Variability metrics.

**Endpoint**: `/wellness-service/wellness/dailyHeartRateVariability`

**Method**: `GET`

**Query**: `?date=YYYY-MM-DD`

**Response**:
```json
{
  "calendarDate": "2025-10-08",
  "weeklyAvg": 42.3,
  "lastNightAvg": 45.1,
  "lastNight5MinHigh": 68.2,
  "hrvReadings": [
    {
      "readingTimeGMT": "2025-10-08T06:45:00.0",
      "hrvValue": 42.0
    }
  ]
}
```

### Get Training Status

Training load and fitness trend.

**Endpoint**: `/metrics-service/metrics/maxmet/latest/{userId}`

**Method**: `GET`

**Response**:
```json
{
  "generic": {
    "vo2MaxPreciseValue": 52.3,
    "fitnessAge": 28
  },
  "trainingStatus": "PRODUCTIVE",
  "trainingStatusKey": "productive",
  "weeklyTrainingLoad": 450
}
```

### Get Body Composition

Weight, BMI, body fat (if using smart scale).

**Endpoint**: `/weight-service/weight/dateRange`

**Method**: `GET`

**Query**: `?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD`

**Response**:
```json
{
  "dailyWeightSummaries": [
    {
      "calendarDate": "2025-10-08",
      "allWeightMetrics": [
        {
          "weight": 75000,
          "bmi": 23.4,
          "bodyFat": 15.2,
          "bodyWater": 62.5,
          "muscleMass": 62.8
        }
      ]
    }
  ]
}
```

---

## 🔄 Making Requests in n8n

### HTTP Request Node Configuration

**Basic Setup**:
```
Method: GET
URL: https://connect.garmin.com/{endpoint}
Authentication: None (we use custom headers)
```

**Headers** (add these):
```
Authorization: Bearer {{$env.GARMIN_ACCESS_TOKEN}}
User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36
Accept: application/json
```

**Getting the Token**:

Use a **Code Node** before HTTP requests:

```javascript
// Load authentication
const GarminAuth = require('./garmin-auth.js');
const auth = new GarminAuth();
auth.loadTokens();

// Return token for use in HTTP nodes
return {
  json: {
    accessToken: auth.getAccessToken()
  }
};
```

Then reference: `{{$node["Get Garmin Token"].json["accessToken"]}}`

---

## ⚠️ Error Handling

### Common HTTP Status Codes

| Code | Meaning | Solution |
|------|---------|----------|
| 200 | Success | All good! |
| 401 | Unauthorized | Token expired, re-authenticate |
| 403 | Forbidden | Missing permissions |
| 404 | Not Found | Wrong endpoint or no data |
| 429 | Too Many Requests | Rate limited, wait 15-30 min |
| 500 | Server Error | Garmin issue, retry later |

### Handling Missing Data

Some endpoints return empty arrays or null values when data doesn't exist:

```javascript
// Safe data extraction
const activities = response.json || [];
const sleepSeconds = response.json?.dailySleepDTO?.sleepTimeSeconds || 0;
const steps = response.json?.totalSteps ?? 0;
```

### Rate Limiting

Garmin enforces rate limits:
- **Recommendation**: Wait 1-2 seconds between requests
- **If hit**: 429 error, wait 15-30 minutes
- **For bulk fetches**: Add delays in n8n workflow

---

## 📝 Example n8n Workflow Sequence

```
1. Schedule Trigger (Sunday 9 AM)
   ↓
2. Calculate Dates (last 7 days)
   ↓
3. Code: Load Garmin Auth & Get Token
   ↓
4. HTTP: Get User Profile → Extract userId
   ↓
5. HTTP: Get Activities (7 days)
   ↓
6. Loop: For each day:
   ├─ HTTP: Get Sleep Data
   └─ HTTP: Get Daily Summary
   ↓
7. Code: Transform & Aggregate Data
   ↓
8. HTTP: Send to Claude API
   ↓
9. HTTP: Send Email Report
```

---

## 🧪 Testing with cURL

Test endpoints manually:

```bash
# Set your token
export TOKEN="your_oauth2_access_token"

# Test user profile
curl -X GET \
  "https://connect.garmin.com/userprofile-service/userprofile" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json"

# Test activities
curl -X GET \
  "https://connect.garmin.com/activitylist-service/activities/search/activities?startDate=2025-10-01&endDate=2025-10-08&limit=10" \
  -H "Authorization: Bearer $TOKEN"

# Test sleep data (replace USER_ID)
curl -X GET \
  "https://connect.garmin.com/wellness-service/wellness/dailySleepData/12345678?date=2025-10-08" \
  -H "Authorization: Bearer $TOKEN"
```

---

## 📚 Additional Resources

- **Garmin Developer Portal**: Limited public API docs (most endpoints reverse-engineered)
- **python-garminconnect source**: See API endpoints in Python library
- **garth source**: OAuth implementation details

---

## 💡 Tips

1. **Always check for null/undefined** - Not all data exists for all dates
2. **Handle timezone conversions** - Garmin uses both local and GMT times
3. **Cache user profile data** - No need to fetch every time
4. **Batch similar requests** - Fetch all daily summaries in one loop
5. **Log responses** - Helps debug data structure changes

---

This covers all the endpoints needed for the n8n weekly review workflow! 🚀
