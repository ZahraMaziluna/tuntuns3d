import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import gerbangImg from '../../assets/gerbang-uii.jpg';

/** Buat tekstur spanduk Gerbang "UNIVERSITAS ISLAM INDONESIA" + logo UII kiri-kanan. */
function useGateBannerTexture() {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 160;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Latar putih bersih gerbang
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Garis bingkai tipis atas & bawah
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(0, 0, canvas.width, 6);
      ctx.fillRect(0, canvas.height - 6, canvas.width, 6);

      // Fungsi gambar emblem UII sederhana (kuning emas + biru tua)
      const drawEmblem = (cx: number, cy: number) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.fillStyle = '#1e3a8a';
        ctx.beginPath();
        ctx.roundRect(-24, -28, 48, 56, 8);
        ctx.fill();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 4;
        ctx.strokeRect(-18, -22, 36, 44);
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(0, -4, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };

      drawEmblem(68, 80);
      drawEmblem(canvas.width - 68, 80);

      // Tulisan biru tegas UNIVERSITAS ISLAM INDONESIA
      ctx.fillStyle = '#1e3a8a';
      ctx.font = '800 48px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('UNIVERSITAS ISLAM INDONESIA', canvas.width / 2, 82);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
}

function PalmTree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.8, 0]}>
        <cylinderGeometry args={[0.14, 0.22, 3.6, 8]} />
        <meshStandardMaterial color="#8d6e63" roughness={0.9} />
      </mesh>
      {[0, 1.05, 2.1, 3.15, 4.2, 5.25].map((a, i) => (
        <mesh key={i} position={[Math.cos(a) * 0.65, 3.55, Math.sin(a) * 0.65]} rotation={[0.45, -a, 0.35]}>
          <coneGeometry args={[0.35, 1.65, 5]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#2e7d32' : '#43a047'} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function CampusTree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.18, 0.28, 2.4, 7]} />
        <meshStandardMaterial color="#6d4c41" roughness={0.95} />
      </mesh>
      <mesh position={[0, 3.1, 0]}>
        <dodecahedronGeometry args={[1.65, 0]} />
        <meshStandardMaterial color="#2e7d32" roughness={0.85} />
      </mesh>
      <mesh position={[0.7, 2.6, 0.4]}>
        <dodecahedronGeometry args={[1.1, 0]} />
        <meshStandardMaterial color="#388e3c" roughness={0.85} />
      </mesh>
      <mesh position={[-0.7, 2.5, -0.3]}>
        <dodecahedronGeometry args={[1.05, 0]} />
        <meshStandardMaterial color="#43a047" roughness={0.85} />
      </mesh>
    </group>
  );
}

/** Gerbang Utama UII + Boulevard Jalan + Masjid Ulil Albab sesuai foto asli kampus UII. */
function UiiCampusIconScene({
  scrollRef,
  interacting,
}: {
  scrollRef: React.MutableRefObject<number>;
  interacting: boolean;
}) {
  const bannerTex = useGateBannerTexture();
  const groupRef = useRef<THREE.Group>(null);
  const idleRef = useRef(0);

  useFrame((_, dt) => {
    if (!groupRef.current || interacting) return;
    idleRef.current += dt * 0.12;
    const targetRot = Math.sin(idleRef.current) * 0.18 + (scrollRef.current - 0.35) * 0.55;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRot, 0.06);
  });

  const peach = '#dfb58c';
  const peachDark = '#c9986b';
  const stone = '#94a3b8';
  const roofDark = '#1e293b';
  const glassBlue = '#2c6b8e';

  return (
    <group ref={groupRef} position={[0, -0.5, 0]}>
      {/* Tanah & rumput kampus */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]}>
        <planeGeometry args={[68, 74]} />
        <meshStandardMaterial color="#679b44" roughness={0.95} />
      </mesh>

      {/* Jalan boulevard dua jalur (dari gerbang menuju Masjid) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-3.3, 0.02, 2]}>
        <planeGeometry args={[4.4, 38]} />
        <meshStandardMaterial color="#7b8490" roughness={0.88} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.3, 0.02, 2]}>
        <planeGeometry args={[4.4, 38]} />
        <meshStandardMaterial color="#7b8490" roughness={0.88} />
      </mesh>

      {/* Median taman tengah jalan + tanaman + palem */}
      <mesh position={[0, 0.1, 3.5]}>
        <boxGeometry args={[1.8, 0.2, 31]} />
        <meshStandardMaterial color="#3c8d35" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.24, 14]}>
        <boxGeometry args={[1.1, 0.18, 2.2]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.26, 11.4]}>
        <boxGeometry args={[1.2, 0.22, 2.0]} />
        <meshStandardMaterial color="#84cc16" roughness={0.85} />
      </mesh>
      {[9, 3, -3, -9].map((z) => (
        <PalmTree key={z} position={[0, 0.15, z]} />
      ))}

      {/* Pepohonan hijau mengapit kanan-kiri jalan */}
      {[13, 7, 1, -5, -11].map((z, idx) => (
        <React.Fragment key={z}>
          <CampusTree position={[-8.2 - (idx % 2) * 1.1, 0, z]} scale={0.95 + (idx % 2) * 0.18} />
          <CampusTree position={[8.2 + (idx % 2) * 1.1, 0, z]} scale={1.0 + (idx % 2) * 0.15} />
        </React.Fragment>
      ))}

      {/* ====== GERBANG UTAMA UNIVERSITAS ISLAM INDONESIA (Depan) ====== */}
      <group position={[0, 0, 14.5]}>
        {/* Pilar kanan-kiri gerbang + tanaman rambat */}
        <mesh position={[-11.2, 2.8, 0]}>
          <boxGeometry args={[1.6, 5.6, 1.5]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.65} />
        </mesh>
        <mesh position={[11.2, 2.8, 0]}>
          <boxGeometry args={[1.6, 5.6, 1.5]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.65} />
        </mesh>
        <mesh position={[-9.5, 1.5, 0]}>
          <boxGeometry args={[2.0, 3.0, 1.8]} />
          <meshStandardMaterial color="#3b822b" roughness={0.9} />
        </mesh>
        <mesh position={[9.5, 1.5, 0]}>
          <boxGeometry args={[2.0, 3.0, 1.8]} />
          <meshStandardMaterial color="#3b822b" roughness={0.9} />
        </mesh>

        {/* Palang putih melintang dengan tulisan UNIVERSITAS ISLAM INDONESIA */}
        <mesh position={[0, 5.05, 0]}>
          <boxGeometry args={[23.2, 2.25, 0.9]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.4} />
        </mesh>
        {/* Sisi depan & belakang tekstur spanduk */}
        <mesh position={[0, 5.05, 0.46]}>
          <planeGeometry args={[22.8, 2.1]} />
          <meshBasicMaterial map={bannerTex} />
        </mesh>
        <mesh position={[0, 5.05, -0.46]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[22.8, 2.1]} />
          <meshBasicMaterial map={bannerTex} />
        </mesh>
      </group>

      {/* ====== PELATARAN & MASJID ULIL ALBAb UII (Ujung Boulevard) ====== */}
      <group position={[0, 0, -21]}>
        {/* Pelataran paving & tangga masjid */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 5.5]}>
          <planeGeometry args={[28, 12]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.2, 3.6]}>
          <boxGeometry args={[16, 0.4, 2.2]} />
          <meshStandardMaterial color={stone} roughness={0.85} />
        </mesh>

        {/* Bangunan Tengah Masjid */}
        <mesh position={[0, 3.2, 0]}>
          <boxGeometry args={[14.4, 6.0, 8.6]} />
          <meshStandardMaterial color={peach} roughness={0.7} />
        </mesh>
        {/* Kaca biru lantai atas */}
        <mesh position={[0, 3.7, 4.35]}>
          <planeGeometry args={[11.2, 2.2]} />
          <meshStandardMaterial color={glassBlue} metalness={0.55} roughness={0.18} />
        </mesh>
        {/* Arkade lengkung lantai dasar (pilar vertikal) */}
        {[-5.2, -3.1, -1.0, 1.0, 3.1, 5.2].map((px) => (
          <mesh key={px} position={[px, 1.4, 4.38]}>
            <boxGeometry args={[0.42, 2.6, 0.35]} />
            <meshStandardMaterial color={peachDark} roughness={0.65} />
          </mesh>
        ))}
        {/* Latar gelap pintu masuk masjid */}
        <mesh position={[0, 1.35, 4.26]}>
          <planeGeometry args={[10.4, 2.4]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </mesh>

        {/* 3 Gable Segitiga Ikonik Fasad Tengah */}
        {[-3.2, 0, 3.2].map((gx) => (
          <mesh key={gx} position={[gx, 6.45, 4.25]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[2.1, 2.1, 0.35]} />
            <meshStandardMaterial color={peachDark} roughness={0.6} />
          </mesh>
        ))}

        {/* Menara Kembar Kiri & Kanan (sesuai foto Masjid Ulil Albab) */}
        {[-8.8, 8.8].map((tx) => (
          <group key={tx} position={[tx, 0, 0.4]}>
            <mesh position={[0, 0.45, 0]}>
              <boxGeometry args={[3.9, 0.9, 4.4]} />
              <meshStandardMaterial color={stone} roughness={0.85} />
            </mesh>
            <mesh position={[0, 4.2, 0]}>
              <boxGeometry args={[3.6, 6.6, 4.0]} />
              <meshStandardMaterial color={peach} roughness={0.7} />
            </mesh>
            {/* Jendela kaca vertikal menara */}
            <mesh position={[0, 3.8, 2.02]}>
              <planeGeometry args={[1.65, 4.2]} />
              <meshStandardMaterial color={glassBlue} metalness={0.55} roughness={0.18} />
            </mesh>
            {/* Atap limas gelap menara */}
            <mesh position={[0, 8.6, 0]} rotation={[0, Math.PI / 4, 0]}>
              <coneGeometry args={[3.1, 2.3, 4]} />
              <meshStandardMaterial color={roofDark} roughness={0.55} />
            </mesh>
          </group>
        ))}

        {/* Leher Kubah & Kubah Emas Ikonik Masjid Ulil Albab */}
        <mesh position={[0, 6.4, -0.3]}>
          <cylinderGeometry args={[4.4, 4.4, 1.0, 24]} />
          <meshStandardMaterial color={peach} roughness={0.65} />
        </mesh>
        <mesh position={[0, 7.0, -0.3]}>
          <sphereGeometry args={[4.25, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial color="#eab308" metalness={0.75} roughness={0.2} />
        </mesh>
        {/* Puncak menara kubah */}
        <mesh position={[0, 11.4, -0.3]}>
          <cylinderGeometry args={[0.07, 0.14, 0.9, 8]} />
          <meshStandardMaterial color="#facc15" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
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

/** Hero canvas Landing: Gerbang Utama UII, Jalan Boulevard, & Masjid Ulil Albab (ringan 60fps + drag 360°). */
export default function Masjid3D({ scrollProgressRef }: { scrollProgressRef: React.MutableRefObject<number> }) {
  const [failed, setFailed] = useState(false);
  const [interacting, setInteracting] = useState(false);

  if (failed) {
    return <img src={gerbangImg} alt="Gerbang Universitas Islam Indonesia dan Masjid Ulil Albab" />;
  }

  return (
    <MasjidBoundary onFail={() => setFailed(true)}>
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 8.2, 31], fov: 44, near: 0.5, far: 400 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.08;
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setFailed(true);
          });
        }}
      >
        <color attach="background" args={['#dbeafe']} />
        <fog attach="fog" args={['#dbeafe', 48, 120]} />
        <ambientLight intensity={0.95} />
        <hemisphereLight args={['#ffffff', '#86efac', 0.55]} />
        <directionalLight position={[22, 36, 26]} intensity={1.3} />
        <directionalLight position={[-18, 20, -14]} intensity={0.45} color="#eff6ff" />
        <UiiCampusIconScene scrollRef={scrollProgressRef} interacting={interacting} />
        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.08}
          enablePan={false}
          enableZoom={false}
          minDistance={20}
          maxDistance={48}
          minPolarAngle={0.28}
          maxPolarAngle={Math.PI * 0.48}
          target={[0, 3.6, -4]}
          onStart={() => setInteracting(true)}
          onEnd={() => setInteracting(false)}
        />
      </Canvas>
    </MasjidBoundary>
  );
}
