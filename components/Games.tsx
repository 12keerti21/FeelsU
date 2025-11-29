import React, { useState, useEffect } from 'react';
import { POSITIVE_WORDS, MEMORY_CARDS } from '../constants';

const Games: React.FC = () => {
  const [activeGame, setActiveGame] = useState<'NONE' | 'BREATH' | 'FOCUS' | 'MEMORY'>('NONE');

  return (
    <div className="h-full bg-slate-900 text-white pb-24 overflow-y-auto">
      {activeGame === 'NONE' ? (
        <div className="p-6 max-w-2xl mx-auto">
          <header className="mb-8">
            <h1 className="text-2xl font-bold mb-1">Mind Games</h1>
            <p className="text-slate-400 text-sm">Quick activities to reset your brain.</p>
          </header>
          
          <div className="grid gap-4">
            <button onClick={() => setActiveGame('BREATH')} className="bg-slate-800 p-6 rounded-2xl border border-slate-700 text-left hover:border-indigo-500/50 transition-all group">
              <div className="w-12 h-12 bg-indigo-500/20 rounded-full flex items-center justify-center text-indigo-400 mb-4 group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <h3 className="font-bold text-lg text-slate-100">4-7-8 Breathing</h3>
              <p className="text-slate-400 text-sm mt-1">Visual pacer to calm your nervous system instantly.</p>
            </button>

            <button onClick={() => setActiveGame('FOCUS')} className="bg-slate-800 p-6 rounded-2xl border border-slate-700 text-left hover:border-emerald-500/50 transition-all group">
              <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 mb-4 group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <h3 className="font-bold text-lg text-slate-100">Focus Shifter</h3>
              <p className="text-slate-400 text-sm mt-1">Break negative thought loops by spotting positive words.</p>
            </button>

             <button onClick={() => setActiveGame('MEMORY')} className="bg-slate-800 p-6 rounded-2xl border border-slate-700 text-left hover:border-pink-500/50 transition-all group">
              <div className="w-12 h-12 bg-pink-500/20 rounded-full flex items-center justify-center text-pink-400 mb-4 group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" /></svg>
              </div>
              <h3 className="font-bold text-lg text-slate-100">Memory Match</h3>
              <p className="text-slate-400 text-sm mt-1">Distract your mind with a quick pattern game.</p>
            </button>
          </div>
        </div>
      ) : (
        <div className="h-full flex flex-col">
          <div className="p-4 border-b border-slate-800 flex items-center gap-2">
            <button onClick={() => setActiveGame('NONE')} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <h2 className="font-bold text-lg">
              {activeGame === 'BREATH' ? 'Breathe' : activeGame === 'FOCUS' ? 'Focus Shift' : 'Memory Match'}
            </h2>
          </div>
          <div className="flex-1 flex items-center justify-center p-4">
            {activeGame === 'BREATH' && <BreathingGame />}
            {activeGame === 'FOCUS' && <FocusGame />}
            {activeGame === 'MEMORY' && <MemoryGame />}
          </div>
        </div>
      )}
    </div>
  );
};

// --- SUB-COMPONENTS ---

