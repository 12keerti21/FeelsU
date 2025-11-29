
import React, { useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { MeshDistortMaterial, Sphere, Float } from '@react-three/drei';
import * as THREE from 'three';

interface AvatarProps {
  state: 'idle' | 'listening' | 'thinking' | 'speaking';
  sentiment?: string;
}

const Blob = ({ state, sentiment }: AvatarProps) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<any>(null);

  useFrame((stateCtx) => {
    if (!meshRef.current || !materialRef.current) return;

    // Animation Logic
    const time = stateCtx.clock.getElapsedTime();

    // Speed and Distortion based on state
    // New Color Palette: Peach (#fb923c), Rose (#fb7185), Teal (#2dd4bf)
    let speed = 1.5;
    let distort = 0.4;
    let color = new THREE.Color("#fb7185"); // Default Rose

    if (state === 'listening') {
      speed = 2.5;
      distort = 0.6;
      color = new THREE.Color("#2dd4bf"); // Teal (Active listening)
    } else if (state === 'thinking') {
      speed = 0.5;
      distort = 0.3;
      color = new THREE.Color("#fb923c"); // Peach (Processing)
    } else if (state === 'speaking') {
      speed = 3;
      distort = 0.8;
      color = new THREE.Color("#818cf8"); // Indigo/Periwinkle
    }

    // Sentiment Override (if idle or speaking)
    if (sentiment && state !== 'listening' && state !== 'thinking') {
        if (sentiment === 'Angry' || sentiment === 'Stressed') color = new THREE.Color("#ef4444"); // Red
        if (sentiment === 'Happy' || sentiment === 'Hopeful') color = new THREE.Color("#fbbf24"); // Amber
        if (sentiment === 'Sad') color = new THREE.Color("#3b82f6"); // Blue
    }

    materialRef.current.distort = THREE.MathUtils.lerp(materialRef.current.distort, distort, 0.05);
    materialRef.current.speed = THREE.MathUtils.lerp(materialRef.current.speed, speed, 0.05);
    materialRef.current.color.lerp(color, 0.05);
    
    // Subtle rotation
    meshRef.current.rotation.x = time * 0.1;
    meshRef.current.rotation.y = time * 0.2;
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
      {/* Reduced segments from 64,64 to 32,32 to save GPU memory */}
      <Sphere ref={meshRef} args={[1, 32, 32]} scale={2.2}>
        <MeshDistortMaterial
          ref={materialRef}
          color="#fb7185"
          envMapIntensity={0.4}
          clearcoat={0.9}
          clearcoatRoughness={0.1}
          metalness={0.1}
        />
      </Sphere>
    </Float>
  );
};

const Avatar: React.FC<AvatarProps> = (props) => {
  // Handle context loss gracefully by forcing a simpler render config
  return (
    <div className="w-full h-full">
      <Canvas 
        camera={{ position: [0, 0, 8], fov: 45 }}
        gl={{ powerPreference: "default", antialias: true, alpha: true }}
      >
        {/* @ts-ignore */}
        <ambientLight intensity={0.5} />
        {/* @ts-ignore */}
        <pointLight position={[10, 10, 10]} intensity={1} color="#fb923c" />
        {/* @ts-ignore */}
        <pointLight position={[-10, -10, -5]} intensity={0.5} color="#2dd4bf" />
        <Blob {...props} />
      </Canvas>
    </div>
  );
};

export default Avatar;
