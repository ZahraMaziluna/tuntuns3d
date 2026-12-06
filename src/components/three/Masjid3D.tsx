import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { useMasjidGlb } from './useGlb';
import masjidUrl from '../../assets/models/masjid_ulil_albab_uii.glb?url';

const URL = masjidUrl;

function MasjidModel({ scrollProgress }: { scrollProgress: number }) {
  const { obj, scale, offset } = useMasjidGlb(URL, 48);
  const g = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!g.current) return;
    const target = 0.6 + scrollProgress * Math.PI * 1.6;
    g.current.rotation.y = THREE.MathUtils.lerp(g.current.rotation.y, target, 0.06);
  });
  return (
    <group ref={g}>
      <primitive object={obj} scale={scale} position={[offset.x, offset.y, offset.z]} />
    </group>
  );
}

function Rig() {
  const { camera } = useThree();
  React.useEffect(() => {
    camera.position.set(38, 26, 52);
    camera.lookAt(0, 8, 0);
  }, [camera]);
  return null;
}

/** Hero canvas Landing: Masjid Ulil Albab UII (putar mengikuti scroll + OrbitControls). */
export default function Masjid3D({ scrollProgress }: { scrollProgress: number }) {
  return (
    <Canvas shadows dpr={[1, 2]} camera={{ position: [38, 26, 52], fov: 42 }} gl={{ antialias: true, alpha: true }} onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; }}>
      <color attach="background" args={['#eef4fb']} />
      <ambientLight intensity={0.7} />
      <hemisphereLight args={['#ffffff', '#c9d6ea', 0.6]} />
      <directionalLight position={[40, 80, 40]} intensity={1.15} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
      <directionalLight position={[-40, 30, -20]} intensity={0.3} color="#dfe8f7" />
      <Suspense fallback={null}>
        <MasjidModel scrollProgress={scrollProgress} />
        <ContactShadows position={[0, 0.05, 0]} opacity={0.3} scale={120} blur={2.5} far={60} resolution={1024} color="#1e293b" />
      </Suspense>
      <Rig />
      <OrbitControls makeDefault enableDamping dampingFactor={0.08} enablePan={false} minDistance={40} maxDistance={110} maxPolarAngle={Math.PI * 0.49} target={[0, 8, 0]} />
    </Canvas>
  );
}
