import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { PressurePoint } from '../types';

interface PressureMapProps {
  data: PressurePoint[];
  isDarkMode: boolean;
}

const PressureMap: React.FC<PressureMapProps> = ({ data, isDarkMode }) => {
  const getBarColor = (score: number) => {
    if (score < 40) return '#10b981'; // Green
    if (score < 70) return '#f59e0b'; // Orange
    return '#f43f5e'; // Red
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 text-sm">
          <p className="font-bold text-slate-900 dark:text-slate-200 text-base mb-1">{label}</p>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full" style={{ background: payload[0].fill }}></div>
            <span className="text-slate-500 dark:text-slate-400 font-medium">Áp lực: {payload[0].value}%</span>
          </div>
          <p className="text-slate-600 dark:text-slate-300 max-w-[200px] leading-relaxed text-xs bg-slate-50 dark:bg-slate-900 p-2 rounded-lg">
            {payload[0].payload.reason}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className={`w-full h-80 rounded-3xl p-6 border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100 shadow-lg shadow-slate-100'}`}>
      <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center">
        Bản Đồ Áp Lực Tuần
      </h3>
      <ResponsiveContainer width="100%" height="85%">
        <BarChart data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
          <XAxis 
            dataKey="day" 
            tick={{ fill: isDarkMode ? '#94a3b8' : '#64748b', fontSize: 11, fontWeight: 500 }} 
            axisLine={false}
            tickLine={false}
            dy={10}
          />
          <YAxis hide domain={[0, 100]} />
          <Tooltip 
            content={<CustomTooltip />} 
            cursor={{ fill: isDarkMode ? '#1e293b' : '#f1f5f9', radius: 8 }} 
          />
          <Bar dataKey="score" radius={[8, 8, 8, 8]} barSize={32}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={getBarColor(entry.score)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PressureMap;