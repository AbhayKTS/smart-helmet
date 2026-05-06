import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const socket = io(API_URL);

export default function Admin() {
    const [ayushData, setAyushData] = useState({ heartRate: 74, latitude: 27.6053, longitude: 77.5933, fall: false });

    useEffect(() => {
        fetch(`${API_URL}/api/data/latest`)
            .then(r => r.json())
            .then(data => {
                if (data && (data.heartRate || data.timestamp)) {
                    setAyushData(data);
                }
            })
            .catch(e => console.error(e));

        socket.on('sensorData', (newData) => {
            setAyushData(newData);
        });

        // Also poll ESP32 directly for backup/fast updates
        let mounted = true;
        const espUrl = '/esp32-data';
        const fetchEsp = async () => {
            try {
                const res = await fetch(espUrl, { cache: 'no-store' });
                if (!res.ok) throw new Error('non-2xx');
                const json = await res.json();
                if (!mounted) return;
                // merge only fields we expect
                setAyushData(prev => ({ ...prev, ...json }));
            } catch (e) {
                // ignore — backend/socket remains primary
            }
        };
        fetchEsp();
        const espId = setInterval(fetchEsp, 1000);

        return () => {
            socket.off('sensorData');
            mounted = false;
            clearInterval(espId);
        };
    }, []);

    const staticWorkers = [
        {
            id: 'HELM_02',
            name: 'Aditya Narayan',
            hr: 145,
            lat: 27.6060,
            lng: 77.5940,
            status: 'EMERGENCY',
            msg: 'HEART RATE EXTREMELY HIGH!',
            location: 'Near MAIN GATE',
            color: 'bg-red-500'
        },
        {
            id: 'HELM_03',
            name: 'Gourav',
            hr: 78,
            lat: 27.6045,
            lng: 77.5920,
            status: 'RESTRICTED',
            msg: 'LOCATION IN RESTRICTED AREA IN CSED',
            location: 'CSED Restricted Zone',
            color: 'bg-orange-500'
        }
    ];

    return (
        <div className="space-y-10 animate-in fade-in duration-1000">
            <div className="flex justify-between items-end border-b border-white/5 pb-10">
                <div className="flex items-center gap-8">
                    <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center border border-primary/20 shadow-[0_0_40px_rgba(16,185,129,0.1)]">
                        <span className="text-5xl text-glow text-primary">🔱</span>
                    </div>
                    <div>
                        <h2 className="text-5xl font-black font-cinzel uppercase tracking-[0.1em] text-white">Central Intelligence</h2>
                        <p className="text-secondary font-black tracking-[0.4em] text-[10px] uppercase mt-2">Commander: <span className="text-white">ABHAY KUMAR</span></p>
                    </div>
                </div>
                <div className="bg-rank-ss/5 border border-rank-ss/20 px-8 py-3 rounded-2xl flex items-center gap-4 backdrop-blur-xl">
                    <span className="w-2 h-2 bg-rank-ss rounded-full animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
                    <span className="text-rank-ss font-black text-[10px] uppercase tracking-[0.3em]">Network Active | Status: Nominal</span>
                </div>
            </div>

            <div className="glass-panel overflow-hidden border border-white/5 shadow-2xl relative">
                <div className="absolute top-0 right-0 p-4">
                    <div className="text-[8px] font-black text-gray-700 tracking-[0.5em] uppercase">Tactical_Archive_v4.2</div>
                </div>
                <table className="w-full text-left border-collapse">
                    <thead className="bg-black/40 border-b border-white/5">
                        <tr>
                            <th className="p-8 font-black text-gray-500 uppercase text-[9px] tracking-[0.4em]">Operational_Node</th>
                            <th className="p-8 font-black text-gray-500 uppercase text-[9px] tracking-[0.4em]">Logic_State</th>
                            <th className="p-8 font-black text-gray-500 uppercase text-[9px] tracking-[0.4em]">Vital_Sync</th>
                            <th className="p-8 font-black text-gray-500 uppercase text-[9px] tracking-[0.4em]">Protocol_Buffer</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {/* Ayush Gigras - Primary Live Worker */}
                        <tr className="hover:bg-white/[0.02] transition-colors group bg-blue-500/5">
                            <td className="p-6 flex items-center gap-4">
                                <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center font-bold text-blue-400">AG</div>
                                <div>
                                    <div className="font-black text-lg text-white uppercase tracking-tight">Ayush Gigras</div>
                                    <div className="text-[10px] text-gray-500 font-bold tracking-widest uppercase mt-0.5">HELM_PRO_01 | Zone: AB12 GLA</div>
                                </div>
                            </td>
                            <td className="p-8">
                                <div className={`px-4 py-1.5 rounded-xl text-[10px] font-black tracking-[0.2em] text-center border inline-block ${ayushData.fall ? 'bg-rank-ss/20 text-rank-ss border-rank-ss/50 animate-pulse' : 'bg-primary/10 text-primary border-primary/50'}`}>
                                    {ayushData.fall ? 'CRITICAL_FALL' : 'STATUS_NOMINAL'}
                                </div>
                            </td>
                            <td className="p-8 font-black text-2xl text-white font-cinzel text-glow">
                                {ayushData.heartRate} <span className="text-[10px] opacity-40 uppercase font-bold tracking-widest italic">Sync</span>
                            </td>
                            <td className="p-8">
                                {ayushData.fall ? <span className="text-rank-ss font-black italic animate-bounce tracking-tighter uppercase leading-none bg-rank-ss/10 px-4 py-3 rounded-lg border border-rank-ss/20">🚨 DEP_EV_ALERT 🚨</span> : <span className="text-primary font-black uppercase text-[10px] tracking-[0.3em] italic bg-primary/5 px-4 py-3 rounded-lg border border-primary/10">Stable_Feed</span>}
                            </td>
                        </tr>

                        {/* Static Workers for Presentation */}
                        {staticWorkers.map(w => (
                            <tr key={w.id} className="hover:bg-white/[0.02] transition-colors group">
                                <td className="p-8 flex items-center gap-6">
                                    <div className={`w-12 h-12 ${w.id === 'HELM_02' ? 'bg-rank-ss/20 text-rank-ss border-rank-ss/30' : 'bg-secondary/20 text-secondary border-secondary/30'} rounded-xl flex items-center justify-center font-black text-lg border uppercase`}>{w.name.substring(0, 2)}</div>
                                    <div>
                                        <div className="font-black text-lg text-white uppercase tracking-tight">{w.name}</div>
                                        <div className="text-[10px] text-gray-500 font-bold tracking-[0.2em] uppercase mt-1">{w.id} | {w.location}</div>
                                    </div>
                                </td>
                                <td className="p-8">
                                    <div className={`px-4 py-1.5 rounded-xl text-[10px] font-black tracking-[0.2em] text-center border inline-block ${w.status === 'EMERGENCY' ? 'bg-rank-ss/20 text-rank-ss border-rank-ss/50 animate-pulse' : 'bg-secondary/10 text-secondary border-secondary/50'}`}>
                                        {w.status}
                                    </div>
                                </td>
                                <td className="p-8 font-black text-2xl text-white font-cinzel text-glow">
                                    {w.hr} <span className="text-[10px] opacity-40 uppercase font-bold tracking-widest italic">Sync</span>
                                </td>
                                <td className="p-8">
                                    <span className={`font-black italic uppercase tracking-tighter ${w.status === 'EMERGENCY' ? 'text-rank-ss' : 'text-secondary'}`}>
                                        ⚠️ {w.msg}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
