
import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Stars, Text, MeshDistortMaterial, Sphere } from '@react-three/drei';
import * as THREE from 'three';

interface LandingPageProps {
  onGetStarted: () => void;
  onLogin: () => void;
}

// 3D Background Element
const FloatingShape = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      const t = state.clock.getElapsedTime();
      meshRef.current.rotation.x = t * 0.1;
      meshRef.current.rotation.y = t * 0.15;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
      <Sphere args={[1, 100, 100]} scale={2.4}>
        <MeshDistortMaterial
          color="#4c1d95"
          attach="material"
          distort={0.4}
          speed={2}
          roughness={0.2}
          metalness={0.8}
        />
      </Sphere>
    </Float>
  );
};

const ParticleField = () => {
  return (
    <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
  );
};

const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted, onLogin }) => {
  const [scrollY, setScrollY] = useState(0);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setScrollY(e.currentTarget.scrollTop);
  };

  return (
    <div className="relative h-screen w-full bg-black overflow-hidden" onScroll={handleScroll}>
      
      {/* 3D Background Canvas */}
      <div className="absolute inset-0 z-0 opacity-60">
        <Canvas camera={{ position: [0, 0, 5], fov: 60 }}>
          {/* @ts-ignore */}
          <ambientLight intensity={0.5} />
          {/* @ts-ignore */}
          <pointLight position={[10, 10, 10]} intensity={1} color="#8b5cf6" />
           {/* @ts-ignore */}
          <pointLight position={[-10, -5, -10]} intensity={0.8} color="#ec4899" />
          <FloatingShape />
          <ParticleField />
        </Canvas>
      </div>

      {/* Content Overlay */}
      <div className="relative z-10 h-full overflow-y-auto overflow-x-hidden snap-y snap-mandatory scroll-smooth">
        
        {/* Navigation */}
        <nav className="fixed top-0 left-0 right-0 p-6 flex justify-between items-center z-50 mix-blend-difference">
          <div className="text-2xl font-black tracking-tighter text-white">FeelsU</div>
          <button 
             onClick={onLogin}
             className="px-6 py-2 rounded-full border border-white/20 text-white font-medium text-sm hover:bg-white hover:text-black transition-all"
          >
            Log In
          </button>
        </nav>

        {/* Hero Section */}
        <section className="h-screen flex flex-col items-center justify-center text-center px-6 snap-start relative">
          <div className="animate-fade-in-up space-y-6 max-w-4xl mx-auto">
             <h1 className="text-7xl md:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-white/40 tracking-tighter leading-[0.9]">
               VIBE<br/>CHECK.
             </h1>
             <p className="text-xl md:text-3xl text-slate-400 font-medium max-w-2xl mx-auto tracking-tight">
               Your digital soul. AI that listens, understands, and evolves with you.
             </p>
             <div className="pt-8">
               <button 
                 onClick={onGetStarted}
                 className="group relative px-10 py-5 rounded-full bg-white text-black font-bold text-lg overflow-hidden transition-all hover:scale-105 hover:shadow-[0_0_40px_rgba(255,255,255,0.4)]"
               >
                 <span className="relative z-10">Join the Vibe</span>
                 <div className="absolute inset-0 bg-gradient-to-r from-violet-200 to-indigo-200 opacity-0 group-hover:opacity-100 transition-opacity"></div>
               </button>
             </div>
          </div>
          <div className="absolute bottom-10 animate-bounce text-slate-500">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 13l5 5 5-5M7 6l5 5 5-5"/></svg>
          </div>
        </section>

        {/* Feature Section 1 */}
        <section className="h-screen flex items-center justify-center px-6 snap-start bg-gradient-to-b from-black to-slate-950">
           <div className="grid md:grid-cols-2 gap-12 max-w-6xl mx-auto items-center">
             <div className="order-2 md:order-1 space-y-8 text-left">
                <h2 className="text-5xl md:text-7xl font-bold text-white tracking-tighter leading-none">
                  Emotional<br/>
                  <span className="text-violet-500">Resonance.</span>
                </h2>
                <p className="text-lg text-slate-400 leading-relaxed max-w-md">
                  Not just a chatbot. An entity that detects your mood through camera, voice, and text. It adapts its personality to match your energy.
                </p>
             </div>
             <div className="order-1 md:order-2">
                <div className="aspect-square rounded-[3rem] bg-gradient-to-tr from-violet-900/30 to-indigo-900/30 border border-white/5 backdrop-blur-xl flex items-center justify-center shadow-2xl relative overflow-hidden group">
                   <div className="absolute inset-0 bg-gradient-to-tr from-violet-500/20 to-transparent opacity-50 group-hover:scale-110 transition-transform duration-700"></div>
                   <span className="text-9xl filter drop-shadow-[0_0_30px_rgba(139,92,246,0.5)]">🧠</span>
                </div>
             </div>
           </div>
        </section>

        {/* Feature Section 2 */}
        <section className="h-screen flex items-center justify-center px-6 snap-start bg-slate-950">
           <div className="max-w-5xl mx-auto text-center space-y-12">
              <h2 className="text-5xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 tracking-tighter">
                PRIVACY FIRST.
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                 <div className="p-8 rounded-3xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                    <div className="text-3xl mb-4">🔒</div>
                    <h3 className="text-xl font-bold text-white mb-2">Local Vault</h3>
                    <p className="text-slate-400 text-sm">Your journal entries are encrypted and stored locally. We don't peek.</p>
                 </div>
                 <div className="p-8 rounded-3xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                    <div className="text-3xl mb-4">⚡</div>
                    <h3 className="text-xl font-bold text-white mb-2">Real-time</h3>
                    <p className="text-slate-400 text-sm">Instant mood analysis using edge computing for lightning fast empathy.</p>
                 </div>
                 <div className="p-8 rounded-3xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                    <div className="text-3xl mb-4">🎨</div>
                    <h3 className="text-xl font-bold text-white mb-2">Your Space</h3>
                    <p className="text-slate-400 text-sm">Customize your dashboard. Track habits. Play games. It's your world.</p>
                 </div>
              </div>
           </div>
        </section>

         {/* CTA Section */}
         <section className="h-screen flex flex-col items-center justify-center px-6 snap-start bg-black relative">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-violet-900/20 via-black to-black"></div>
            <h2 className="text-6xl md:text-8xl font-black text-white mb-8 tracking-tighter relative z-10 text-center">
              Ready to feel?
            </h2>
             <button 
               onClick={onGetStarted}
               className="relative z-10 px-12 py-6 rounded-full bg-indigo-600 text-white font-bold text-xl hover:bg-indigo-500 hover:scale-105 transition-all shadow-[0_0_50px_rgba(79,70,229,0.5)]"
             >
               Start Your Journey
             </button>
         </section>

      </div>
    </div>
  );
};

export default LandingPage;
