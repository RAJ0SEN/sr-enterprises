import { Environment, Float, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

// Main container building
function ContainerBuilding() {
  const meshRef = useRef<THREE.Mesh>(null);

  return (
    <group>
      {/* Main container body */}
      <mesh ref={meshRef} position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[4, 2, 2]} />
        <meshStandardMaterial
          color="#1e3a5f"
          metalness={0.85}
          roughness={0.25}
          envMapIntensity={1.2}
        />
      </mesh>
      {/* Windows */}
      <mesh position={[-1.2, 0.2, 1.01]}>
        <boxGeometry args={[0.7, 0.5, 0.02]} />
        <meshStandardMaterial
          color="#4fc3f7"
          metalness={0.2}
          roughness={0.1}
          emissive="#4fc3f7"
          emissiveIntensity={0.3}
        />
      </mesh>
      <mesh position={[0, 0.2, 1.01]}>
        <boxGeometry args={[0.7, 0.5, 0.02]} />
        <meshStandardMaterial
          color="#4fc3f7"
          metalness={0.2}
          roughness={0.1}
          emissive="#4fc3f7"
          emissiveIntensity={0.3}
        />
      </mesh>
      <mesh position={[1.2, 0.2, 1.01]}>
        <boxGeometry args={[0.7, 0.5, 0.02]} />
        <meshStandardMaterial
          color="#4fc3f7"
          metalness={0.2}
          roughness={0.1}
          emissive="#4fc3f7"
          emissiveIntensity={0.3}
        />
      </mesh>
      {/* Door */}
      <mesh position={[0, -0.45, 1.01]}>
        <boxGeometry args={[0.6, 1.0, 0.02]} />
        <meshStandardMaterial color="#0d2235" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* Roof detail */}
      <mesh position={[0, 1.05, 0]}>
        <boxGeometry args={[4.1, 0.1, 2.1]} />
        <meshStandardMaterial color="#162a40" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* Base platform */}
      <mesh position={[0, -1.1, 0]} receiveShadow>
        <boxGeometry args={[4.5, 0.2, 2.5]} />
        <meshStandardMaterial color="#0f1e30" metalness={0.7} roughness={0.5} />
      </mesh>
    </group>
  );
}

// Floating structural beams
function FloatingBeam({
  position,
  rotation,
  scale,
  speed,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  speed: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const offset = useMemo(() => Math.random() * Math.PI * 2, []);

  useFrame((state) => {
    if (!meshRef.current) return;
    meshRef.current.position.y =
      position[1] + Math.sin(state.clock.elapsedTime * speed + offset) * 0.2;
    meshRef.current.rotation.y =
      rotation[1] + state.clock.elapsedTime * speed * 0.3;
  });

  return (
    <mesh
      ref={meshRef}
      position={position}
      rotation={rotation}
      scale={scale}
      castShadow
    >
      <boxGeometry args={[1, 0.08, 0.08]} />
      <meshStandardMaterial
        color="#2d5f8f"
        metalness={0.9}
        roughness={0.15}
        envMapIntensity={1.5}
      />
    </mesh>
  );
}

// Small container boxes floating around
function FloatingMiniContainer({
  position,
  speed,
  color,
}: {
  position: [number, number, number];
  speed: number;
  color: string;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const offset = useMemo(() => Math.random() * Math.PI * 2, []);

  useFrame((state) => {
    if (!meshRef.current) return;
    meshRef.current.position.y =
      position[1] + Math.sin(state.clock.elapsedTime * speed + offset) * 0.3;
    meshRef.current.rotation.x = state.clock.elapsedTime * speed * 0.2;
    meshRef.current.rotation.y = state.clock.elapsedTime * speed * 0.3;
  });

  return (
    <mesh ref={meshRef} position={position} castShadow>
      <boxGeometry args={[0.6, 0.3, 0.3]} />
      <meshStandardMaterial
        color={color}
        metalness={0.8}
        roughness={0.3}
        envMapIntensity={1.2}
      />
    </mesh>
  );
}

type Particle = {
  position: [number, number, number];
  speed: number;
  offset: number;
};

// Particle system
function Particles({ count = 80 }: { count?: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const particles = useMemo<Particle[]>(() => {
    const temp: Particle[] = [];
    for (let i = 0; i < count; i++) {
      temp.push({
        position: [
          (Math.random() - 0.5) * 20,
          (Math.random() - 0.5) * 12,
          (Math.random() - 0.5) * 10 - 3,
        ],
        speed: Math.random() * 0.3 + 0.1,
        offset: Math.random() * Math.PI * 2,
      });
    }
    return temp;
  }, [count]);

  useFrame((state) => {
    if (!meshRef.current) return;
    const dummy = new THREE.Object3D();
    particles.forEach((p, i) => {
      dummy.position.set(
        p.position[0],
        p.position[1] +
          Math.sin(state.clock.elapsedTime * p.speed + p.offset) * 0.5,
        p.position[2],
      );
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.04, 4, 4]} />
      <meshStandardMaterial
        color="#4fc3f7"
        emissive="#4fc3f7"
        emissiveIntensity={0.8}
        metalness={0.1}
        roughness={0.9}
      />
    </instancedMesh>
  );
}

// Grid plane
function GridPlane() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]} receiveShadow>
      <planeGeometry args={[30, 30, 30, 30]} />
      <meshStandardMaterial
        color="#0a1628"
        wireframe
        transparent
        opacity={0.3}
        metalness={0.5}
        roughness={0.8}
      />
    </mesh>
  );
}

