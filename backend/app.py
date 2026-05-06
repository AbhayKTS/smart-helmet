from flask import Flask, request, jsonify
from flask_socketio import SocketIO, emit
from flask_cors import CORS
import datetime

app = Flask(__name__)
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*")

latest_data = {
    "heartRate": 0,
    "latitude": 0,
    "longitude": 0,
    "distance": 0,
    "temperature": 0,
    "humidity": 0,
    "fall": False,
    "timestamp": datetime.datetime.now().isoformat()
}

@app.route('/api/data', methods=['POST'])
def receive_data():
    global latest_data
    data = request.json
    latest_data = data
    latest_data['timestamp'] = datetime.datetime.now().isoformat()
    
    socketio.emit('sensorData', latest_data)
    
    if data.get('fall') or data.get('heartRate', 0) > 120 or data.get('heartRate', 0) < 50:
        socketio.emit('emergencyAlert', {
            "message": "Emergency condition detected!",
            "data": latest_data
        })
    
    return jsonify({"success": True}), 201

@app.route('/api/data/latest', methods=['GET'])
def get_latest():
    return jsonify(latest_data)

@app.route('/api/simulate-emergency', methods=['POST'])
def simulate():
    global latest_data
    latest_data.update({
        "fall": True,
        "heartRate": 130,
        "timestamp": datetime.datetime.now().isoformat()
    })
    socketio.emit('sensorData', latest_data)
    socketio.emit('emergencyAlert', {
        "message": "SIMULATED: Emergency condition detected!",
        "data": latest_data
    })
    return jsonify({"success": True})

@socketio.on('connect')
def handle_connect():
    emit('sensorData', latest_data)

if __name__ == '__main__':
    socketio.run(app, port=5000, debug=True)
