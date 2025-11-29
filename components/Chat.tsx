import React, { useState, useRef, useEffect } from 'react';
import { Message, AIResponseSchema, SentimentData, Persona } from '../types';
import { sendMessageToGemini } from '../services/gemini';
import { TRIGGER_WORDS } from '../constants';
import Avatar from './Avatar';

interface ChatProps {
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
  onSentimentDetected: (data: SentimentData) => void;
}

const Chat: React.FC<ChatProps> = ({ messages, setMessages, onSentimentDetected }) => {
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isVentMode, setIsVentMode] = useState(false);
  const [currentPersona, setCurrentPersona] = useState<Persona>('Friend');
  const [showPersonaMenu, setShowPersonaMenu] = useState(false);
  const [avatarState, setAvatarState] = useState<'idle' | 'listening' | 'thinking' | 'speaking'>('idle');
  const [lastSentiment, setLastSentiment] = useState<string>('Neutral');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userText = inputValue.trim();
    setInputValue('');
    setAvatarState('thinking');
    
    const newUserMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: userText,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, newUserMsg]);

    // TRIGGER WORD DETECTION
    const detectedTrigger = TRIGGER_WORDS.find(w => userText.toLowerCase().includes(w));
    if (detectedTrigger) {
      setTimeout(() => {
        const safetyMsg: Message = {
          id: (Date.now() + 1).toString(),
          role: 'model',
          text: "I hear that you're in a really tough spot. Please, take a deep breath. \n\nIf you feel unsafe, text 988 immediately.\n\nWould you like to try a 4-7-8 breathing exercise together right now?",
          timestamp: Date.now()
        };
        setMessages(prev => [...prev, safetyMsg]);
        setAvatarState('idle');
      }, 1000);
      return;
    }

    setIsLoading(true);

    try {
      const history = messages.slice(-10).map(m => ({
        role: m.role,
        text: m.text
      }));

      const response: AIResponseSchema = await sendMessageToGemini(history, userText, currentPersona, isVentMode);

      setAvatarState('speaking');
      setLastSentiment(response.sentiment);

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.reply,
        timestamp: Date.now(),
      };

      setMessages(prev => [...prev, aiMsg]);
      
      onSentimentDetected({
        sentiment: response.sentiment,
        score: response.sentimentScore,
        detected_at: Date.now()
      });

      // Reset avatar after reading time approx
      setTimeout(() => setAvatarState('idle'), 3000);

    } catch (error) {
      console.error("Chat Error", error);
      setAvatarState('idle');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full relative overflow-hidden bg-transparent">
      
      {/* 3D Avatar Area */}
      <div className="absolute top-0 inset-x-0 h-[45%] z-0 opacity-80 pointer-events-none">
        <div className="w-full h-full relative">
           <Avatar state={avatarState} sentiment={lastSentiment} />
           {/* Fade out at bottom of avatar area */}
           <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-b from-transparent to-[#020203]"></div>
        </div>
      </div>

      {/* Header */}
      <div className="flex-none px-5 py-6 z-20 flex justify-between items-start bg-gradient-to-b from-[#020203]/90 to-transparent">
        <div className="flex flex-col">
            <h1 className="text-5xl md:text-6xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-[var(--neon-peach)] via-[var(--neon-rose)] to-purple-500 neon-title" style={{lineHeight: 1.1}}>
              FeelsU
            </h1>
            <div className="flex items-center gap-2 mt-1">
               <div className="px-3 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] text-[var(--neon-teal)] font-bold tracking-widest uppercase">
                  {currentPersona}
               </div>
               {isVentMode && (
                 <div className="px-3 py-0.5 rounded-full bg-purple-500/20 border border-purple-500/30 text-[10px] text-purple-300 font-bold tracking-widest uppercase animate-pulse">
                    Vent Mode
                 </div>
               )}
            </div>
        </div>
        
        <div className="flex gap-2 mt-2">
           <button 
             onClick={() => setShowPersonaMenu(!showPersonaMenu)}
             className="w-10 h-10 rounded-full glass-card flex items-center justify-center text-white hover:bg-white/10 transition-colors"
           >
             <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>
           </button>
           <button
             onClick={() => setIsVentMode(!isVentMode)}
             className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${isVentMode ? 'bg-[var(--neon-rose)] text-white shadow-lg shadow-rose-500/40' : 'glass-card text-slate-400'}`}
           >
             {isVentMode ? '🤫' : '💬'}
           </button>
        </div>
      </div>

       {/* Persona Menu Overlay */}
       {showPersonaMenu && (
          <div className="absolute top-20 right-4 glass-card p-2 rounded-2xl flex flex-col gap-1 w-48 z-40 animate-enter origin-top-right">
            {(['Friend', 'Coach', 'Therapist', 'Minimalist'] as Persona[]).map(p => (
              <button
                key={p}
                onClick={() => { setCurrentPersona(p); setShowPersonaMenu(false); }}
                className={`text-left px-4 py-3 rounded-xl text-sm font-medium transition-colors ${currentPersona === p ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white' : 'text-slate-300 hover:bg-white/5'}`}
              >
                {p}
              </button>
            ))}
          </div>
        )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 pt-32 pb-32 space-y-6 z-10 relative">
         {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center px-6 mt-10 opacity-70">
             <p className="text-slate-400 font-light text-lg">Talk to the void.<br/>It listens back.</p>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-enter`}
          >
            <div
              className={`max-w-[85%] md:max-w-[70%] px-6 py-4 shadow-xl backdrop-blur-md ${
                msg.role === 'user'
                  ? 'glass-bubble-user text-white rounded-[26px] rounded-br-none'
                  : 'glass-bubble-ai text-slate-100 rounded-[26px] rounded-bl-none border-l-2 border-l-[var(--neon-teal)]'
              }`}
            >
              <p className="text-[15px] leading-relaxed whitespace-pre-wrap font-medium tracking-wide">{msg.text}</p>
              <p className="text-[9px] opacity-40 mt-2 text-right uppercase tracking-widest">
                {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </p>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start animate-enter">
            <div className="glass-bubble-ai px-5 py-4 rounded-[24px] rounded-bl-sm flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-[var(--neon-teal)] rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-[var(--neon-teal)] rounded-full animate-bounce delay-100"></span>
              <span className="w-1.5 h-1.5 bg-[var(--neon-teal)] rounded-full animate-bounce delay-200"></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="fixed bottom-24 left-0 right-0 px-4 z-40 max-w-3xl mx-auto w-full">
         <div className="glass-card rounded-[2.5rem] p-1.5 pl-6 flex items-end gap-2 shadow-2xl shadow-black/60 border-t border-white/10">
           <textarea
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                setAvatarState(e.target.value.length > 0 ? 'listening' : 'idle');
              }}
              onKeyDown={handleKeyDown}
              onBlur={() => setAvatarState('idle')}
              placeholder="What's on your mind?"
              className="flex-1 bg-transparent text-white placeholder-slate-500 focus:outline-none py-4 max-h-32 min-h-[56px] resize-none overflow-hidden text-lg"
              rows={1}
            />
            <button
              onClick={handleSend}
              disabled={!inputValue.trim() || isLoading}
              className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 flex-shrink-0 ${
                !inputValue.trim() || isLoading
                  ? 'bg-white/5 text-slate-600'
                  : 'bg-gradient-to-tr from-[var(--neon-peach)] to-[var(--neon-rose)] text-white hover:scale-105 shadow-[0_0_20px_rgba(251,146,60,0.4)]'
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
            </button>
         </div>
      </div>
    </div>
  );
};

export default Chat;