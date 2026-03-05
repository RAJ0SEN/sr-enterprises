import { Environment } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type * as THREE from "three";

function MiniContainer() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.5;
    groupRef.current.position.y =
      Math.sin(state.clock.elapsedTime * 0.8) * 0.15;
  });

  return (
    <group ref={groupRef}>
      <mesh castShadow>
        <boxGeometry args={[2.5, 1.2, 1.2]} />
        <meshStandardMaterial
          color="#1e3a5f"
          metalness={0.85}
          roughness={0.2}
          envMapIntensity={1.5}
        />
      </mesh>
      {/* Windows */}
      <mesh position={[-0.7, 0.15, 0.61]}>
        <boxGeometry args={[0.5, 0.35, 0.02]} />
        <meshStandardMaterial
          color="#4fc3f7"
          emissive="#4fc3f7"
          emissiveIntensity={0.5}
          metalness={0.1}
          roughness={0.1}
        />
      </mesh>
      <mesh position={[0.7, 0.15, 0.61]}>
        <boxGeometry args={[0.5, 0.35, 0.02]} />
        <meshStandardMaterial
          color="#4fc3f7"
          emissive="#4fc3f7"
          emissiveIntensity={0.5}
          metalness={0.1}
          roughness={0.1}
        />
      </mesh>
      {/* Roof */}
      <mesh position={[0, 0.65, 0]}>
        <boxGeometry args={[2.6, 0.08, 1.3]} />
        <meshStandardMaterial color="#162a40" metalness={0.9} roughness={0.2} />
      </mesh>
    </group>
  );
}

export default function AboutScene() {
  return (
    <Canvas
      camera={{ position: [0, 1.5, 5], fov: 45 }}
      gl={{ antialias: true, alpha: true }}
      dpr={[1, 1.5]}
      style={{ width: "100%", height: "100%" }}
    >
      <ambientLight intensity={0.4} color="#4fc3f7" />
      <directionalLight position={[5, 5, 5]} intensity={1.5} color="#ffffff" />
      <pointLight position={[-3, 2, 2]} intensity={1.5} color="#1565c0" />
      <pointLight position={[3, -1, 3]} intensity={1} color="#00b4d8" />

      <Environment preset="city" />

      <MiniContainer />
    </Canvas>
  );
}
