import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { RotateCcw, RotateCw, RefreshCw, ZoomIn, ZoomOut } from 'lucide-react';
import gerbangImg from '../../assets/gerbang-uii.jpg';

/** Buat tekstur spanduk Gerbang "UNIVERSITAS ISLAM INDONESIA" + logo UII kiri-kanan. */
function useGateBannerTexture() {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 176;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(0, 0, canvas.width, 7);
      ctx.fillRect(0, canvas.height - 7, canvas.width, 7);

      const drawEmblem = (cx: number, cy: number) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.fillStyle = '#1e3a8a';
        ctx.beginPath();
        ctx.roundRect(-26, -32, 52, 64, 9);
        ctx.fill();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 4.5;
        ctx.strokeRect(-20, -25, 40, 50);
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(0, -4, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };

      drawEmblem(72, 88);
      drawEmblem(canvas.width - 72, 88);

      ctx.fillStyle = '#1e3a8a';
      ctx.font = '800 58px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('UNIVERSITAS ISLAM INDONESIA', canvas.width / 2, 91);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
}

/** Geometri palang gerbang melengkung (arch) mengikuti foto asli gerbang UII. */
function useArchedBeamGeometries(halfSpan = 11.4, beamH = 2.05, depth = 0.85, archRise = 1.25, segments = 32) {
  return useMemo(() => {
    const archY = (x: number) => 4.2 + archRise * (1 - (x / halfSpan) * (x / halfSpan));

    // Front & back curved banner planes with clean UVs
    const makeFace = (zPos: number, flip: boolean) => {
      const positions: number[] = [];
      const uvs: number[] = [];
      const indices: number[] = [];

      for (let i = 0; i <= segments; i++) {
        const u = i / segments;
        const x = -halfSpan + u * (halfSpan * 2);
        const yBot = archY(x);
        const yTop = yBot + beamH;
        positions.push(x, yBot, zPos, x, yTop, zPos);
        const uCoord = flip ? 1 - u : u;
        uvs.push(uCoord, 0, uCoord, 1);
      }

      for (let i = 0; i < segments; i++) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        if (flip) {
          indices.push(a, b, c, c, b, d);
        } else {
          indices.push(a, c, b, c, d, b);
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return geo;
    };

    // Solid curved beam body (top, bottom, front, back)
    const bodyPositions: number[] = [];
    const bodyIndices: number[] = [];
    const hz = depth / 2;

    for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      const x = -halfSpan + u * (halfSpan * 2);
      const yBot = archY(x);
      const yTop = yBot + beamH;
      // 4 corners per slice: front-bot, front-top, back-top, back-bot
      bodyPositions.push(
        x, yBot, hz,
        x, yTop, hz,
        x, yTop, -hz,
        x, yBot, -hz
      );
    }

    for (let i = 0; i < segments; i++) {
      const o = i * 4;
      const n = (i + 1) * 4;
      // top
      bodyIndices.push(o + 1, n + 1, o + 2, n + 1, n + 2, o + 2);
      // bottom
      bodyIndices.push(o + 3, n + 3, o + 0, n + 3, n + 0, o + 0);
      // front
      bodyIndices.push(o + 0, n + 0, o + 1, n + 0, n + 1, o + 1);
      // back
      bodyIndices.push(o + 2, n + 2, o + 3, n + 2, n + 3, o + 3);
    }

    const bodyGeo = new THREE.BufferGeometry();
    bodyGeo.setAttribute('position', new THREE.Float32BufferAttribute(bodyPositions, 3));
    bodyGeo.setIndex(bodyIndices);
    bodyGeo.computeVertexNormals();

    return {
      frontGeo: makeFace(hz + 0.02, false),
      backGeo: makeFace(-hz - 0.02, true),
      bodyGeo,
    };
  }, [halfSpan, beamH, depth, archRise, segments]);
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

/** Gerbang Utama UII Melengkung + Boulevard Jalan + Masjid Ulil Albab sesuai foto asli kampus UII. */
function UiiCampusIconScene({
  scrollRef,
  userMoved,
}: {
  scrollRef: React.MutableRefObject<number>;
  userMoved: React.MutableRefObject<boolean>;
}) {
  const bannerTex = useGateBannerTexture();
  const { frontGeo, backGeo, bodyGeo } = useArchedBeamGeometries();
  const groupRef = useRef<THREE.Group>(null);
  const idleRef = useRef(0);

  useFrame((_, dt) => {
    if (!groupRef.current || userMoved.current) return;
    idleRef.current += dt * 0.14;
    const targetRot = Math.sin(idleRef.current) * 0.12 + (scrollRef.current - 0.25) * 0.35;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRot, 0.05);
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
        <planeGeometry args={[72, 76]} />
        <meshStandardMaterial color="#679b44" roughness={0.95} />
      </mesh>

      {/* Jalan boulevard dua jalur */}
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

      {/* ====== GERBANG UTAMA UNIVERSITAS ISLAM INDONESIA (MELENGKUNG) ====== */}
      <group position={[0, 0, 14.5]}>
        <mesh position={[-11.4, 3.1, 0]}>
          <boxGeometry args={[1.5, 6.2, 1.4]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.65} />
        </mesh>
        <mesh position={[11.4, 3.1, 0]}>
          <boxGeometry args={[1.5, 6.2, 1.4]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.65} />
        </mesh>
        <mesh position={[-9.8, 1.6, 0]}>
          <boxGeometry args={[2.1, 3.2, 1.8]} />
          <meshStandardMaterial color="#3b822b" roughness={0.9} />
        </mesh>
        <mesh position={[9.8, 1.6, 0]}>
          <boxGeometry args={[2.1, 3.2, 1.8]} />
          <meshStandardMaterial color="#3b822b" roughness={0.9} />
        </mesh>

        {/* Palang putih melengkung + spanduk UNIVERSITAS ISLAM INDONESIA */}
        <mesh geometry={bodyGeo}>
          <meshStandardMaterial color="#f1f5f9" roughness={0.45} />
        </mesh>
        <mesh geometry={frontGeo}>
          <meshBasicMaterial map={bannerTex} />
        </mesh>
        <mesh geometry={backGeo}>
          <meshBasicMaterial map={bannerTex} />
        </mesh>
      </group>

      {/* ====== PELATARAN & MASJID ULIL ALBAB UII (Ujung Boulevard) ====== */}
      <group position={[0, 0, -21]}>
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
        <mesh position={[0, 3.7, 4.35]}>
          <planeGeometry args={[11.2, 2.2]} />
          <meshStandardMaterial color={glassBlue} metalness={0.55} roughness={0.18} />
        </mesh>
        {[-5.2, -3.1, -1.0, 1.0, 3.1, 5.2].map((px) => (
          <mesh key={px} position={[px, 1.4, 4.38]}>
            <boxGeometry args={[0.42, 2.6, 0.35]} />
            <meshStandardMaterial color={peachDark} roughness={0.65} />
          </mesh>
        ))}
        <mesh position={[0, 1.35, 4.26]}>
          <planeGeometry args={[10.4, 2.4]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </mesh>

        {/* 3 Gable Segitiga Fasad Tengah */}
        {[-3.2, 0, 3.2].map((gx) => (
          <mesh key={gx} position={[gx, 6.45, 4.25]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[2.1, 2.1, 0.35]} />
            <meshStandardMaterial color={peachDark} roughness={0.6} />
          </mesh>
        ))}

        {/* Menara Kembar Kiri & Kanan */}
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
            <mesh position={[0, 3.8, 2.02]}>
              <planeGeometry args={[1.65, 4.2]} />
              <meshStandardMaterial color={glassBlue} metalness={0.55} roughness={0.18} />
            </mesh>
            <mesh position={[0, 8.6, 0]} rotation={[0, Math.PI / 4, 0]}>
              <coneGeometry args={[3.1, 2.3, 4]} />
              <meshStandardMaterial color={roofDark} roughness={0.55} />
            </mesh>
          </group>
        ))}

        {/* Leher Kubah & Kubah Emas Ikonik */}
        <mesh position={[0, 6.4, -0.3]}>
          <cylinderGeometry args={[4.4, 4.4, 1.0, 24]} />
          <meshStandardMaterial color={peach} roughness={0.65} />
        </mesh>
        <mesh position={[0, 7.0, -0.3]}>
          <sphereGeometry args={[4.25, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial color="#eab308" metalness={0.75} roughness={0.2} />
        </mesh>
        <mesh position={[0, 11.4, -0.3]}>
          <cylinderGeometry args={[0.07, 0.14, 0.9, 8]} />
          <meshStandardMaterial color="#facc15" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
}

interface HeroCamApi {
  rotate: (deg: number) => void;
  zoom: (factor: number) => void;
  reset: () => void;
}

const HERO_DEFAULT = {
  pos: new THREE.Vector3(0, 9.2, 39),
  target: new THREE.Vector3(0, 3.8, -3),
};

function HeroCamBridge({
  apiRef,
  controlsRef,
  userMoved,
}: {
  apiRef: React.MutableRefObject<HeroCamApi | null>;
  controlsRef: React.MutableRefObject<any>;
  userMoved: React.MutableRefObject<boolean>;
}) {
  const { camera, size } = useThree();

  // Responsif HP/desktop: atur jarak kamera awal jika aspek kontainer sempit
  React.useEffect(() => {
    if (userMoved.current) return;
    const aspect = size.width / Math.max(size.height, 1);
    const zDist = aspect < 1.15 ? 45 : 39;
    const yHeight = aspect < 1.15 ? 10.2 : 9.2;
    camera.position.set(0, yHeight, zDist);
    const ctrl = controlsRef.current;
    if (ctrl) {
      ctrl.target.copy(HERO_DEFAULT.target);
      ctrl.update();
    } else {
      camera.lookAt(HERO_DEFAULT.target);
    }
  }, [size.width, size.height, camera, controlsRef, userMoved]);

  React.useEffect(() => {
    apiRef.current = {
      rotate: (deg: number) => {
        userMoved.current = true;
        const ctrl = controlsRef.current;
        const tgt = ctrl?.target ? ctrl.target.clone() : HERO_DEFAULT.target.clone();
        const off = camera.position.clone().sub(tgt);
        const rad = (deg * Math.PI) / 180;
        const x = off.x * Math.cos(rad) - off.z * Math.sin(rad);
        const z = off.x * Math.sin(rad) + off.z * Math.cos(rad);
        camera.position.set(tgt.x + x, camera.position.y, tgt.z + z);
        camera.lookAt(tgt);
        ctrl?.update();
      },
      zoom: (factor: number) => {
        userMoved.current = true;
        const ctrl = controlsRef.current;
        const tgt = ctrl?.target ? ctrl.target.clone() : HERO_DEFAULT.target.clone();
        const off = camera.position.clone().sub(tgt);
        const nextLen = THREE.MathUtils.clamp(off.length() * factor, 16, 68);
        off.normalize().multiplyScalar(nextLen);
        camera.position.copy(tgt.clone().add(off));
        ctrl?.update();
      },
      reset: () => {
        userMoved.current = false;
        const ctrl = controlsRef.current;
        camera.position.copy(HERO_DEFAULT.pos);
        if (ctrl) {
          ctrl.target.copy(HERO_DEFAULT.target);
          ctrl.update();
        }
      },
    };
    return () => { apiRef.current = null; };
  }, [camera, controlsRef, apiRef, userMoved]);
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

/** Hero canvas Landing: Gerbang Melengkung UII, Jalan Boulevard, & Masjid Ulil Albab (putar 360° & geser bebas). */
export default function Masjid3D({ scrollProgressRef }: { scrollProgressRef: React.MutableRefObject<number> }) {
  const [failed, setFailed] = useState(false);
  const userMoved = useRef(false);
  const controlsRef = useRef<any>(null);
  const apiRef = useRef<HeroCamApi | null>(null);

  if (failed) {
    return <img src={gerbangImg} alt="Gerbang Universitas Islam Indonesia dan Masjid Ulil Albab" />;
  }

  return (
    <MasjidBoundary onFail={() => setFailed(true)}>
      <div className="mini-3d-toolbar" role="group" aria-label="Kontrol 3D Ikon Kampus">
        <button type="button" onClick={() => apiRef.current?.rotate(-30)} title="Putar Kiri" aria-label="Putar Kiri"><RotateCcw size={14} /></button>
        <button type="button" onClick={() => apiRef.current?.rotate(30)} title="Putar Kanan" aria-label="Putar Kanan"><RotateCw size={14} /></button>
        <button type="button" onClick={() => apiRef.current?.zoom(0.8)} title="Zoom In" aria-label="Zoom In"><ZoomIn size={14} /></button>
        <button type="button" onClick={() => apiRef.current?.zoom(1.25)} title="Zoom Out" aria-label="Zoom Out"><ZoomOut size={14} /></button>
        <button type="button" onClick={() => apiRef.current?.reset()} title="Reset Kamera" aria-label="Reset Kamera"><RefreshCw size={14} /></button>
      </div>
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [HERO_DEFAULT.pos.x, HERO_DEFAULT.pos.y, HERO_DEFAULT.pos.z], fov: 46, near: 0.5, far: 400 }}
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
        <fog attach="fog" args={['#dbeafe', 54, 130]} />
        <ambientLight intensity={0.95} />
        <hemisphereLight args={['#ffffff', '#86efac', 0.55]} />
        <directionalLight position={[22, 36, 26]} intensity={1.3} />
        <directionalLight position={[-18, 20, -14]} intensity={0.45} color="#eff6ff" />
        <UiiCampusIconScene scrollRef={scrollProgressRef} userMoved={userMoved} />
        <HeroCamBridge apiRef={apiRef} controlsRef={controlsRef} userMoved={userMoved} />
        <OrbitControls
          ref={controlsRef}
          makeDefault
          enableDamping
          dampingFactor={0.08}
          enableRotate
          enablePan
          screenSpacePanning
          enableZoom
          minDistance={16}
          maxDistance={68}
          minPolarAngle={0.1}
          maxPolarAngle={Math.PI * 0.49}
          target={[HERO_DEFAULT.target.x, HERO_DEFAULT.target.y, HERO_DEFAULT.target.z]}
          onStart={() => { userMoved.current = true; }}
        />
      </Canvas>
    </MasjidBoundary>
  );
}
