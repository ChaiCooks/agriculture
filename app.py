import random
from datetime import datetime, timedelta

from flask import Flask, jsonify, render_template


app = Flask(__name__)

ZONE_NAMES = ["Zone A", "Zone B", "Zone C"]
WATER_USAGE_THRESHOLD = 100
WASTE_COST_PER_LITER = 0.75


def classify_moisture(value):
    """Convert a soil moisture reading into a human-friendly status."""
    if value < 30:
        return "Needs Water"
    if value <= 70:
        return "Optimal"
    return "Overwatered"


def generate_zone_action(status):
    """Return the action the farmer should take for a zone."""
    actions = {
        "Needs Water": "Irrigate this zone in the evening between 6:00 PM and 8:00 PM.",
        "Optimal": "Maintain the current irrigation schedule.",
        "Overwatered": "Stop watering for now and inspect drainage conditions.",
    }
    return actions[status]


def generate_zone_data():
    """Simulate readings for each field zone."""
    zones = {}
    for zone in ZONE_NAMES:
        moisture = random.randint(15, 90)
        status = classify_moisture(moisture)
        zones[zone] = {
            "value": moisture,
            "status": status,
            "action": generate_zone_action(status),
        }
    return zones


def generate_alerts(zones, water_usage):
    """Build alert messages from field and water conditions."""
    alerts = []
    values = [zone["value"] for zone in zones.values()]

    dry_zones = [name for name, zone in zones.items() if zone["status"] == "Needs Water"]
    wet_zones = [name for name, zone in zones.items() if zone["status"] == "Overwatered"]

    if dry_zones:
        alerts.append(
            {
                "type": "warning",
                "title": "Irrigation Needed",
                "message": f"{', '.join(dry_zones)} should be irrigated this evening to avoid moisture stress.",
            }
        )

    if wet_zones:
        alerts.append(
            {
                "type": "error",
                "title": "Overwatering Alert",
                "message": f"{', '.join(wet_zones)} show excess moisture. Pause watering and improve drainage.",
            }
        )

    if max(values) - min(values) > 25:
        alerts.append(
            {
                "type": "warning",
                "title": "Field Variation Detected",
                "message": "Uneven field detected. Apply zone-specific treatment for better balance.",
            }
        )

    if water_usage > WATER_USAGE_THRESHOLD:
        extra_usage = water_usage - WATER_USAGE_THRESHOLD
        waste_cost = round(extra_usage * WASTE_COST_PER_LITER, 2)
        alerts.append(
            {
                "type": "error",
                "title": "Water Waste Warning",
                "message": f"Usage is {extra_usage} L above target, with an estimated loss of Rs. {waste_cost}.",
            }
        )

    if not alerts:
        alerts.append(
            {
                "type": "success",
                "title": "Field Stable",
                "message": "All monitored zones are balanced and water usage is under control.",
            }
        )

    return alerts


def generate_final_recommendation(zones, water_usage):
    """Create one combined insight across the farm."""
    statuses = [zone["status"] for zone in zones.values()]

    if "Needs Water" in statuses:
        return "Prioritize irrigation in the dry zones this evening and keep normal watering elsewhere."
    if "Overwatered" in statuses:
        return "Reduce irrigation cycles in wet zones and monitor drainage before the next watering window."
    if water_usage > WATER_USAGE_THRESHOLD:
        return "Field moisture is acceptable, but water use should be optimized to reduce waste."
    return "Conditions are stable across the farm. Maintain the current plan and keep monitoring daily."


def generate_trend_data():
    """Generate five days of moisture history for chart rendering."""
    trend = []
    for offset in range(4, -1, -1):
        date_label = (datetime.now() - timedelta(days=offset)).strftime("%d %b")
        trend.append(
            {
                "day": date_label,
                "Zone A": random.randint(20, 85),
                "Zone B": random.randint(20, 85),
                "Zone C": random.randint(20, 85),
            }
        )
    return trend


def build_dashboard_payload():
    """Assemble the full API response for the frontend."""
    zones = generate_zone_data()
    water_usage = random.randint(60, 150)
    waste_cost = 0

    if water_usage > WATER_USAGE_THRESHOLD:
        waste_cost = round((water_usage - WATER_USAGE_THRESHOLD) * WASTE_COST_PER_LITER, 2)

    return {
        "zones": zones,
        "alerts": generate_alerts(zones, water_usage),
        "final_recommendation": generate_final_recommendation(zones, water_usage),
        "water_usage": water_usage,
        "waste_cost": waste_cost,
        "ai_confidence": random.randint(88, 98),
        "trend": generate_trend_data(),
        "last_updated": datetime.now().strftime("%d %b %Y, %I:%M %p"),
    }


@app.route("/")
def home():
    """Serve the main dashboard page."""
    return render_template("index.html")


@app.route("/data")
def data():
    """Provide simulated farm insights to the frontend."""
    return jsonify(build_dashboard_payload())


if __name__ == "__main__":
    app.run(debug=True)