const BreathingGame: React.FC = () => {
  const [phase, setPhase] = useState('Inhale (4s)');
  
  useEffect(() => {
    const cycle = () => {
      setPhase('Inhale (4s)');
      setTimeout(() => {
        setPhase('Hold (7s)');
        setTimeout(() => {
          setPhase('Exhale (8s)');
        }, 7000);
      }, 4000);
    };
    cycle();
    const interval = setInterval(cycle, 19000); // 4+7+8 = 19s
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center">
      <div className="relative flex items-center justify-center w-64 h-64">
        {/* Animated Circle using CSS in index.html or inline style if supported */}
        <div className="absolute inset-0 bg-indigo-500/30 rounded-full animate-breath-circle"></div>
        <div className="absolute w-32 h-32 bg-indigo-500 rounded-full shadow-[0_0_50px_rgba(99,102,241,0.5)]"></div>
        <div className="z-10 text-xl font-bold text-white tracking-wider">{phase}</div>
      </div>
      <p className="mt-8 text-slate-400 text-center max-w-xs">Follow the circle. Breathe in when it expands, hold, and breathe out when it shrinks.</p>
    </div>
  );
};

const FocusGame: React.FC = () => {
  const [words, setWords] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [gameState, setGameState] = useState<'PLAY' | 'OVER'>('PLAY');

  const generateGrid = () => {
    // Mix of positive and neutral/distractor words
    const distractors = ["Door", "Table", "Cloud", "Walk", "Pen", "Paper", "Road", "Lamp"];
    const pool = [...POSITIVE_WORDS, ...distractors].sort(() => 0.5 - Math.random()).slice(0, 16);
    setWords(pool);
  };

  useEffect(() => {
    generateGrid();
    const timer = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          setGameState('OVER');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleWordClick = (word: string) => {
    if (gameState === 'OVER') return;
    if (POSITIVE_WORDS.includes(word)) {
      setScore(s => s + 1);
      // Regenerate specific word or whole grid? Let's just animate or feedback. 
      // For simplicity, simple flash.
      generateGrid();
    }
  };

  return (
    <div className="w-full max-w-sm">
      <div className="flex justify-between mb-4 font-bold text-lg">
        <span>Score: <span className="text-indigo-400">{score}</span></span>
        <span>Time: <span className={timeLeft < 10 ? "text-red-400" : "text-slate-200"}>{timeLeft}s</span></span>
      </div>
      
      {gameState === 'PLAY' ? (
        <div className="grid grid-cols-4 gap-3">
          {words.map((w, i) => (
            <button
              key={i}
              onClick={() => handleWordClick(w)}
              className="aspect-square flex items-center justify-center bg-slate-800 rounded-lg text-xs md:text-sm font-medium hover:bg-slate-700 active:scale-95 transition-all border border-slate-700"
            >
              {w}
            </button>
          ))}
        </div>
      ) : (
        <div className="text-center bg-slate-800 p-8 rounded-2xl border border-slate-700">
          <h3 className="text-2xl font-bold mb-2">Time's Up!</h3>
          <p className="text-slate-400 mb-6">You found {score} positive vibes.</p>
          <button onClick={() => { setGameState('PLAY'); setScore(0); setTimeLeft(30); generateGrid(); }} className="bg-indigo-600 text-white px-6 py-3 rounded-full font-medium hover:bg-indigo-500">Play Again</button>
        </div>
      )}
      <p className="text-center text-xs text-slate-500 mt-6">Tap only the positive words!</p>
    </div>
  );
};

const MemoryGame: React.FC = () => {
  const [cards, setCards] = useState<{id: number, content: string, flipped: boolean, matched: boolean}[]>([]);
  const [choiceOne, setChoiceOne] = useState<any>(null);
  const [choiceTwo, setChoiceTwo] = useState<any>(null);
  const [disabled, setDisabled] = useState(false);

  const shuffleCards = () => {
    const shuffled = [...MEMORY_CARDS, ...MEMORY_CARDS]
      .sort(() => Math.random() - 0.5)
      .map((card) => ({ id: Math.random(), content: card, flipped: false, matched: false }));
    
    setChoiceOne(null);
    setChoiceTwo(null);
    setCards(shuffled);
  };

  useEffect(() => {
    shuffleCards();
  }, []);

  const handleChoice = (card: any) => {
    choiceOne ? setChoiceTwo(card) : setChoiceOne(card);
  };

  useEffect(() => {
    if (choiceOne && choiceTwo) {
      setDisabled(true);
      if (choiceOne.content === choiceTwo.content) {
        setCards(prev => prev.map(card => 
          card.content === choiceOne.content ? {...card, matched: true} : card
        ));
        resetTurn();
      } else {
        setTimeout(() => resetTurn(), 1000);
      }
    }
  }, [choiceOne, choiceTwo]);

  const resetTurn = () => {
    setChoiceOne(null);
    setChoiceTwo(null);
    setDisabled(false);
  };

  const isCompleted = cards.length > 0 && cards.every(c => c.matched);

  return (
    <div className="w-full max-w-sm flex flex-col items-center">
      {isCompleted ? (
         <div className="text-center bg-slate-800 p-8 rounded-2xl border border-slate-700 animate-fade-in">
          <div className="text-4xl mb-4">🎉</div>
          <h3 className="text-2xl font-bold mb-2">Great Memory!</h3>
          <button onClick={shuffleCards} className="bg-indigo-600 text-white px-6 py-3 rounded-full font-medium hover:bg-indigo-500 mt-4">Play Again</button>
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-3 w-full">
          {cards.map(card => (
            <div 
              key={card.id} 
              className="relative aspect-square cursor-pointer"
              onClick={() => !disabled && !card.flipped && !card.matched && handleChoice(card)}
            >
              <div className={`w-full h-full rounded-lg transition-all duration-300 transform ${card.flipped || card === choiceOne || card === choiceTwo || card.matched ? 'rotate-y-180 bg-indigo-600' : 'bg-slate-700'} flex items-center justify-center border border-slate-600`}>
                {(card.flipped || card === choiceOne || card === choiceTwo || card.matched) ? (
                  <span className="text-2xl">{card.content}</span>
                ) : (
                  <span className="text-slate-500 text-xs font-bold">?</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="mt-6 flex gap-4">
        <button onClick={shuffleCards} className="text-xs text-slate-400 hover:text-white underline">Reset Game</button>
      </div>
    </div>
  );
};

export default Games;