
import React, { useState, useEffect } from 'react';
import { View, Message, SentimentData, JournalEntry, UserProfile, DailyCheckIn } from './types';
import { auth, getUserProfile, updateOnboardingStatus, subscribeToAuthChanges, updateInitialScanStatus, getJournalEntries, createUserProfile } from './services/firebase';
import { User } from 'firebase/auth';

import Navigation from './components/Navigation';
import Chat from './components/Chat';
import Dashboard from './components/Dashboard';
import Tools from './components/Tools';
import MoodScanner from './components/MoodScanner';
import Games from './components/Games';
import Journal from './components/Journal';
import Auth from './components/Auth';
import Onboarding from './components/Onboarding';
import LandingPage from './components/LandingPage';
import Profile from './components/Profile';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [configError, setConfigError] = useState(false);
  const [currentView, setCurrentView] = useState<View>(View.CHAT);

  // Auth UI State
  const [showAuth, setShowAuth] = useState(false); // Controls overlay of Auth component on top of Landing

  const [messages, setMessages] = useState<Message[]>([]);
  const [sentimentHistory, setSentimentHistory] = useState<SentimentData[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges(async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        // Reset chat history on new login
        setMessages([]);
        try {
          await refreshProfile(currentUser.uid, currentUser.email, currentUser.displayName || undefined);
          // Fetch Journal Entries Persistence
          const loadedEntries = await getJournalEntries(currentUser.uid);
          setJournalEntries(loadedEntries);
          // Reset view to chat on login
          setCurrentView(View.CHAT);
        } catch (error: any) {
          if (error.code === 'permission-denied') {
            setConfigError(true);
          }
        }
      } else {
        setUserProfile(null);
        // Clear history on logout
        setMessages([]);
        setJournalEntries([]);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const refreshProfile = async (uid: string, email?: string | null, displayName?: string) => {
    try {
      let profile = await getUserProfile(uid);
      
      // SELF HEALING: If user exists in Auth but not DB (e.g. DB wiped or created before rules), create it now.
      if (!profile && email) {
        console.log("Profile missing for authenticated user. Recreating...");
        profile = await createUserProfile(uid, email, displayName);
      }
      
      setUserProfile(profile || null);
    } catch (error: any) {
      if (error.code === 'permission-denied') {
        setConfigError(true);
      }
      throw error;
    }
  };

  const handleOnboardingComplete = async (data: DailyCheckIn) => {
    if (user) {
      await updateOnboardingStatus(user.uid, data);
      const isHappyOrCalm = data.mood.includes('Happy') || data.mood.includes('Calm');
      if (isHappyOrCalm) {
          await updateInitialScanStatus(user.uid);
      }
      await refreshProfile(user.uid, user.email, user.displayName || undefined);
    }
  };

  const handleSentimentDetected = (data: SentimentData) => {
    setSentimentHistory(prev => [...prev, data]);
  };

  const renderContent = () => {
    // 1. Database Config Error
    if (configError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6">
          <div className="glass-card max-w-lg p-8 rounded-3xl border border-red-500/30 shadow-2xl">
            <h2 className="text-2xl font-bold text-red-400 mb-4">Database Setup Required</h2>
            <p className="text-slate-300 mb-6 leading-relaxed">
              Your application cannot access the database because the security rules are set to "deny all" (default production mode).
            </p>
            <div className="bg-black/50 p-4 rounded-xl border border-white/10 mb-6">
              <p className="text-xs text-slate-400 uppercase font-bold mb-2">1. Go to Firebase Console &gt; Firestore &gt; Rules</p>
              <p className="text-xs text-slate-400 uppercase font-bold mb-2">2. Paste this code:</p>
              <pre className="text-xs text-green-400 font-mono bg-black p-3 rounded-lg overflow-x-auto">
{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}`}
              </pre>
            </div>
            <button 
              onClick={() => window.location.reload()}
              className="w-full bg-white text-black font-bold py-3 rounded-xl hover:bg-slate-200 transition-colors"
            >
              I Updated the Rules, Retry
            </button>
          </div>
        </div>
      );
    }

    // 2. Loading State
    if (authLoading) {
      return (
        <div className="h-screen flex items-center justify-center bg-black">
           <div className="flex flex-col items-center gap-4">
             <div className="w-16 h-16 border-4 border-violet-600 border-t-transparent rounded-full animate-spin"></div>
           </div>
        </div>
      );
    }

    // 3. Unauthenticated State (Landing Page)
    if (!user) {
      if (showAuth) {
        return <Auth onCancel={() => setShowAuth(false)} />;
      }
      return <LandingPage onGetStarted={() => setShowAuth(true)} onLogin={() => setShowAuth(true)} />;
    }

    // 4. Authenticated but Onboarding Incomplete
    if (userProfile && !userProfile.onboardingComplete) {
      return <Onboarding onComplete={handleOnboardingComplete} />;
    }
    
    // 5. Authenticated but Initial Scan Incomplete
    if (userProfile && !userProfile.initialScanComplete) {
      return (
        <MoodScanner 
          onSentimentDetected={handleSentimentDetected} 
          isOnboarding={true}
          refreshProfile={() => user && refreshProfile(user.uid, user.email)}
        />
      );
    }

    // 6. Main App
    return (
      <div className="h-screen w-full relative overflow-hidden flex flex-col">
        {/* Main View Area */}
        <main className="flex-1 relative overflow-hidden">
          {currentView === View.CHAT && (
            <Chat 
              messages={messages} 
              setMessages={setMessages} 
              onSentimentDetected={handleSentimentDetected} 
            />
          )}
          {currentView === View.SCAN && (
            <div className="h-full overflow-y-auto">
               <MoodScanner onSentimentDetected={handleSentimentDetected} />
            </div>
          )}
          {currentView === View.DASHBOARD && (
            <div className="h-full overflow-y-auto custom-scrollbar">
              <Dashboard sentimentHistory={sentimentHistory} />
            </div>
          )}
          {currentView === View.HABITS && (
            <div className="h-full overflow-y-auto custom-scrollbar">
              <Tools />
            </div>
          )}
          {currentView === View.GAMES && (
            <Games />
          )}
          {currentView === View.JOURNAL && (
            <Journal entries={journalEntries} setEntries={setJournalEntries} />
          )}
          {currentView === View.PROFILE && (
             <div className="h-full overflow-y-auto custom-scrollbar">
                {userProfile ? (
                   <Profile userProfile={userProfile} sentimentHistory={sentimentHistory} />
                ) : (
                   <div className="h-full flex flex-col items-center justify-center p-6 text-center">
                     <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                     <p className="text-slate-400 text-sm mb-4">Loading Profile...</p>
                     <button 
                       onClick={() => user && refreshProfile(user.uid, user.email, user.displayName || undefined)}
                       className="px-4 py-2 bg-slate-800 rounded-lg text-xs text-slate-300 hover:bg-slate-700"
                     >
                       Taking too long? Retry
                     </button>
                   </div>
                )}
             </div>
          )}
        </main>
        
        <Navigation currentView={currentView} setView={setCurrentView} />
      </div>
    );
  };

  return (
    <div className="min-h-screen font-sans text-slate-200">
      {renderContent()}
    </div>
  );
};

export default App;
