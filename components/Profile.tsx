
import React, { useMemo } from 'react';
import { UserProfile, SentimentData, MOOD_COLORS } from '../types';
import { logoutUser } from '../services/firebase';

interface ProfileProps {
  userProfile: UserProfile;
  sentimentHistory: SentimentData[];
}

const Profile: React.FC<ProfileProps> = ({ userProfile, sentimentHistory }) => {
  const joinDate = new Date(userProfile.createdAt).toLocaleDateString('en-US', { 
    month: 'long', 
    year: 'numeric' 
  });

  const moodCount = sentimentHistory.length;
  const recentMood = sentimentHistory.length > 0 ? sentimentHistory[sentimentHistory.length - 1].sentiment : 'Unknown';

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  // Streak Calculation
  const streak = useMemo(() => {
    if (sentimentHistory.length === 0) return 0;
    
    // Get unique dates (ignoring time) from history
    const uniqueDates = Array.from(new Set(
        sentimentHistory.map(s => new Date(s.detected_at).toDateString())
    )).map((dateStr: string) => new Date(dateStr).getTime());

    // Sort descending (newest first)
    uniqueDates.sort((a, b) => b - a);

    const today = new Date().setHours(0,0,0,0);
    const yesterday = new Date(Date.now() - 86400000).setHours(0,0,0,0);
    
    // If the most recent entry isn't today or yesterday, streak is broken
    // (We accept yesterday to keep streak alive if user hasn't checked in YET today)
    if (uniqueDates[0] !== today && uniqueDates[0] !== yesterday) {
        return 0;
    }

    let currentStreak = 1;
    for (let i = 0; i < uniqueDates.length - 1; i++) {
        const diff = uniqueDates[i] - uniqueDates[i+1];
        // 86400000 ms = 1 day
        // Allow for +/- 1 hour variance due to DST changes if strictly needed, but roughly:
        if (Math.abs(diff - 86400000) < 3600000) {
            currentStreak++;
        } else {
            break;
        }
    }
    return currentStreak;
  }, [sentimentHistory]);

  // Generate Mental Health Summary based on data
  const mentalHealthSummary = useMemo(() => {
    if (sentimentHistory.length === 0) {
      return "No data available yet. Start tracking your mood to get personalized insights!";
    }

    // Calculate frequencies
    const counts: Record<string, number> = {};
    let totalScore = 0;
    
    sentimentHistory.forEach(s => {
      counts[s.sentiment] = (counts[s.sentiment] || 0) + 1;
      totalScore += Number(s.score) || 0;
    });

    // Find dominant mood
    const dominantMood = Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);
    const avgScore = (totalScore / sentimentHistory.length).toFixed(1);

    let narrative = `You have checked in ${sentimentHistory.length} times. `;
    
    // Construct narrative
    if (dominantMood === 'Happy' || dominantMood === 'Hopeful' || dominantMood === 'Calm') {
      narrative += `Your dominant mood is ${dominantMood}, which is fantastic! `;
      if (Number(avgScore) > 7) {
        narrative += "You are maintaining high positive energy. Keep doing what you're doing.";
      } else {
        narrative += "You're finding balance, though there's room to boost your energy levels.";
      }
    } else if (dominantMood === 'Neutral') {
      narrative += "You've been feeling mostly Neutral lately. ";
      narrative += "This stability is good, but try exploring activities that spark joy to elevate your mood.";
    } else {
      narrative += `You've been experiencing feelings of ${dominantMood} frequently. `;
      narrative += "It's completely valid to feel this way. Consider using the 'Venting' chat mode or the breathing exercises in the Games tab.";
    }

    return narrative;
  }, [sentimentHistory]);

  // Export Function
  const handleExport = () => {
    const exportData = {
        userProfile: {
            name: userProfile.displayName,
            email: userProfile.email,
            joined: new Date(userProfile.createdAt).toISOString()
        },
        mentalHealthSummary,
        sentimentHistory,
        stats: {
          totalCheckIns: moodCount,
          currentStreak: streak
        },
        generatedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `feelsu_data_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 pb-24 min-h-screen">
      <header className="mb-8 flex justify-between items-center mt-2">
        <h1 className="text-2xl font-bold">Profile</h1>
        <button onClick={handleLogout} className="text-xs font-bold text-rose-400 hover:text-rose-300 uppercase tracking-widest border border-rose-500/30 px-4 py-2 rounded-full hover:bg-rose-500/10 transition-colors">
          Log Out
        </button>
      </header>

      {/* Hero Card */}
      <div className="glass-card rounded-3xl p-8 mb-6 relative overflow-hidden flex flex-col items-center text-center">
        <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-[var(--neon-teal)]/20 to-transparent"></div>
        
        <div className="relative z-10 w-24 h-24 rounded-full bg-gradient-to-tr from-[var(--neon-peach)] to-[var(--neon-rose)] p-1 mb-4 shadow-xl">
           <div className="w-full h-full rounded-full bg-black flex items-center justify-center text-4xl overflow-hidden font-bold">
             {/* Simple Avatar Placeholder based on name initials */}
             {userProfile.displayName ? userProfile.displayName.substring(0,2).toUpperCase() : 'U'}
           </div>
        </div>

        <h2 className="text-2xl font-bold text-white mb-1 relative z-10">
          {userProfile.displayName || "Vibe Explorer"}
        </h2>
        <p className="text-slate-400 text-sm mb-4 relative z-10">{userProfile.email}</p>
        
        <div className="inline-block px-4 py-1 rounded-full bg-white/10 text-xs text-slate-300 font-medium border border-white/5">
          Joined {joinDate}
        </div>
      </div>

      {/* Mental Health Summary Section */}
      <div className="glass-card rounded-2xl p-6 border border-white/5 mb-6 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--neon-peach)]/10 rounded-full blur-2xl -mr-10 -mt-10 group-hover:bg-[var(--neon-peach)]/20 transition-colors"></div>
        <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2 relative z-10">
          <span className="text-xl">🧠</span> Mind Insight
        </h3>
        <p className="text-slate-300 text-sm leading-relaxed relative z-10">
          {mentalHealthSummary}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="glass-card rounded-2xl p-4 border border-white/5 flex flex-col items-center justify-center text-center">
           <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Total Vibes</p>
           <p className="text-2xl font-black text-white">{moodCount}</p>
        </div>

        {/* New Streak Card */}
         <div className="glass-card rounded-2xl p-4 border border-white/5 flex flex-col items-center justify-center text-center relative overflow-hidden">
           <div className="absolute inset-0 bg-orange-500/5"></div>
           <p className="text-[10px] text-orange-400 uppercase font-bold mb-1 z-10">Day Streak</p>
           <div className="flex items-center gap-1 z-10">
              <span className="text-2xl font-black text-white">{streak}</span>
              <span className="text-lg">🔥</span>
           </div>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-white/5 flex flex-col items-center justify-center text-center">
           <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Current Mood</p>
           <p className="text-lg font-bold truncate w-full" style={{ color: MOOD_COLORS[recentMood as keyof typeof MOOD_COLORS] || 'white' }}>
             {recentMood}
           </p>
        </div>
      </div>

      {/* Account Settings Section */}
      <div className="glass-card rounded-2xl p-6 border border-white/5">
        <h3 className="text-lg font-bold text-white mb-4">Account Details</h3>
        
        <div className="space-y-4">
          <div className="flex justify-between items-center py-2 border-b border-white/5">
            <span className="text-slate-400 text-sm">Full Name</span>
            <span className="text-white text-sm font-medium">{userProfile.displayName}</span>
          </div>
           <div className="flex justify-between items-center py-2 border-b border-white/5">
            <span className="text-slate-400 text-sm">Email Address</span>
            <span className="text-white text-sm font-medium">{userProfile.email}</span>
          </div>
           <div className="flex justify-between items-center py-2 border-b border-white/5">
            <span className="text-slate-400 text-sm">Membership</span>
            <span className="px-2 py-0.5 rounded text-[10px] bg-[var(--neon-teal)] text-black font-bold uppercase">Free</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-white/5">
             <span className="text-slate-400 text-sm">Data & Privacy</span>
             <button 
                onClick={handleExport}
                className="text-xs font-bold text-[var(--neon-peach)] hover:text-orange-300 flex items-center gap-1 bg-white/5 px-3 py-1.5 rounded-lg border border-white/10 hover:bg-white/10 transition-all"
             >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                Export Analysis
             </button>
          </div>
        </div>
      </div>

       <div className="mt-8 text-center">
         <p className="text-[10px] text-slate-600">FeelsU v1.0.0 • Made with ❤️</p>
       </div>
    </div>
  );
};

export default Profile;
    