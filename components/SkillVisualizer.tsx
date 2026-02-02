
import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Legend,
  Tooltip
} from 'recharts';
import { SkillGapData } from '../types';
import { motion } from 'framer-motion';

interface Props {
  data: SkillGapData[];
  isDark: boolean;
}

const SkillVisualizer: React.FC<Props> = ({ data, isDark }) => {
  if (data.length === 0) return null;

  // Improved visibility colors for dark mode
  const textColor = isDark ? '#cbd5e1' : '#475569'; // Brighter slate for dark mode
  const gridColor = isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)'; // Increased opacity for dark mode
  const labelBackground = isDark ? 'rgba(15, 23, 42, 0.8)' : 'rgba(255, 255, 255, 0.8)';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-8 rounded-[2.5rem] border shadow-2xl relative overflow-hidden transition-colors ${isDark ? 'glass border-white/10' : 'bg-white border-slate-200'}`}
    >
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className={`text-2xl font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>Market Readiness Radar</h3>
          <p className="text-slate-500 text-sm">Visualizing the alignment between your current skill level and industry benchmarks.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]"></div>
            <span className="text-xs font-bold text-slate-400">My Level</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full border-2 border-rose-500 border-dashed"></div>
            <span className="text-xs font-bold text-slate-400">Job Req.</span>
          </div>
        </div>
      </div>

      <div className="h-[450px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
            <PolarGrid stroke={gridColor} strokeWidth={1} radialLines={true} />
            <PolarAngleAxis 
              dataKey="skill" 
              tick={{ fill: textColor, fontSize: 12, fontWeight: 700 }}
            />
            <PolarRadiusAxis 
              angle={90} 
              domain={[0, 100]} 
              tick={false} 
              axisLine={false} 
              stroke={gridColor}
            />
            
            {/* Job Requirement Radar (Background/Target) */}
            <Radar
              name="Job Requirement"
              dataKey="required"
              stroke="#f43f5e"
              strokeWidth={2}
              strokeDasharray="4 4"
              fill="#f43f5e"
              fillOpacity={isDark ? 0.15 : 0.08}
              animationDuration={1500}
            />

            {/* Candidate Level Radar (Foreground/Action) */}
            <Radar
              name="My Current Level"
              dataKey="current"
              stroke="#6366f1"
              strokeWidth={4}
              fill="#6366f1"
              fillOpacity={isDark ? 0.4 : 0.3}
              animationDuration={1000}
              dot={{ r: 4, fill: '#6366f1', strokeWidth: 2, stroke: isDark ? '#fff' : '#4f46e5' }}
            />

            <Tooltip 
              contentStyle={{ 
                backgroundColor: isDark ? '#1e293b' : '#ffffff', 
                borderRadius: '12px', 
                border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`, 
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                color: isDark ? '#f1f5f9' : '#1e293b',
                padding: '12px'
              }}
              itemStyle={{ fontWeight: 600, fontSize: '12px' }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.map((item, idx) => {
          const gap = item.required - item.current;
          const isGap = gap > 0;
          return (
            <motion.div 
              key={item.skill} 
              whileHover={{ y: -5 }}
              className={`p-6 rounded-3xl border transition-all ${isDark ? 'glass-dark border-white/5 hover:border-indigo-500/30' : 'bg-slate-50 border-slate-200 hover:border-indigo-300'}`}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex flex-col">
                  <span className={`font-black text-sm uppercase tracking-wider ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>{item.skill}</span>
                  <span className="text-[10px] font-bold text-slate-500 mt-1">{item.category}</span>
                </div>
                <div className={`flex items-center px-3 py-1 rounded-full text-[10px] font-black tracking-tighter ${isGap ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                   {isGap ? `${Math.abs(gap)}% GAP` : 'OPTIMAL MATCH'}
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase">
                   <span>Expertise Level</span>
                   <span>{item.current}%</span>
                </div>
                <div className="w-full bg-slate-800/50 h-2.5 rounded-full overflow-hidden p-[2px] border border-white/5">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(item.current, 100)}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="bg-gradient-to-r from-indigo-600 to-indigo-400 h-full rounded-full shadow-[0_0_10px_rgba(99,102,241,0.4)]" 
                  />
                </div>
                <div className="flex justify-between items-center text-[9px] font-medium text-slate-500 pt-1">
                   <span>Target: {item.required}%</span>
                   <span className="flex items-center gap-1">
                     <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                     Confidence: {item.confidence}%
                   </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};

export default SkillVisualizer;
