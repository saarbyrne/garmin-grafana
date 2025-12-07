#!/usr/bin/env python3
"""
Subjective Feedback Web App
Allows manual entry of subjective training notes to complement Garmin objective data
"""

from flask import Flask, render_template, request, jsonify
from influxdb import InfluxDBClient
from datetime import datetime
import os
import logging

app = Flask(__name__)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# InfluxDB configuration from environment
INFLUXDB_HOST = os.getenv('INFLUXDB_HOST', 'influxdb')
INFLUXDB_PORT = int(os.getenv('INFLUXDB_PORT', 8086))
INFLUXDB_USERNAME = os.getenv('INFLUXDB_USERNAME', 'influxdb_user')
INFLUXDB_PASSWORD = os.getenv('INFLUXDB_PASSWORD', 'influxdb_secret_password')
INFLUXDB_DATABASE = os.getenv('INFLUXDB_DATABASE', 'GarminStats')

# Initialize InfluxDB client
try:
    influx_client = InfluxDBClient(
        host=INFLUXDB_HOST,
        port=INFLUXDB_PORT,
        username=INFLUXDB_USERNAME,
        password=INFLUXDB_PASSWORD,
        database=INFLUXDB_DATABASE
    )
    logger.info(f"Connected to InfluxDB at {INFLUXDB_HOST}:{INFLUXDB_PORT}")
except Exception as e:
    logger.error(f"Failed to connect to InfluxDB: {e}")
    influx_client = None


@app.route('/')
def index():
    """Display the feedback form"""
    return render_template('index.html')


@app.route('/submit', methods=['POST'])
def submit_feedback():
    """Handle form submission and write to InfluxDB"""
    try:
        # Get form data
        data = request.json

        # Validate required fields
        if not data.get('date'):
            return jsonify({'success': False, 'error': 'Date is required'}), 400

        # Parse date
        feedback_date = datetime.strptime(data['date'], '%Y-%m-%d')

        # Build InfluxDB point
        point = {
            "measurement": "SubjectiveFeedback",
            "time": feedback_date.isoformat() + 'Z',
            "fields": {
                "overall_feeling": int(data.get('overall_feeling', 5)),
                "energy_level": int(data.get('energy_level', 5)),
                "fatigue_level": int(data.get('fatigue_level', 5)),
                "soreness_level": int(data.get('soreness_level', 5)),
                "stress_level": int(data.get('stress_level', 5)),
                "motivation": int(data.get('motivation', 5)),
                "sleep_quality_perceived": int(data.get('sleep_quality', 5)),
                "training_notes": str(data.get('training_notes', '')),
                "injury_notes": str(data.get('injury_notes', '')),
                "other_notes": str(data.get('other_notes', ''))
            },
            "tags": {
                "source": "manual_entry"
            }
        }

        # Write to InfluxDB
        if influx_client:
            influx_client.write_points([point])
            logger.info(f"Wrote subjective feedback for {data['date']}")
            return jsonify({'success': True, 'message': 'Feedback saved successfully!'})
        else:
            logger.error("InfluxDB client not available")
            return jsonify({'success': False, 'error': 'Database connection unavailable'}), 500

    except ValueError as e:
        logger.error(f"Invalid date format: {e}")
        return jsonify({'success': False, 'error': 'Invalid date format'}), 400
    except Exception as e:
        logger.error(f"Error saving feedback: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/recent', methods=['GET'])
def get_recent():
    """Get recent feedback entries"""
    try:
        if not influx_client:
            return jsonify({'success': False, 'error': 'Database unavailable'}), 500

        # Query last 30 days of feedback
        query = 'SELECT * FROM "SubjectiveFeedback" WHERE time > now() - 30d ORDER BY time DESC LIMIT 10'
        result = influx_client.query(query)

        entries = []
        if result:
            for point in result.get_points():
                entries.append(point)

        return jsonify({'success': True, 'entries': entries})
    except Exception as e:
        logger.error(f"Error fetching recent feedback: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/health')
def health():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'influxdb_connected': influx_client is not None})


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=False)
