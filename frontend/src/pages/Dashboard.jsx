import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

import SensorCard from '../components/SensorCard';

// Fix Leaflet issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function MapRecenter({ lat, lng }) {
    const map = useMap();
    useEffect(() => {
        if (lat && lng) map.setView([lat, lng]);
    }, [lat, lng, map]);
    return null;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const socket = io(API_URL);

// Initial Mock Data to avoid 0s during presentation
const INITIAL_MOCK_DATA = {
    heartRate: 74,
    latitude: 27.6053,
    longitude: 77.5933,
    distance: 42,
    temperature: 36.6,
    humidity: 58,
    fall: false
};

const INITIAL_HR_HISTORY = [
    { time: '10:50:00', val: 72 },
    { time: '10:50:05', val: 75 },
    { time: '10:50:10', val: 74 },
    { time: '10:50:15', val: 76 },
    { time: '10:50:20', val: 73 },
    { time: '10:50:25', val: 75 },
];

export default function Dashboard() {
    const [data, setData] = useState(INITIAL_MOCK_DATA);
    const [hrHistory, setHrHistory] = useState(INITIAL_HR_HISTORY);
    const [showFallAlert, setShowFallAlert] = useState(false);
    // ESP32 polled data
    const [espData, setEspData] = useState(null);
    const [espLoading, setEspLoading] = useState(true);
    const [espError, setEspError] = useState(false);

    useEffect(() => {
        socket.on('sensorData', (newData) => {
            if (newData.fall && !data.fall) {
                setShowFallAlert(true);
            }
            setData(newData);
            setHrHistory((prev) => {
                const h = [...prev, { time: new Date().toLocaleTimeString(), val: newData.heartRate }];
                if (h.length > 20) h.shift();
                return h;
            });
        });

        return () => socket.off('sensorData');
    }, [data.fall]);

    // Poll ESP32 endpoint every 1 second
    useEffect(() => {
        let mounted = true;
        const url = '/esp32-data';

        const fetchOnce = async () => {
            try {
                setEspLoading(true);
                const res = await fetch(url, { cache: 'no-store' });
                if (!res.ok) throw new Error('non-2xx');
                const json = await res.json();
                if (!mounted) return;
                setEspData(json);
                if (typeof json.heartRate === 'number') {
                    setHrHistory((prev) => {
                        const next = [...prev, { time: new Date().toLocaleTimeString(), val: json.heartRate }];
                        if (next.length > 20) next.shift();
                        return next;
                    });
                }
                setEspError(false);
            } catch (e) {
                if (!mounted) return;
                setEspError(true);
                // keep previous data but mark error
            } finally {
                if (mounted) setEspLoading(false);
            }
        };

        // initial fetch
        fetchOnce();
        const id = setInterval(fetchOnce, 1000);
        return () => {
            mounted = false;
            clearInterval(id);
        };
    }, []);

    const simulateEmergency = async () => {
        try {
            setShowFallAlert(true);
            await fetch('http://localhost:5000/api/simulate-emergency', { method: 'POST' });
        } catch (e) {
            console.error(e);
        }
    };

    const handleAcknowledge = () => {
        setShowFallAlert(false);
    };

    // Use ESP32 data when available for heartRate/distance, otherwise fallback to socket/backend data
    const displayData = espData ? { ...data, ...espData } : data;

    const hr = displayData.heartRate;
    const dist = displayData.distance;
    const mpuX = displayData.x;
    const mpuY = displayData.y;
    const mpuZ = displayData.z;
    const mpuAlert = String(displayData.alert || '').toUpperCase();

    const hrStatus = hr < 50 || hr > 120 ? 'emergency' : (hr >= 60 && hr <= 100 ? 'normal' : 'warning');

    const obstacleDetected = typeof dist === 'number' && dist >= 0 && dist < 50;
    const mpuDanger = displayData.fall === true || mpuAlert === 'DANGER';

    // Overall Helmet Status (SAFE vs DANGER)
    const overallDanger = (hr < 50 || hr > 120) || obstacleDetected || mpuDanger;

    const overallStatusLabel = overallDanger ? 'DANGER' : 'SAFE';
    const overallStatusClass = overallDanger ? 'bg-red-600 text-white' : 'bg-green-600 text-white';

    return (
        <div className="space-y-6 animate-in fade-in duration-700">
            {/* Fall Alert Overlay */}
            {showFallAlert && (
                <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-xl flex items-center justify-center p-6">
                    <div className="bg-red-600 p-10 rounded-3xl shadow-[0_0_50px_rgba(220,38,38,1)] text-white text-center border-4 border-white/50 animate-in zoom-in duration-300 max-w-2xl">
                        <div className="text-8xl mb-6 animate-pulse">⚠️</div>
                        <h2 className="text-6xl font-black mb-4 tracking-tighter uppercase leading-tight">Fall Detected!</h2>
                        <div className="bg-black/20 p-6 rounded-2xl mb-10 border border-white/20">
                            <p className="text-3xl font-bold text-white mb-2">Worker: Ayush Gigras</p>
                            <p className="text-xl font-medium opacity-90 uppercase tracking-widest text-yellow-300">Location: AB12 IN GLA</p>
                        </div>
                        <button
                            onClick={handleAcknowledge}
                            className="bg-white text-red-600 w-full py-5 rounded-2xl font-black text-2xl shadow-2xl hover:bg-gray-100 transition-all transform active:scale-95"
                        >
                            OK, I HAVE BEEN ALERTED ✅
                        </button>
                    </div>
                </div>
            )}

            <div className="flex justify-between items-center bg-black/40 p-10 rounded-3xl border border-primary/10 backdrop-blur-xl relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-1">
                        <span className="text-[10px] font-black text-primary uppercase tracking-[0.4em] bg-primary/10 px-3 py-1 rounded-full border border-primary/20">Operational Node</span>
                    </div>
                    <h2 className="text-5xl font-black font-cinzel text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-500 uppercase tracking-tighter">Ayush Gigras</h2>
                    <div className="flex items-center gap-3 mt-3">
                        <span className="w-2 h-2 bg-primary rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
                        <p className="text-gray-500 font-bold uppercase tracking-[0.2em] text-xs">Sector: AB12 GLA | Rank: <span className="text-primary">ALPHA-01</span></p>
                    </div>
                </div>
                <div className="flex items-center gap-6 relative z-10">
                    <div className={`px-8 py-3 rounded-2xl font-black tracking-[0.3em] uppercase text-xs border ${overallStatusClass} shadow-xl`}>{overallStatusLabel}</div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-gray-500 border-l border-white/10 pl-6">
                        System Feed: {espLoading ? <span className="text-secondary animate-pulse italic">Connecting...</span> : (espError ? <span className="text-rank-ss font-bold">CRITICAL_FAIL</span> : <span className="text-primary font-bold">STABLE</span>)}
                    </div>
                </div>
                <button
                    onClick={simulateEmergency}
                    className="bg-rank-ss/10 hover:bg-rank-ss/20 text-rank-ss border border-rank-ss/30 px-10 py-5 rounded-2xl font-black text-xs uppercase tracking-[0.3em] transition-all transform hover:-translate-y-1 active:scale-95 shadow-[0_0_30px_rgba(239,68,68,0.1)] group flex items-center gap-4"
                >
                    <span className="animate-pulse">🚨</span> Simulate Critical Event
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                <SensorCard
                    title="Heart Rate"
                    icon={<span className="text-2xl">❤️</span>}
                    value={hr}
                    unit="BPM"
                    status={hrStatus}
                    loading={espLoading}
                    error={espError}
                />
                <SensorCard
                    title="Avg Temp"
                    icon={<span className="text-2xl">🌡️</span>}
                    value={displayData.temperature}
                    unit="°C"
                    status={displayData.temperature > 38 ? 'emergency' : 'normal'}
                />
                <SensorCard
                    title="Humidity"
                    icon={<span className="text-2xl">💧</span>}
                    value={displayData.humidity}
                    unit="%"
                    status="normal"
                />
                <SensorCard
                    title="Distance"
                    icon={<span className="text-2xl">📏</span>}
                    value={dist}
                    unit="cm"
                    status={obstacleDetected ? 'warning' : 'normal'}
                    loading={espLoading}
                    error={espError}
                    subtitle={(!espLoading && !espError && obstacleDetected) ? '⚠️ Obstacle Nearby' : null}
                />
                <SensorCard
                    title="MPU Motion"
                    icon={<span className="text-2xl">🧭</span>}
                    value={mpuAlert || 'SAFE'}
                    unit=""
                    status={mpuDanger ? 'emergency' : 'normal'}
                    loading={espLoading}
                    error={espError}
                    subtitle={(!espLoading && !espError) ? `x:${mpuX ?? 0} y:${mpuY ?? 0} z:${mpuZ ?? 0}` : null}
                />
            </div>

            <div className="glass-panel p-10 h-[550px] flex flex-col border-secondary/5 hover:border-secondary/20 transition-all group">
                <div className="flex justify-between items-center mb-8">
                    <h3 className="font-black text-2xl font-cinzel uppercase tracking-[0.15em] text-white">📈 Biometric Pulse</h3>
                    <span className="text-[10px] bg-secondary/10 text-secondary border border-secondary/20 px-4 py-1.5 rounded-full font-black uppercase tracking-[0.2em]">Alpha_Node_Feed</span>
                </div>
                <div className="flex-1 bg-gray-950/30 rounded-2xl p-6 border border-gray-700/30 shadow-inner">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={hrHistory}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                            <XAxis dataKey="time" hide />
                            <YAxis domain={[40, 160]} stroke="#4b5563" fontWeight="bold" />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '12px', padding: '12px' }}
                                itemStyle={{ color: '#0EA5E9', fontWeight: 'bold' }}
                            />
                            <Line type="monotone" dataKey="val" stroke="#0EA5E9" strokeWidth={5} dot={{ r: 6, fill: '#0EA5E9', strokeWidth: 0 }} activeDot={{ r: 8, strokeWidth: 0 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}
