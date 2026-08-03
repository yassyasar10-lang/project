import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float, Sphere, MeshDistortMaterial } from '@react-three/drei';

function FloatingItem({ type, position, color, scrollRef }) {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      // Get R3F state mouse (state.pointer)
      const mouseX = state.pointer.x;
      const mouseY = state.pointer.y;

      // Scroll position tracking from ref
      const currentScroll = scrollRef.current || 0;
      const scrollFactor = Math.min(currentScroll / 600, 2);

      // Interpolate rotation based on scroll, mouse movement, and time
      const targetRotationX = mouseY * 0.3 + scrollFactor * 1.5 + Math.sin(state.clock.getElapsedTime() * 0.5) * 0.1;
      const targetRotationY = mouseX * 0.3 + state.clock.getElapsedTime() * 0.25 + scrollFactor * 2.0;

      // Smooth interpolation
      meshRef.current.rotation.x += (targetRotationX - meshRef.current.rotation.x) * 0.1;
      meshRef.current.rotation.y += (targetRotationY - meshRef.current.rotation.y) * 0.1;

      // Subtle parallax translation
      const targetPosY = position[1] + Math.sin(state.clock.getElapsedTime() * 1.5) * 0.1 - scrollFactor * 0.4;
      const targetPosX = position[0] + mouseX * 0.15;
      
      meshRef.current.position.y += (targetPosY - meshRef.current.position.y) * 0.1;
      meshRef.current.position.x += (targetPosX - meshRef.current.position.x) * 0.1;
    }
  });

  return (
    <group position={position}>
      <Float speed={1.5} rotationIntensity={0.5} floatIntensity={0.5}>
        {type === 'phone' && (
          <group ref={meshRef}>
            {/* Phone Body with glowing glass feel */}
            <mesh
              onPointerOver={() => setHovered(true)}
              onPointerOut={() => setHovered(false)}
              scale={hovered ? 1.12 : 1}
            >
              <boxGeometry args={[1.2, 2.2, 0.15]} />
              <meshPhysicalMaterial
                color={hovered ? '#6366f1' : color}
                roughness={0.1}
                metalness={0.1}
                transmission={0.9}
                thickness={1.2}
                clearcoat={1.0}
                clearcoatRoughness={0.1}
              />
            </mesh>
            {/* Phone Screen Glass Frame */}
            <mesh position={[0, 0, 0.08]} scale={hovered ? 1.12 : 1}>
              <boxGeometry args={[1.08, 2.08, 0.01]} />
              <meshStandardMaterial color="#0f172a" roughness={0.1} metalness={0.9} />
            </mesh>
          </group>
        )}

        {type === 'keys' && (
          <group ref={meshRef}>
            {/* Chrome metallic key ring */}
            <mesh
              onPointerOver={() => setHovered(true)}
              onPointerOut={() => setHovered(false)}
              scale={hovered ? 1.15 : 1}
            >
              <torusGeometry args={[0.55, 0.06, 12, 32]} />
              <meshPhysicalMaterial
                color={hovered ? '#10b981' : color}
                metalness={0.9}
                roughness={0.1}
                clearcoat={1.0}
              />
            </mesh>
            {/* Hanging decorative key fob */}
            <mesh position={[0, -0.6, 0]} scale={hovered ? 1.15 : 1}>
              <boxGeometry args={[0.2, 0.5, 0.08]} />
              <meshStandardMaterial color="#6366f1" roughness={0.2} metalness={0.8} />
            </mesh>
          </group>
        )}

        {type === 'bag' && (
          <mesh
            ref={meshRef}
            onPointerOver={() => setHovered(true)}
            onPointerOut={() => setHovered(false)}
            scale={hovered ? 1.15 : 1}
          >
            {/* Backpack body with beautiful glass-crystal material */}
            <boxGeometry args={[1.3, 1.6, 0.8]} />
            <meshPhysicalMaterial
              color={hovered ? '#ec4899' : color}
              roughness={0.2}
              metalness={0.2}
              transmission={0.7}
              thickness={1.5}
              clearcoat={0.8}
            />
          </mesh>
        )}
      </Float>
    </group>
  );
}

export default function Hero3DCanvas() {
  const scrollRef = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      scrollRef.current = window.scrollY;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="w-full h-[450px] relative bg-gradient-to-b from-transparent to-brand-900/10 rounded-3xl overflow-hidden border border-slate-200/20 dark:border-slate-800/20 shadow-2xl">
      <Canvas camera={{ position: [0, 0, 5.5], fov: 50 }}>
        <ambientLight intensity={1.2} />
        <pointLight position={[10, 10, 10]} intensity={1.5} />
        <directionalLight position={[-5, 5, 5]} intensity={0.8} />

        {/* Floating Items */}
        <FloatingItem type="phone" position={[-1.8, 0.5, 0]} color="#4f46e5" scrollRef={scrollRef} />
        <FloatingItem type="keys" position={[1.8, -0.6, 0.5]} color="#f59e0b" scrollRef={scrollRef} />
        <FloatingItem type="bag" position={[0.2, 1.2, -0.5]} color="#ef4444" scrollRef={scrollRef} />

        {/* Decorative backdrop sphere */}
        <Float speed={1.5} floatIntensity={2}>
          <Sphere args={[1, 32, 32]} position={[0, -0.8, -1.5]}>
            <MeshDistortMaterial
              color="#6366f1"
              attach="material"
              distort={0.4}
              speed={1.5}
              roughness={0.2}
              metalness={0.1}
            />
          </Sphere>
        </Float>

        <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.3} />
      </Canvas>
    </div>
  );
}

