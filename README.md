# Smart Helmet Safety System

This is a full-stack IoT dashboard for a Smart Helmet. It receives data from an ESP32 microcontroller, saves it to a MongoDB database, and broadcasts updates via WebSockets (Socket.IO) to a React frontend.

## 🚀 Features

- **Real-time Monitoring**: Heart rate with dynamic chart, temperature, humidity, and distance from obstacles.
- **GPS Tracking**: Real-time position tracking of the worker on an interactive map using Leaflet.
- **Fall Detection Alerts**: Visual emergency alerts on the dashboard if a fall or abnormal vitals are detected.
- **Admin Dashboard**: Overview of all connected worker helmets and their statuses.
- **Dark Mode UI**: Beautiful glassmorphism UI using Tailwind CSS.

---

## 🛠️ How to Run Locally

### 1. Prerequisites
- Node.js installed
- MongoDB installed locally or a MongoDB Atlas URI

### 2. Start the Backend
```bash
cd backend
npm install
# Set your MONGO_URI in an .env file or rely on the default local string
npm start
# The backend will run on http://localhost:5000
```

### 3. Start the Frontend
```bash
cd frontend
npm install
npm run dev
# The frontend will run on http://localhost:5173
```

---

## 🔌 ESP32 Integration

The backend exposes an endpoint at `POST /api/data`. The ESP32 must send a JSON payload with the following format:

```json
{
  "heartRate": 78,
  "latitude": 28.6139,
  "longitude": 77.2090,
  "distance": 45,
  "temperature": 30,
  "humidity": 60,
  "fall": false
}
```

### Example ESP32 Arduino/C++ Send Data Code:
```cpp
#include <HTTPClient.h>

void sendData() {
    HTTPClient http;
    http.begin("http://YOUR_SERVER_IP:5000/api/data"); // e.g. Node.js backend IP
    http.addHeader("Content-Type", "application/json");

    String jsonPayload = "{\"heartRate\": 75, \"latitude\": 28.6139, \"longitude\": 77.2090, \"distance\": 40, \"temperature\": 31, \"humidity\": 50, \"fall\": false}";
    
    int httpResponseCode = http.POST(jsonPayload);
    http.end();
}
```

---

## ☁️ Deployment Instructions

To deploy this to the web for production use:

### 1. Deploy the Backend (Render)
1. Push this repository to GitHub.
2. Sign up on [Render.com](https://render.com/).
3. Create a new **Web Service**, connect your GitHub repo.
4. Set the Root Directory to `backend`.
5. Set Build Command to `npm install` and Start Command to `npm run start` or `node server.js`.
6. Add Environment Variable:
   - `MONGO_URI` -> Your MongoDB Atlas connection string.
7. Click **Deploy**. Note the deployed URL (e.g., `https://smart-helmet-api.onrender.com`).

### 2. Deploy the Frontend (Vercel)
1. Before deploying, update the `io('http://localhost:5000')` strings and `fetch` URLs in `src/pages/Dashboard.jsx` and `src/pages/Admin.jsx` to point to your deployed Render URL.
2. Push your code.
3. Sign up on [Vercel](https://vercel.com).
4. Import the repository and select the `frontend` folder as the Root Directory.
5. Vercel will automatically detect Vite and run `npm run build`.
6. Click **Deploy**. Your dashboard will be live at `https://your-project.vercel.app`.

---

## ⭐ Bonus Features Implemented
- **Historical Data Graphs**: The heart rate chart keeps track of the last 20 readings visually.
- **Button to Simulate Emergency**: A bright red button on the dashboard enables you to test the Emergency overlay and socket broadcasts!
- **Helmet Status**: The admin page detects workers' online presence.
