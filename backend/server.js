const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const { Server } = require('socket.io');

const DeviceData = require('./models/DeviceData');

const { initializeApp } = require('firebase/app');
const { getFirestore, collection, addDoc, serverTimestamp } = require('firebase/firestore');

const firebaseConfig = {
    apiKey: "AIzaSyBLzMNE5DNFD3ZlYZiYN1CEx3IjXC7ZTzw",
    authDomain: "helmet-1907c.firebaseapp.com",
    projectId: "helmet-1907c",
    storageBucket: "helmet-1907c.firebasestorage.app",
    messagingSenderId: "855481484274",
    appId: "1:855481484274:web:6de99835c867766a45216b",
    measurementId: "G-JMYHBFNTNL"
};

// Initialize Firebase
const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*', // Allow all origins for the MVP
        methods: ['GET', 'POST']
    }
});

app.use(cors());
app.use(express.json());

// For local MVP, use a local MongoDB or a fallback in-memory store if DB is absent
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smart-helmet';

mongoose.connect(MONGO_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch((err) => console.error('MongoDB connection error:', err));

// Keep track of latest data
let latestData = {
    heartRate: 0,
    latitude: 0,
    longitude: 0,
    distance: 0,
    temperature: 0,
    humidity: 0,
    fall: false,
    timestamp: new Date()
};

// API Endpoint to receive data from ESP32
app.post('/api/data', async (req, res) => {
    try {
        const data = req.body;

        const newRecord = new DeviceData(data);
        await newRecord.save();

        // Update local latest data
        latestData = { ...data, timestamp: new Date() };

        // Emit real-time data to all connected clients
        io.emit('sensorData', latestData);

        // If emergency, we can emit a separate event as well
        if (data.fall || data.heartRate > 120 || data.heartRate < 50) {
            io.emit('emergencyAlert', {
                message: 'Emergency condition detected!',
                data: latestData
            });
        }

        res.status(201).json({ success: true, message: 'Data saved successfully' });
    } catch (error) {
        console.error('Error saving data:', error);
        res.status(500).json({ success: false, error: 'Failed to save data' });
    }
});

// API Endpoint to get the latest data
app.get('/api/data/latest', async (req, res) => {
    try {
        const data = await DeviceData.findOne().sort({ timestamp: -1 });
        if (data) {
            res.json(data);
        } else {
            res.json(latestData);
        }
    } catch (error) {
        console.error('Error fetching latest data:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch data' });
    }
});

// Endpoint to simulate an emergency
app.post('/api/simulate-emergency', async (req, res) => {
    try {
        const emergencyData = {
            ...latestData,
            fall: true,
            heartRate: 130, // Abnormal HR
            timestamp: new Date()
        };

        const newRecord = new DeviceData(emergencyData);
        await newRecord.save();

        latestData = emergencyData;

        io.emit('sensorData', latestData);
        io.emit('emergencyAlert', {
            message: 'SIMULATED: Emergency condition detected!',
            data: latestData
        });

        res.json({ success: true, message: 'Emergency simulated' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Proxy endpoint to fetch data from ESP32 and avoid CORS issues in the browser
app.get('/api/esp32-data', async (req, res) => {
    try {
        // Use the 'node-fetch' library which you may need to install (npm install node-fetch)
        // Or use the built-in fetch in Node.js v18+
        const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

        const espResponse = await fetch('http://172.16.92.126/data', { timeout: 2000 });
        if (!espResponse.ok) {
            throw new Error(`ESP32 returned status: ${espResponse.status}`);
        }
        const espData = await espResponse.json();
        res.json(espData);
    } catch (error) {
        console.error('Error proxying ESP32 data:', error.message);
        res.status(504).json({ success: false, error: 'Failed to fetch data from ESP32' });
    }
});

io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    // Send the latest data immediately upon connection
    socket.emit('sensorData', latestData);

    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
    });
});

// Firebase Sync Loop: Every 5 seconds
setInterval(async () => {
    try {
        if (latestData.heartRate > 0 || latestData.temperature > 0) {
            const sensorCollection = collection(db, 'sensor_data');
            await addDoc(sensorCollection, {
                ...latestData,
                firebaseTimestamp: serverTimestamp()
            });
            console.log('Tactical Data synced to Firebase Firestore');
        }
    } catch (err) {
        console.error('Firebase Sync Error:', err.message);
    }
}, 5000);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
