
import React, { useState, useEffect } from 'react';
import { JournalEntry } from '../types';
import { analyzeJournalEntry } from '../services/gemini';
import { auth, saveJournalEntry } from '../services/firebase';

interface JournalProps {
  entries: JournalEntry[];
  setEntries: React.Dispatch<React.SetStateAction<JournalEntry[]>>;
}

const Journal: React.FC<JournalProps> = ({ entries, setEntries }) => {
  const [newEntry, setNewEntry] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [viewMode, setViewMode] = useState<'LIST' | 'WRITE'>('LIST');

  const handleSave = async () => {
    if (!newEntry.trim()) return;
    setAnalyzing(true);

    const entryId = Date.now().toString();
    const rawEntry: JournalEntry = {
      id: entryId,
      content: newEntry,
      timestamp: Date.now()
    };

    try {
      // AI Processing
      const analysis = await analyzeJournalEntry(newEntry);
      
      const processedEntry: JournalEntry = {
        ...rawEntry,
        sentiment: analysis.sentiment as any,
        insight: analysis.insight,
        keywords: analysis.keywords
      };

      // SAVE TO DB
      if (auth.currentUser) {
        await saveJournalEntry(auth.currentUser.uid, processedEntry);
      }

      setEntries(prev => [processedEntry, ...prev]);
      setNewEntry('');
      setViewMode('LIST');
    } catch (e) {
      // Fallback save raw
      if (auth.currentUser) {
        await saveJournalEntry(auth.currentUser.uid, rawEntry);
      }
      setEntries(prev => [rawEntry, ...prev]);
      setViewMode('LIST');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="h-full bg-slate-900 pb-24 overflow-y-auto">
      {viewMode === 'LIST' ? (
        <div className="p-4 max-w-2xl mx-auto space-y-6">
          <header className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-white mb-1">Journal</h1>
              <p className="text-slate-400 text-sm">Your private thoughts, safe & stored locally.</p>
            </div>
            <button 
              onClick={() => setViewMode('WRITE')}
              className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-full w-12 h-12 flex items-center justify-center shadow-lg shadow-indigo-500/20 transition-all active:scale-95"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            </button>
          </header>

          {entries.length === 0 ? (
             <div className="text-center py-20 bg-slate-800/50 rounded-2xl border border-slate-800 border-dashed">
                <p className="text-slate-500">No entries yet. Write your first thought!</p>
             </div>
          ) : (
            <div className="space-y-4">
              {entries.map(entry => (
                <div key={entry.id} className="bg-slate-800 rounded-2xl p-5 border border-slate-700 animate-fade-in">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs text-slate-500 font-medium">
                      {new Date(entry.timestamp).toLocaleDateString()} • {new Date(entry.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </span>
                    {entry.sentiment && (
                       <span className="px-2 py-0.5 rounded text-[10px] bg-slate-700 text-slate-300 border border-slate-600 uppercase tracking-wide">
                        {entry.sentiment}
                       </span>
                    )}
                  </div>
                  <p className="text-slate-200 text-sm leading-relaxed whitespace-pre-wrap mb-4 font-light">
                    {entry.content}
                  </p>
                  
                  {(entry.insight || (entry.keywords && entry.keywords.length > 0)) && (
                    <div className="bg-slate-900/50 rounded-xl p-3 border border-slate-700/50 text-xs">
                       {entry.insight && (
                         <div className="flex gap-2 mb-2">
                            <span className="text-indigo-400 font-bold">Insight:</span>
                            <span className="text-slate-400 italic">{entry.insight}</span>
                         </div>
                       )}
                       {entry.keywords && (
                         <div className="flex flex-wrap gap-2">
                           {entry.keywords.map(k => (
                             <span key={k} className="px-2 py-0.5 bg-slate-800 rounded-md text-slate-500">#{k}</span>
                           ))}
                         </div>
                       )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="p-4 max-w-2xl mx-auto h-full flex flex-col">
          <div className="flex items-center gap-2 mb-4">
             <button onClick={() => setViewMode('LIST')} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <h2 className="font-bold text-lg">New Entry</h2>
          </div>
          
          <div className="flex-1 bg-slate-800 rounded-2xl border border-slate-700 p-4 mb-4 flex flex-col">
            <textarea
              className="flex-1 bg-transparent text-white resize-none focus:outline-none placeholder-slate-600 leading-relaxed"
              placeholder="How are you really feeling? (Only you can see this)"
              value={newEntry}
              onChange={(e) => setNewEntry(e.target.value)}
            />
            <div className="flex justify-end pt-2 border-t border-slate-700 mt-2">
               <span className="text-xs text-slate-500">{newEntry.length} chars</span>
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={!newEntry.trim() || analyzing}
            className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
              !newEntry.trim() ? 'bg-slate-800 text-slate-600' : 'bg-indigo-600 text-white shadow-lg hover:bg-indigo-500'
            }`}
          >
            {analyzing ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
                Analyzing...
              </>
            ) : (
              'Save Entry'
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default Journal;
