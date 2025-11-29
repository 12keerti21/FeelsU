
import React, { useState } from 'react';
import { DailyCheckIn, CheckInAnalysis } from '../types';
import { analyzeDailyCheckIn } from '../services/gemini';

interface OnboardingProps {
  onComplete: (data: DailyCheckIn) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<CheckInAnalysis | null>(null);

  // Initial State based on requirements
  const [data, setData] = useState<DailyCheckIn>({
    screenTime: '',
    screenType: 'Mixed',
    doomScrollEffect: undefined,
    mood: '',
    mentalTiredness: 5,
    overwhelmed: false,
    lonely: false,
    proudMoment: '',
    meaningfulInteraction: false,
    supportNeeded: 'Just Talk',
    timestamp: Date.now()
  });

  const handleNext = async () => {
    if (step < 3) {
      setStep(prev => prev + 1);
    } else {
      await handleSubmit();
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(prev => prev - 1);
  };

  const handleSubmit = async () => {
    setIsAnalyzing(true);
    // Call Gemini
    const result = await analyzeDailyCheckIn(data);
    setAnalysisResult(result);
    setIsAnalyzing(false);
  };

  const finish = () => {
    onComplete(data);
  };

  const updateData = (key: keyof DailyCheckIn, value: any) => {
    setData(prev => ({ ...prev, [key]: value }));
  };

  // --- Step Components ---

  const Step1Digital = () => (
    <div className="space-y-6 animate-fade-in">
      <div>
        <label className="block text-sm font-semibold text-slate-300 mb-3">How many hours on your phone today?</label>
        <div className="grid grid-cols-4 gap-2">
          {['0-2', '2-4', '4-6', '6+'].map(opt => (
            <button
              key={opt}
              onClick={() => updateData('screenTime', opt)}
              className={`py-3 rounded-xl border transition-all ${data.screenTime === opt ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'}`}
            >
              {opt}h
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-300 mb-3">Was it productive or doom-scrolling?</label>
        <div className="flex gap-2">
           {['Productive', 'Mixed', 'Doom-scrolling'].map(opt => (
             <button
              key={opt}
              onClick={() => updateData('screenType', opt)}
              className={`flex-1 py-3 px-2 text-xs md:text-sm rounded-xl border transition-all ${data.screenType === opt ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'}`}
             >
               {opt}
             </button>
           ))}
        </div>
      </div>

      {data.screenType === 'Doom-scrolling' && (
        <div className="animate-fade-in-up">
           <label className="block text-sm font-semibold text-slate-300 mb-3">Did it affect your mood?</label>
           <div className="flex gap-2">
            {['Yes', 'Maybe', 'No'].map(opt => (
              <button
                key={opt}
                onClick={() => updateData('doomScrollEffect', opt)}
                className={`flex-1 py-2 rounded-lg border text-sm transition-all ${data.doomScrollEffect === opt ? 'bg-purple-600 border-purple-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
              >
                {opt}
              </button>
            ))}
           </div>
        </div>
      )}
    </div>
  );

  const Step2Mental = () => (
    <div className="space-y-6 animate-fade-in">
      <div>
        <label className="block text-sm font-semibold text-slate-300 mb-3">Current Mood Rating</label>
        <div className="grid grid-cols-2 gap-3">
          {['Calm 😌', 'Happy 😃', 'Stressed 😫', 'Sad 😢', 'Anxious 😰', 'Motivated 🚀'].map(m => (
            <button
              key={m}
              onClick={() => updateData('mood', m)}
              className={`p-3 text-left rounded-xl border transition-all ${data.mood === m ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'}`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-300 mb-2">Mental Tiredness (1 = Fresh, 10 = Drained)</label>
        <input 
          type="range" min="1" max="10" 
          value={data.mentalTiredness} 
          onChange={(e) => updateData('mentalTiredness', parseInt(e.target.value))}
          className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
        />
        <div className="text-center text-indigo-400 font-bold mt-2">{data.mentalTiredness}/10</div>
      </div>

      <div className="flex items-center justify-between bg-slate-800 p-4 rounded-xl border border-slate-700">
        <span className="text-sm text-slate-300">Did you feel overwhelmed today?</span>
        <div className="flex gap-2">
           <button onClick={() => updateData('overwhelmed', true)} className={`px-4 py-1.5 rounded-lg text-xs ${data.overwhelmed ? 'bg-red-500/20 text-red-300 border border-red-500/50' : 'bg-slate-700 text-slate-400'}`}>Yes</button>
           <button onClick={() => updateData('overwhelmed', false)} className={`px-4 py-1.5 rounded-lg text-xs ${!data.overwhelmed ? 'bg-green-500/20 text-green-300 border border-green-500/50' : 'bg-slate-700 text-slate-400'}`}>No</button>
        </div>
      </div>
    </div>
  );

  const Step3Social = () => (
    <div className="space-y-6 animate-fade-in">
       <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700">
         <h3 className="text-slate-200 font-medium mb-4">Social Connection</h3>
         
         <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Felt lonely or disconnected?</span>
              <div className="flex bg-slate-900 rounded-lg p-1">
                <button onClick={() => updateData('lonely', true)} className={`px-4 py-1.5 rounded-md text-xs transition-all ${data.lonely ? 'bg-slate-700 text-white shadow' : 'text-slate-500'}`}>Yes</button>
                <button onClick={() => updateData('lonely', false)} className={`px-4 py-1.5 rounded-md text-xs transition-all ${!data.lonely ? 'bg-slate-700 text-white shadow' : 'text-slate-500'}`}>No</button>
              </div>
            </div>

            <div className="w-full h-px bg-slate-700/50"></div>

             <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Had a meaningful interaction?</span>
              <div className="flex bg-slate-900 rounded-lg p-1">
                <button onClick={() => updateData('meaningfulInteraction', true)} className={`px-4 py-1.5 rounded-md text-xs transition-all ${data.meaningfulInteraction ? 'bg-slate-700 text-white shadow' : 'text-slate-500'}`}>Yes</button>
                <button onClick={() => updateData('meaningfulInteraction', false)} className={`px-4 py-1.5 rounded-md text-xs transition-all ${!data.meaningfulInteraction ? 'bg-slate-700 text-white shadow' : 'text-slate-500'}`}>No</button>
              </div>
            </div>
         </div>
       </div>

       <div>
         <label className="block text-sm font-semibold text-slate-300 mb-3">Right now, I need...</label>
         <div className="grid grid-cols-2 gap-3">
           {['Support', 'Advice', 'Just Talk', 'Space'].map(opt => (
             <button
               key={opt}
               onClick={() => updateData('supportNeeded', opt)}
               className={`py-3 rounded-xl border transition-all text-sm font-medium ${data.supportNeeded === opt ? 'bg-purple-600 border-purple-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'}`}
             >
               {opt}
             </button>
           ))}
         </div>
       </div>
    </div>
  );

  const Step4Reflection = () => (
    <div className="space-y-6 animate-fade-in">
       <div>
         <label className="block text-sm font-semibold text-slate-300 mb-2">One thing that made you feel good/proud today?</label>
         <textarea
           value={data.proudMoment}
           onChange={(e) => updateData('proudMoment', e.target.value)}
           placeholder="I finished an assignment, I drank water, I got out of bed..."
           className="w-full h-32 bg-slate-800 border border-slate-700 rounded-xl p-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
         />
       </div>
       
       <div className="p-4 bg-indigo-500/10 rounded-xl border border-indigo-500/20 text-indigo-200 text-sm flex gap-3">
         <span className="text-xl">✨</span>
         <p>You're done! Let's analyze your day to give you the best setup for your session.</p>
       </div>
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative bg-slate-900">
      {/* Background Ambience */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-600/10 blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-md">
        {/* Progress Bar */}
        <div className="mb-8 flex items-center justify-between px-2">
           <div className="flex gap-2">
             {[0,1,2,3].map(i => (
               <div key={i} className={`h-1.5 w-8 rounded-full transition-colors ${i <= step ? 'bg-indigo-500' : 'bg-slate-800'}`}></div>
             ))}
           </div>
           <span className="text-xs text-slate-500 uppercase font-bold tracking-wider">Step {step + 1}/4</span>
        </div>

        {/* Content Card */}
        <div className="glass-panel p-6 md:p-8 rounded-3xl shadow-2xl relative min-h-[400px] flex flex-col">
           <h2 className="text-2xl font-bold text-white mb-6">
             {step === 0 && "Digital Habits"}
             {step === 1 && "Mental State"}
             {step === 2 && "Social Check"}
             {step === 3 && "Reflection"}
           </h2>

           <div className="flex-1">
             {step === 0 && <Step1Digital />}
             {step === 1 && <Step2Mental />}
             {step === 2 && <Step3Social />}
             {step === 3 && <Step4Reflection />}
           </div>

           <div className="mt-8 flex gap-3">
             {step > 0 && (
               <button onClick={handleBack} className="px-6 py-3 rounded-xl bg-slate-800 text-slate-300 font-medium hover:bg-slate-700 transition-colors">
                 Back
               </button>
             )}
             <button 
               onClick={handleNext}
               disabled={step === 0 && !data.screenTime}
               className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
             >
               {step === 3 ? 'Complete Check-In' : 'Next'}
             </button>
           </div>
        </div>
      </div>

      {/* Analysis Loading / Result Modal */}
      {(isAnalyzing || analysisResult) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/90 backdrop-blur-sm p-4 animate-fade-in">
          {isAnalyzing ? (
             <div className="text-center">
               <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
               <p className="text-indigo-300 font-medium animate-pulse">Analyzing your day...</p>
             </div>
          ) : (
            <div className="bg-slate-800 w-full max-w-sm rounded-3xl p-6 border border-slate-700 shadow-2xl animate-fade-in-up">
               <div 
                 className="w-full h-32 rounded-2xl mb-6 flex items-center justify-center relative overflow-hidden"
                 style={{ backgroundColor: `${analysisResult?.color}20` }}
               >
                 <div className="absolute w-24 h-24 rounded-full blur-2xl" style={{ backgroundColor: analysisResult?.color, opacity: 0.4 }}></div>
                 <h3 className="relative z-10 text-2xl font-bold text-white text-center px-4">{analysisResult?.status}</h3>
               </div>

               <p className="text-slate-300 text-center mb-6 leading-relaxed">
                 "{analysisResult?.insight}"
               </p>

               <div className="bg-slate-900/50 rounded-xl p-4 flex gap-3 items-start border border-slate-700/50 mb-6">
                 <span className="text-xl">💡</span>
                 <div>
                   <p className="text-xs font-bold text-slate-400 uppercase mb-1">Recommended Action</p>
                   <p className="text-sm text-slate-200 font-medium">{analysisResult?.tip}</p>
                 </div>
               </div>

               <button 
                 onClick={finish}
                 className="w-full py-4 bg-white text-slate-900 rounded-xl font-bold hover:bg-slate-200 transition-colors"
               >
                 Enter FeelsU
               </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Onboarding;
