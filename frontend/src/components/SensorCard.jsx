import React from 'react';

export default function SensorCard({ title, icon, value, unit, status = 'normal', loading = false, error = false, subtitle = null }) {
    const theme = {
        normal: 'border-white/10 bg-black/40 text-foreground',
        warning: 'border-secondary/50 bg-secondary/10 text-secondary shadow-[0_0_15px_rgba(14,165,233,0.2)]',
        emergency: 'border-rank-ss/50 bg-rank-ss/20 text-rank-ss shadow-[0_0_20px_rgba(239,68,68,0.3)]'
    };

    const dot = {
        normal: 'bg-primary shadow-[0_0_10px_rgba(16,185,129,0.5)]',
        warning: 'bg-secondary animate-pulse shadow-[0_0_10px_rgba(14,165,233,0.5)]',
        emergency: 'bg-rank-ss animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.6)]'
    };

    return (
        <div className={`p-6 rounded-2xl border backdrop-blur-md transition-all duration-300 group hover:border-primary/40 ${theme[status]}`}>
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/5 rounded-lg border border-white/5 group-hover:border-primary/20 transition-all">
                        {icon}
                    </div>
                    <span className="font-bold text-gray-500 uppercase tracking-[0.2em] text-[10px]">{title}</span>
                </div>
                <div className={`w-2 h-2 rounded-full ${dot[status]}`} />
            </div>

            <div className="flex items-baseline gap-2">
                {loading ? (
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
                        <span className="text-gray-500 text-xs tracking-widest uppercase">Syncing...</span>
                    </div>
                ) : error ? (
                    <div className="flex flex-col">
                        <span className="text-2xl font-black text-gray-600">—</span>
                        <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Node Offline</span>
                    </div>
                ) : (
                    <>
                        <span className="text-4xl font-black font-cinzel tracking-tighter text-glow">{value}</span>
                        <span className="text-xs text-gray-500 font-bold tracking-widest uppercase italic">{unit}</span>
                    </>
                )}
            </div>

            {subtitle && <div className="mt-4 text-[10px] text-secondary font-black uppercase tracking-widest border-t border-white/5 pt-3 animate-pulse">{subtitle}</div>}
        </div>
    );
}
