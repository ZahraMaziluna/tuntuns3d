import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';
import RoomLabelBillboard from './RoomLabelBillboard';

/**
 * Slot model .glb dari Blender.
 * Cukup letakkan file di `public/models/` lalu set GLB_URL = 'models/gedung-fti.glb'
 * (atau URL absolut). Selama masih null, dipakai model prosedural.
 */
export const GLB_URL: string | null = null;

const FLOOR_H = 3.1;
const H = FLOOR_H * 4;

function facadeTexture(cols: number, rows: number) {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f3f6fb';
  ctx.fillRect(0, 0, S, S);
  const mx = 16, my = 16, gx = 12, gy = 12;
  const cw = (S - mx * 2 - gx * (cols - 1)) / cols;
  const ch = (S - my * 2 - gy * (rows - 1)) / rows;
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < cols; k++) {
      const x = mx + k * (cw + gx);
      const y = my + r * (ch + gy);
      ctx.fillStyle = '#c7dcf7';
      ctx.fillRect(x, y, cw, ch);
      ctx.strokeStyle = '#a3c1e6';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(x, y, cw, ch);
      ctx.fillStyle = 'rgba(255,255,255,.4)';
      ctx.fillRect(x + 2, y + 2, Math.max(2, cw * 0.28), ch - 4);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function signTexture(text: string) {
  const w = 640, h = 120;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1E3A8A';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(0, 0, w, 10);
  ctx.fillRect(0, h - 10, w, 10);
  ctx.fillStyle = '#FACC15';
  ctx.font = '800 40px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface BlockProps {
  x: number; z: number; w: number; d: number; cols: number; rows: number; roofH?: number;
}
function Wing({ x, z, w, d, cols, rows, roofH = 4 }: BlockProps) {
  const tex = useMemo(() => facadeTexture(cols, rows), [cols, rows]);
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex, roughness: 0.85, metalness: 0 }), [tex]);
  const plain = useMemo(() => new THREE.MeshStandardMaterial({ color: 0xf3f6fb, roughness: 0.9 }), []);
  const mats = useMemo(() => [wall, wall, plain, plain, wall, wall], [wall, plain]);
  return (
    <group>
      <mesh position={[x, H / 2, z]} castShadow receiveShadow material={mats}>
        <boxGeometry args={[w, H, d]} />
      </mesh>
      {/* eave slab */}
      <mesh position={[x, H + 0.45, z]} castShadow>
        <boxGeometry args={[w + 2, 0.9, d + 2]} />
        <meshStandardMaterial color={0x7c4a25} roughness={0.8} />
      </mesh>
      {/* hip roof (4-sided pyramid scaled to footprint) */}
      <mesh
        position={[x, H + 0.9 + roofH / 2, z]}
        scale={[(w / 2) * 1.08 / 0.7071, roofH, (d / 2) * 1.08 / 0.7071]}
        rotation={[0, Math.PI / 4, 0]}
        castShadow
      >
        <coneGeometry args={[1, 1, 4, 1]} />
        <meshStandardMaterial color={0x8a4b1f} roughness={0.85} />
      </mesh>
    </group>
  );
}

function Tree({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 2.5, 0]} castShadow>
        <cylinderGeometry args={[0.7, 0.9, 5, 8]} />
        <meshStandardMaterial color={0x8a5a2b} roughness={0.9} />
      </mesh>
      <mesh position={[0, 7.5, 0]} castShadow>
        <sphereGeometry args={[4, 16, 12]} />
        <meshStandardMaterial color={0x4e9a51} roughness={0.95} />
      </mesh>
    </group>
  );
}

function ProceduralBuilding() {
  const signTex = useMemo(() => signTexture('FAKULTAS TEKNOLOGI INDUSTRI'), []);
  return (
    <group>
      {/* ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[150, 130]} />
        <meshStandardMaterial color={0x7fb079} roughness={1} />
      </mesh>
      {/* plaza */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 20]} receiveShadow>
        <circleGeometry args={[24, 48]} />
        <meshStandardMaterial color={0xd2dae6} roughness={1} />
      </mesh>
      {/* walkway */}
      <mesh position={[0, 0.08, 8]} receiveShadow>
        <boxGeometry args={[9, 0.2, 22]} />
        <meshStandardMaterial color={0xe8edf3} roughness={1} />
      </mesh>

      {/* U-shaped wings */}
      <Wing x={0} z={-18} w={60} d={12} cols={10} rows={4} />
      <Wing x={-24} z={2} w={12} d={28} cols={3} rows={4} />
      <Wing x={24} z={2} w={12} d={28} cols={3} rows={4} />

      {/* entrance canopy */}
      <mesh position={[0, 6.4, -9.5]} castShadow>
        <boxGeometry args={[20, 0.9, 9]} />
        <meshStandardMaterial color={0x1e3a8a} roughness={0.6} />
      </mesh>
      <mesh position={[0, 5.9, -9.5]}>
        <boxGeometry args={[20.4, 0.7, 9.4]} />
        <meshStandardMaterial color={0xfacc15} roughness={0.6} />
      </mesh>
      {[-8.5, 8.5].map((px) => (
        <mesh key={px} position={[px, 3, -5.6]} castShadow>
          <boxGeometry args={[1.1, 6, 1.1]} />
          <meshStandardMaterial color={0x1e3a8a} roughness={0.6} />
        </mesh>
      ))}
      {/* sign */}
      <mesh position={[0, 4.2, -4.97]}>
        <planeGeometry args={[17, 3.2]} />
        <meshBasicMaterial map={signTex} toneMapped={false} />
      </mesh>

      {/* flag pole + flag */}
      <mesh position={[0, 10, 15]} castShadow>
        <cylinderGeometry args={[0.28, 0.28, 20, 10]} />
        <meshStandardMaterial color={0xb8c2cf} roughness={0.4} metalness={0.5} />
      </mesh>
      <mesh position={[3.7, 18.6, 15]}>
        <planeGeometry args={[7, 2.3]} />
        <meshBasicMaterial color={0xdc2626} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[3.7, 16.3, 15]}>
        <planeGeometry args={[7, 2.3]} />
        <meshBasicMaterial color={0xffffff} side={THREE.DoubleSide} />
      </mesh>

      {/* trees */}
      {[[-46, 30], [46, 30], [-52, -6], [52, -6], [-38, 44], [38, 44]].map(([x, z]) => (
        <Tree key={`${x},${z}`} x={x} z={z} />
      ))}

      {/* floating label */}
      <RoomLabelBillboard position={[0, H + 9, -18]} label="Gedung FTI UII" color="#1E3A8A" size={22} />
    </group>
  );
}

/** Versi yang memakai file .glb dari Blender (siap dipakai nanti). */
function GlbBuilding({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  return <primitive object={scene} />;
}

/**
 * ExteriorBuilding3D — model prosedural Gedung FTI UII berbentuk U,
 * dengan slot useGLTF siap ganti file .glb dari Blender.
 */
export default function ExteriorBuilding3D() {
  if (GLB_URL) {
    return (
      <React.Suspense fallback={null}>
        <GlbBuilding url={GLB_URL} />
      </React.Suspense>
    );
  }
  return <ProceduralBuilding />;
}
