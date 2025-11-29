import React, { useState } from 'react';
import { DailyWin } from '../types';
import { STATIC_TIPS } from '../constants';

const Tools: React.FC = () => {
  const [wins, setWins] = useState<DailyWin[]>(() => {
     const saved = localStorage.getItem('mindmate_wins');
     return saved ? JSON.parse(saved) : [];
  });
  const [winInput, setWinInput] = useState('');

  const addWin = () => {
    if (!winInput.trim()) return;
    const newWin = { id: Date.now().toString(), text: winInput, completed: true };
    const updated = [newWin, ...wins];
    setWins(updated);
    localStorage.setItem('mindmate_wins', JSON.stringify(updated));
    setWinInput('');
  };

  const removeWin = (id: string) => {
    const updated = wins.filter(w => w.id !== id);
    setWins(updated);
    localStorage.setItem('mindmate_wins', JSON.stringify(updated));
  };

  return (
    <div className="p-4 pb-24 bg-slate-900 min-h-screen max-w-2xl mx-auto space-y-8">
       <header>
        <h1 className="text-2xl font-bold text-white mb-1">Habits & Wins</h1>
        <p className="text-slate-400 text-sm">Build consistency with small victories.</p>
      </header>

      {/* Daily Wins Section */}
      <section>
        <div className="bg-gradient-to-br from-indigo-900/40 to-purple-900/40 rounded-2xl p-6 border border-indigo-500/20">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            🏆 Daily Wins
          </h2>
          
          <div className="flex gap-2 mb-4">
            <input 
              type="text" 
              value={winInput}
              onChange={(e) => setWinInput(e.target.value)}
              placeholder="I made my bed..."
              className="flex-1 bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-2 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-sm"
              onKeyDown={(e) => e.key === 'Enter' && addWin()}
            />
            <button 
              onClick={addWin}
              className="bg-indigo-600 text-white p-2 rounded-xl hover:bg-indigo-500"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            </button>
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
            {wins.length === 0 ? (
              <p className="text-slate-500 text-xs italic text-center py-4">No wins yet. Celebrate something small!</p>
            ) : (
              wins.map(win => (
                <div key={win.id} className="flex justify-between items-center bg-slate-900/80 p-3 rounded-lg border border-slate-700/50 animate-fade-in-up">
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                    </div>
                    <span className="text-sm text-slate-200">{win.text}</span>
                  </div>
                  <button onClick={() => removeWin(win.id)} className="text-slate-600 hover:text-red-400 px-2">
                    &times;
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Micro Habits / Tips Section */}
      <section>
        <h2 className="text-lg font-semibold text-slate-200 mb-4">Micro-Habits</h2>
        <div className="grid gap-4">
          {STATIC_TIPS.map((tip, index) => (
            <div key={index} className="bg-slate-800 rounded-xl p-5 border border-slate-700 hover:border-slate-600 transition-colors">
              <div className="flex justify-between items-start mb-2">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wide
                  ${tip.category === 'Mindfulness' ? 'bg-indigo-500/10 text-indigo-300' : 
                    tip.category === 'Physical' ? 'bg-emerald-500/10 text-emerald-300' : 
                    'bg-orange-500/10 text-orange-300'}`}>
                  {tip.category}
                </span>
                <span className="text-[10px] text-slate-500 flex items-center gap-1">
                  ⏱ {tip.duration}
                </span>
              </div>
              <h3 className="font-semibold text-slate-200 mb-1">{tip.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{tip.description}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-8 bg-slate-800 rounded-xl p-6 border border-slate-700">
        <h3 className="font-semibold text-white mb-2 text-sm">Emergency Support</h3>
        <p className="text-xs text-slate-400 mb-4">You are not alone. Help is available 24/7.</p>
         <a href="tel:988" className="block w-full bg-slate-700 hover:bg-slate-600 text-slate-200 text-center py-3 rounded-lg text-sm font-medium transition-colors">
             Call 988 (Crisis Lifeline)
         </a>
      </div>
    </div>
  );
};

export default Tools;