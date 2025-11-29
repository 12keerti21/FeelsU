
import React, { useState } from 'react';
import { signIn, signUp, createUserProfile } from '../services/firebase';

interface AuthProps {
  onCancel?: () => void;
}

const Auth: React.FC<AuthProps> = ({ onCancel }) => {
  const [isLogin, setIsLogin] = useState(false); // Default to Join for flow, but toggleable
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await signIn(email, password);
      } else {
        if (!name.trim()) {
           setError("Please tell us your name!");
           setLoading(false);
           return;
        }
        const userCredential = await signUp(email, password);
        await createUserProfile(userCredential.user.uid, userCredential.user.email, name);
      }
    } catch (err: any) {
      console.error(err);
      
      let msg = 'Authentication failed. Please try again.';
      
      if (err.code === 'auth/email-already-in-use') {
        msg = 'This email is already registered. Please log in instead.';
      } else if (err.code === 'auth/configuration-not-found') {
        msg = 'Setup Error: Enable "Email/Password" in Firebase Console > Authentication.';
      } else if (err.code === 'auth/operation-not-allowed') {
        msg = 'Login method not enabled in Firebase Console.';
      } else if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        msg = 'Invalid email or password.';
      } else if (err.code === 'auth/weak-password') {
        msg = 'Password should be at least 6 characters.';
      } else if (err.code === 'auth/invalid-email') {
        msg = 'Please enter a valid email address.';
      } else if (err.message) {
        msg = err.message;
      }
      
      setError(msg);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-black">
      {/* Dynamic Background */}
      <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] rounded-full bg-violet-600/30 blur-[150px] animate-pulse"></div>
      <div className="absolute bottom-[-20%] right-[-20%] w-[80%] h-[80%] rounded-full bg-blue-600/20 blur-[150px] animate-pulse" style={{animationDelay: '4s'}}></div>

      {onCancel && (
        <button onClick={onCancel} className="absolute top-6 left-6 text-slate-400 hover:text-white z-20 flex items-center gap-2">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
          Back
        </button>
      )}

      <div className="w-full max-w-md glass-card rounded-[2.5rem] p-10 relative z-10 animate-enter border border-white/10">
        <div className="text-center mb-8">
           <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400 mb-2 tracking-tighter">FeelsU</h1>
           <p className="text-slate-400 text-sm font-medium">The AI that gets your vibe.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {!isLogin && (
            <div className="space-y-1 animate-fade-in">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white focus:ring-2 focus:ring-violet-500 focus:border-transparent focus:outline-none transition-all placeholder-slate-600 font-medium"
                placeholder="What should we call you?"
              />
            </div>
          )}

          <div className="space-y-1">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white focus:ring-2 focus:ring-violet-500 focus:border-transparent focus:outline-none transition-all placeholder-slate-600 font-medium"
              placeholder="Email"
            />
          </div>
          <div className="space-y-1">
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white focus:ring-2 focus:ring-violet-500 focus:border-transparent focus:outline-none transition-all placeholder-slate-600 font-medium"
              placeholder="Password"
            />
          </div>

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-xs font-bold text-center animate-fade-in leading-relaxed">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-white text-black font-bold py-4 rounded-2xl transition-all hover:scale-[1.02] active:scale-[0.98] hover:bg-violet-50 shadow-xl shadow-white/5 mt-4"
          >
            {loading ? 'Loading...' : (isLogin ? 'Sign In' : 'Join the Vibe')}
          </button>
        </form>

        <div className="mt-8 text-center">
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }}
            className="text-slate-400 hover:text-white text-xs font-semibold transition-colors uppercase tracking-widest"
          >
            {isLogin ? "Create Account" : "Log In"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Auth;
