import React from 'react';
import { SentimentData, MOOD_COLORS } from '../types';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface DashboardProps {
  sentimentHistory: SentimentData[];
}

// Helper to map mood + intensity to a 0-10 Wellness Score
const calculateWellnessScore = (sentiment: string, intensity: number): number => {
  // Normalize intensity to 0-1 range roughly (1-10 input)
  const power = Math.min(Math.max(intensity, 1), 10);
  
  switch (sentiment) {
    case 'Happy':
    case 'Hopeful':
    case 'Motivated':
    case 'Calm':
      // Positive emotions: Score is high. Higher intensity = Higher score.
      // Base 7, max 10.
      return 7 + (power * 0.3); 
      
    case 'Neutral':
      // Neutral: Score is middle.
      // Fixed around 5-6.
      return 5.5;

    case 'Sad':
    case 'Anxious':
    case 'Angry':
    case 'Stressed':
      // Negative emotions: Score is low. Higher intensity = Lower score.
      // If intensity is 10 (very sad), score is 1. If intensity is 1 (slightly sad), score is 4.5.
      return Math.max(1, 5 - (power * 0.4));
      
    default:
      return 5;
  }
};

const Dashboard: React.FC<DashboardProps> = ({ sentimentHistory }) => {
  // Process data for the chart using the new Wellness Score logic
  const lineData = sentimentHistory.slice(-20).map((entry) => ({
    name: new Date(entry.detected_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
    // Use the raw score for "Intensity" tooltip, but we plot Wellness Score if we wanted to show progress
    // But typically users want to see the score they got. 
    // Let's visualize the "Wellness Score" instead of raw intensity to fix the "10/10 Neutral" bug.
    score: calculateWellnessScore(entry.sentiment, Number(entry.score)).toFixed(1),
    rawMood: entry.sentiment
  }));

  const pieDataMap: Record<string, number> = {};
  sentimentHistory.forEach(s => {
    pieDataMap[s.sentiment] = (pieDataMap[s.sentiment] || 0) + 1;
  });
  
  const pieData = Object.keys(pieDataMap).map(key => ({
    name: key,
    value: pieDataMap[key]
  }));

  const calculateAverage = () => {
    if (sentimentHistory.length === 0) return '0.0';
    
    const total = sentimentHistory.reduce((acc, curr) => {
      const val = calculateWellnessScore(curr.sentiment, Number(curr.score));
      return acc + val;
    }, 0);
    
    const avg = total / sentimentHistory.length;
    return Math.min(avg, 10).toFixed(1);
  };

  const averageScore = calculateAverage();

  const latestMood = sentimentHistory.length > 0 
    ? sentimentHistory[sentimentHistory.length-1].sentiment 
    : 'Unknown';

  return (
    <div className="p-6 pb-32 min-h-screen">
      <header className="mb-8 mt-4">
        <h1 className="text-4xl font-extrabold text-white mb-1 tracking-tight">Vibe Analytics</h1>
        <p className="text-slate-400 text-sm">Quantifying your emotional wellness.</p>
      </header>

      {sentimentHistory.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 text-center border-dashed border-2 border-slate-700/50">
          <div className="text-6xl mb-4 grayscale opacity-50">📊</div>
          <h2 className="text-xl font-bold text-white">No Data Yet</h2>
          <p className="text-slate-400 mt-2 text-sm">Chat with FeelsU to start tracking your vibe score.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          
          {/* Main Chart - Large Item */}
          <div className="glass-card rounded-3xl p-6 col-span-1 md:col-span-2 lg:col-span-2 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-6 opacity-20 pointer-events-none">
                <svg width="100" height="50" viewBox="0 0 100 50">
                   <path d="M0 25 Q 25 0 50 25 T 100 25" fill="none" stroke="white" strokeWidth="2" />
                </svg>
             </div>
            <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-teal-400"></span>
              Wellness Trend
            </h2>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={lineData}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2dd4bf" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#2dd4bf" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#f8fafc' }}
                    itemStyle={{ color: '#2dd4bf' }}
                    cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 2 }}
                    formatter={(value: any, name: any, props: any) => [value, `Mood: ${props.payload.rawMood}`]}
                  />
                  <Area type="monotone" dataKey="score" stroke="#2dd4bf" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Average Score - Small Item */}
          <div className="glass-card rounded-3xl p-6 flex flex-col items-center justify-center relative overflow-hidden group border-t-4 border-t-rose-400">
            <div className="absolute inset-0 bg-gradient-to-tr from-rose-500/10 to-orange-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <span className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2 z-10">Vibe Score</span>
            <div className="relative z-10 flex items-baseline gap-1">
                <span className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-400">{averageScore}</span>
            </div>
            <span className="text-xs text-rose-400 mt-2 z-10 font-bold tracking-wider">OUT OF 10</span>
          </div>

          {/* Latest Mood - Small Item */}
          <div className="glass-card rounded-3xl p-6 flex flex-col items-center justify-center border-t-4" style={{ borderColor: MOOD_COLORS[latestMood as keyof typeof MOOD_COLORS] || '#64748b' }}>
             <span className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">Current State</span>
             <span className="text-3xl font-bold text-white text-center tracking-tight">{latestMood}</span>
             <div className="mt-4 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] text-slate-300">Just Now</div>
          </div>

          {/* Pie Chart - Medium Item */}
          <div className="glass-card rounded-3xl p-6 col-span-1 md:col-span-2">
            <h2 className="text-lg font-bold text-white mb-4">Emotional Spectrum</h2>
            <div className="flex flex-row items-center justify-around">
               <div className="h-40 w-40 relative">
                 <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      innerRadius={55}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                      stroke="none"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={MOOD_COLORS[entry.name as keyof typeof MOOD_COLORS] || '#cbd5e1'} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', border: 'none' }} />
                  </PieChart>
                </ResponsiveContainer>
                {/* Center Text */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-50">
                  <span className="text-2xl">⚡</span>
                </div>
               </div>
               
               <div className="flex flex-col gap-2">
                  {pieData.map((entry) => (
                  <div key={entry.name} className="flex items-center gap-2 text-xs text-slate-300 font-medium">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: MOOD_COLORS[entry.name as keyof typeof MOOD_COLORS] || '#cbd5e1' }}></div>
                    {entry.name} <span className="text-slate-500">({entry.value})</span>
                  </div>
                ))}
               </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default Dashboard;