import React, { useRef, useState, useEffect } from 'react';
import { AIResponseSchema, SentimentData, MOOD_COLORS } from '../types';
import { analyzeImageSentiment } from '../services/gemini';
import { auth, saveMoodEntry, updateInitialScanStatus } from '../services/firebase';

interface MoodScannerProps {
  onSentimentDetected: (data: SentimentData) => void;
  isOnboarding?: boolean;
  refreshProfile?: () => void;
}

const MoodScanner: React.FC<MoodScannerProps> = ({ onSentimentDetected, isOnboarding = false, refreshProfile }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AIResponseSchema | null>(null);
  const [cameraActive, setCameraActive] = useState(false);

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    try {
      setError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' } 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        setCameraActive(true);
      }
    } catch (err) {
      setError("Unable to access camera. Please ensure you have granted permission.");
      console.error("Camera error:", err);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
      setCameraActive(false);
    }
  };

  const captureAndAnalyze = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    setIsScanning(true);
    setResult(null);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    try {
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      const base64Image = dataUrl.split(',')[1];

      const response = await analyzeImageSentiment(base64Image);
      setResult(response);
      
      const sentimentData: SentimentData = {
        sentiment: response.sentiment,
        score: response.sentimentScore,
        detected_at: Date.now()
      };

      // FIREBASE SAVE
      if (auth.currentUser) {
        await saveMoodEntry(auth.currentUser.uid, sentimentData);
        if (isOnboarding) {
           await updateInitialScanStatus(auth.currentUser.uid);
        }
      }
      
      onSentimentDetected(sentimentData);

    } catch (err) {
      setError("Failed to analyze image. Please try again.");
    } finally {
      setIsScanning(false);
    }
  };

  const resetScanner = () => {
    setResult(null);
    startCamera();
  };

  const handleContinue = async () => {
    if (isOnboarding && refreshProfile) {
        await refreshProfile(); 
    } else {
        resetScanner();
    }
  };

  return (
    <div className="flex flex-col h-full pb-20 relative">
      <header className="p-4 border-b border-white/10 glass-panel sticky top-0 z-10 backdrop-blur-md">
        <h1 className="text-xl font-bold text-white text-center tracking-tight">
          {isOnboarding ? "One Last Step" : "Mood Scanner"}
        </h1>
        {isOnboarding && <p className="text-center text-xs text-slate-300 mt-1">We noticed you might be stressed. Let's do a quick check-in.</p>}
      </header>

      <div className="flex-1 flex flex-col items-center justify-center p-4 overflow-y-auto">
        
        {error ? (
          <div className="text-center p-6 bg-red-500/10 rounded-2xl border border-red-500/20 max-w-sm glass-panel">
            <p className="text-red-200 mb-4">{error}</p>
            <button onClick={startCamera} className="px-6 py-2 bg-slate-700 rounded-xl text-sm hover:bg-slate-600 transition-colors">Retry Camera</button>
          </div>
        ) : !result ? (
          <div className="relative w-full max-w-sm aspect-[3/4] rounded-3xl overflow-hidden bg-black shadow-2xl border border-slate-700">
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              muted 
              className="w-full h-full object-cover transform scale-x-[-1]" 
            />
            <canvas ref={canvasRef} className="hidden" />
            
            <div className="absolute inset-0 flex flex-col justify-between p-6 bg-gradient-to-b from-black/30 via-transparent to-black/70">
              <div className="text-center">
                <span className="inline-block px-4 py-1.5 bg-black/40 backdrop-blur-md rounded-full text-xs text-white/90 border border-white/10 font-medium">
                  Center face in frame
                </span>
              </div>
              
              <div className="flex justify-center">
                <button
                  onClick={captureAndAnalyze}
                  disabled={isScanning || !cameraActive}
                  className={`w-20 h-20 rounded-full border-4 border-white flex items-center justify-center transition-all duration-300 shadow-lg ${
                    isScanning ? 'bg-indigo-500 animate-pulse scale-90' : 'bg-white/20 hover:bg-white/30 active:scale-95'
                  }`}
                >
                  {isScanning ? (
                    <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <div className="w-16 h-16 bg-white rounded-full"></div>
                  )}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="w-full max-w-sm animate-fade-in">
             <div className="relative glass-panel rounded-3xl p-6 border border-white/10 shadow-xl overflow-hidden">
                <div 
                  className="absolute top-0 right-0 w-64 h-64 bg-opacity-30 blur-[80px] rounded-full pointer-events-none -mr-20 -mt-20"
                  style={{ backgroundColor: MOOD_COLORS[result.sentiment] }}
                ></div>

                <div className="relative z-10 text-center mb-8">
                  <div 
                    className="inline-flex items-center justify-center w-24 h-24 rounded-full mb-4 shadow-xl ring-4 ring-white/5"
                    style={{ backgroundColor: `${MOOD_COLORS[result.sentiment]}44`, color: MOOD_COLORS[result.sentiment] }}
                  >
                    <div className="text-center">
                        <span className="text-3xl font-bold block leading-none">{result.sentimentScore}</span>
                        <span className="text-[10px] opacity-70 uppercase tracking-widest">Intensity</span>
                    </div>
                  </div>
                  <h2 className="text-3xl font-bold text-white mb-1 tracking-tight">{result.sentiment}</h2>
                  <p className="text-slate-400 text-sm">Detected Mood</p>
                </div>

                <div className="relative z-10 space-y-4">
                  <div className="bg-slate-900/60 rounded-2xl p-5 border border-white/5">
                    <p className="text-slate-200 italic font-medium leading-relaxed">"{result.reply}"</p>
                  </div>
                  
                  {result.suggestion && (
                      <div className="flex items-start gap-3 p-4 bg-indigo-500/10 rounded-2xl border border-indigo-500/20">
                          <span className="text-xl">💡</span>
                          <div>
                              <p className="text-xs font-bold text-indigo-300 uppercase mb-0.5">Suggestion</p>
                              <p className="text-sm text-indigo-100">{result.suggestion}</p>
                          </div>
                      </div>
                  )}
                </div>

                <div className="mt-8">
                  <button 
                    onClick={handleContinue}
                    className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-bold shadow-lg shadow-indigo-900/50 transition-all transform active:scale-[0.98]"
                  >
                    {isOnboarding ? "Enter MindMate" : "Scan Again"}
                  </button>
                </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MoodScanner;