function SceneContent() {
  return (
    <>
      <ambientLight intensity={0.3} color="#4fc3f7" />
      <directionalLight
        position={[10, 10, 5]}
        intensity={1.5}
        color="#ffffff"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <pointLight position={[-8, 4, 2]} intensity={2} color="#1565c0" />
      <pointLight position={[8, -2, 4]} intensity={1.5} color="#00b4d8" />
      <pointLight position={[0, 6, -4]} intensity={1} color="#4fc3f7" />

      <Environment preset="city" />

      <Float speed={1.2} rotationIntensity={0.15} floatIntensity={0.4}>
        <ContainerBuilding />
      </Float>

      {/* Floating beams */}
      <FloatingBeam
        position={[-6, 2, -2]}
        rotation={[0, 0.4, 0.2]}
        scale={[2, 1, 1]}
        speed={0.4}
      />
      <FloatingBeam
        position={[6, -1, -3]}
        rotation={[0.2, -0.3, 0]}
        scale={[1.5, 1, 1]}
        speed={0.5}
      />
      <FloatingBeam
        position={[-4, -2, -1]}
        rotation={[0, 0.8, 0.4]}
        scale={[1.8, 1, 1]}
        speed={0.35}
      />
      <FloatingBeam
        position={[5, 3, -1.5]}
        rotation={[0.3, 0.2, -0.2]}
        scale={[2.2, 1, 1]}
        speed={0.45}
      />
      <FloatingBeam
        position={[-7, 0, -4]}
        rotation={[0, 1.2, 0.1]}
        scale={[1.2, 1, 1]}
        speed={0.3}
      />

      {/* Mini containers */}
      <FloatingMiniContainer
        position={[-5, 1.5, -2]}
        speed={0.4}
        color="#1e4976"
      />
      <FloatingMiniContainer
        position={[5.5, -0.5, -3]}
        speed={0.55}
        color="#163d6b"
      />
      <FloatingMiniContainer
        position={[-3.5, -1.5, -1.5]}
        speed={0.35}
        color="#225585"
      />
      <FloatingMiniContainer
        position={[4, 2.5, -2]}
        speed={0.5}
        color="#1a4270"
      />
      <FloatingMiniContainer
        position={[7, 1, -5]}
        speed={0.3}
        color="#1e3a5f"
      />
      <FloatingMiniContainer
        position={[-6, -1, -4]}
        speed={0.45}
        color="#1c4880"
      />

      <Particles count={100} />
      <GridPlane />

      <OrbitControls
        autoRotate
        autoRotateSpeed={0.5}
        enableZoom={false}
        enablePan={false}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={Math.PI / 2.2}
      />
    </>
  );
}

export default function HeroScene() {
  return (
    <Canvas
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
      }}
      camera={{ position: [0, 2, 10], fov: 55 }}
      shadows
      gl={{ antialias: true, alpha: true }}
      dpr={[1, 1.5]}
    >
      <SceneContent />
    </Canvas>
  );
}
