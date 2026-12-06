import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { Landmark } from 'lucide-react';
import { useMasjidGlb } from './useGlb';
import masjidUrl from '../../assets/models/masjid_ulil_albab_uii.glb?url';
import gerbangImg from '../../assets/gerbang-uii.jpg';

const URL = masjidUrl;

function MasjidModel({
  scrollProgress,
  interacting,
  onReady,
}: {
  scrollProgress: number;
  interacting: boolean;
  onReady: () => void;
}) {
  const { obj, scale, offset } = useMasjidGlb(URL, 48);
  const g = useRef<THREE.Group>(null);
  const idleRef = useRef(0);

  useEffect(() => {
    onReady();
  }, [onReady]);

  useFrame((_, dt) => {
    if (!g.current) return;
    if (!interacting) {
      idleRef.current += dt * 0.14;
      const target = 0.55 + scrollProgress * Math.PI * 1.45 + idleRef.current;
      g.current.rotation.y = THREE.MathUtils.lerp(g.current.rotation.y, target, 0.08);
    }
  });

  return (
    <group ref={g}>
      <primitive object={obj} scale={scale} position={[offset.x, offset.y, offset.z]} />
    </group>
  );
}

function Rig() {
  const { camera } = useThree();
  useEffect(() => {
    camera.position.set(36, 24, 48);
    camera.lookAt(0, 7.5, 0);
  }, [camera]);
  return null;
}

class MasjidBoundary extends React.Component<
  { children: React.ReactNode; onFail: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; onFail: () => void }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

/** Hero canvas Landing: Masjid Ulil Albab UII (putar mengikuti scroll + drag mouse + fallback gerbang-uii.jpg). */
export default function Masjid3D({ scrollProgress }: { scrollProgress: number }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [interacting, setInteracting] = useState(false);

  if (failed) {
    return <img src={gerbangImg} alt="Gerbang Kampus Universitas Islam Indonesia" />;
  }

  return (
    <>
      {!loaded && (
        <div className="visual-skeleton" aria-hidden="true">
          <div className="skeleton-shimmer" />
          <span className="skeleton-label"><Landmark size={16} /> Memuat model 3D Masjid Ulil Albab…</span>
        </div>
      )}
      <MasjidBoundary onFail={() => setFailed(true)}>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [36, 24, 48], fov: 42, near: 0.5, far: 1200 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.15;
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              setFailed(true);
            });
          }}
        >
          <color attach="background" args={['#eef4fb']} />
          <ambientLight intensity={0.9} />
          <hemisphereLight args={['#ffffff', '#cbd8eb', 0.75]} />
          <directionalLight position={[42, 85, 44]} intensity={1.35} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
          <directionalLight position={[-40, 35, -24]} intensity={0.45} color="#e2ecfb" />
          <Suspense fallback={null}>
            <MasjidModel scrollProgress={scrollProgress} interacting={interacting} onReady={() => setLoaded(true)} />
            <ContactShadows position={[0, 0.05, 0]} opacity={0.28} scale={120} blur={2.5} far={60} resolution={1024} color="#1e293b" />
          </Suspense>
          <Rig />
          <OrbitControls
            makeDefault
            enableDamping
            dampingFactor={0.08}
            enablePan={false}
            enableZoom={false}
            minDistance={38}
            maxDistance={105}
            maxPolarAngle={Math.PI * 0.49}
            target={[0, 7.5, 0]}
            onStart={() => setInteracting(true)}
            onEnd={() => setInteracting(false)}
          />
        </Canvas>
      </MasjidBoundary>
    </>
  );
}
