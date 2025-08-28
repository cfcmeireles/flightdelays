from flask import Flask, request, jsonify
import joblib
import numpy as np
import csv

app = Flask(__name__)

# Load model and encoder
model = joblib.load('./data/flight_delay_model.joblib')
encoder = joblib.load('./data/flight_delay_encoder.joblib')

def load_airports():
    airports = []
    with open('./data/airports.csv', newline='', encoding='utf-8') as csvfile:
        reader = csv.DictReader(csvfile)
        for row in reader:
            airports.append({
                "AirportID": int(row["AirportID"]),
                "Name": row["AirportName"]  
            })
    # Sort by Name
    airports.sort(key=lambda x: x["Name"])
    return airports

@app.route('/predict', methods=['POST'])
def predict_delay():
    data = request.get_json()
    # Expecting: {"DayOfWeek": int, "OriginAirportID": int, "DestAirportID": int}
    try:
        day = int(data['DayOfWeek'])
        origin = int(data['OriginAirportID'])
        dest = int(data['DestAirportID'])
    except (KeyError, ValueError):
        return jsonify({"error": "Invalid input. Provide DayOfWeek, OriginAirportID, DestAirportID as integers."}), 400

    # Prepare input for encoder
    X_input = np.array([[day, origin, dest]])
    X_encoded = encoder.transform(X_input)

    # Predict probability
    prob = model.predict_proba(X_encoded)[0]
    delay_chance = float(prob[1])  # Probability of delay
    confidence = float(max(prob))  # Model confidence

    return jsonify({
        "delay_chance": delay_chance,
        "confidence": confidence
    })

@app.route('/airports', methods=['GET'])
def get_airports():
    airports = load_airports()
    return jsonify(airports)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)