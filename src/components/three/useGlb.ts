import { useMemo } from 'react';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';

export interface Anchor {
  key: string;
  label: string;
  color: string;
  pos: [number, number, number];
  doorId?: string;
}

/** Normalisasi model .glb: skala agar lebar = targetWidth, pusat XZ, rata lantai (min.y=0). */
export function normalize(objIn: THREE.Object3D, targetWidth: number) {
  const obj = objIn.clone(true);
  obj.updateMatrixWorld(true);
  obj.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) {
      m.castShadow = true;
      m.receiveShadow = true;
      const matName = (m.material as THREE.Material | undefined)?.name || '';
      if (/beacon/i.test(m.name) || /beacon/i.test(matName)) {
        const mat = (m.material as THREE.MeshStandardMaterial).clone();
        mat.emissive = new THREE.Color(0x22c55e);
        mat.emissiveIntensity = 0.95;
        m.material = mat;
      }
    }
  });
  const box = new THREE.Box3().setFromObject(obj);
  const size = new THREE.Vector3();
  box.getSize(size);
  const center = new THREE.Vector3();
  box.getCenter(center);
  const scale = targetWidth / Math.max(size.x, size.z, 0.001);
  const offset = new THREE.Vector3(-center.x * scale, -box.min.y * scale, -center.z * scale);
  return { obj, scale, offset, size };
}

interface NamedAnchor {
  match: RegExp;
  key: string;
  label: string;
  color: string;
  doorId?: string;
  yLift?: number;
}

const INTERIOR_ANCHORS: NamedAnchor[] = [
  { match: /Sekat_Fisika2|Fisika_2/i, key: 'fisika2', label: 'Lab Fisika 2', color: '#D97706', doorId: 'fisika2', yLift: 5.5 },
  { match: /Sekat_Fisika1|Fisika_1/i, key: 'fisika1', label: 'Lab Fisika 1', color: '#D97706', doorId: 'fisika1', yLift: 5.5 },
  { match: /Robotika/i, key: 'robotika', label: 'Lab Robotika & Inovasi', color: '#D97706', doorId: 'robotika1', yLift: 5.8 },
  { match: /Shaft_Lift|Lift_Lt4/i, key: 'lift', label: 'Lift Lt. 4', color: '#1E3A8A', doorId: 'lift', yLift: 4.5 },
  { match: /Tangga_Timur|Dinding_Tangga|Railing/i, key: 'tangga', label: 'Tangga Timur (Dihindari)', color: '#475569', doorId: 'tangga', yLift: 4.8 },
];

/**
 * Interior Lantai 4 — memuat model .glb akurat, menormalkan skala, dan
 * mengekstrak anchor pintu/ruang dari nama objek (Pintu_1..6, BLE_B1..B5).
 */
export function useInteriorGlb(url: string, targetWidth: number) {
  const { scene } = useGLTF(url);
  return useMemo(() => {
    const { obj, scale, offset } = normalize(scene, targetWidth);

    const doorAnchors: Anchor[] = [];
    const beaconAnchors: Anchor[] = [];
    const roomAnchors: Anchor[] = [];
    const doorMeshes: Record<string, THREE.Mesh> = {};
    const seenRoom = new Set<string>();

    obj.updateMatrixWorld(true);
    obj.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const nm = m.name || '';
      const mb = new THREE.Box3().setFromObject(m);
      const c = new THREE.Vector3();
      mb.getCenter(c);
      const world = (v: THREE.Vector3, extraY = 0): [number, number, number] => [
        v.x * scale + offset.x,
        mb.max.y * scale + offset.y + extraY,
        v.z * scale + offset.z,
      ];

      const doorMatch = nm.match(/^Pintu_(\d)_/);
      if (doorMatch) {
        const n = parseInt(doorMatch[1], 10);
        const doorId = ['fisika2', 'fisika1', 'robotika1', 'lift', 'robotika2', 'tangga'][n - 1];
        const label = [
          'P1 · Fisika 2',
          'P2 · Fisika 1',
          'P3 · Robotika 1',
          'P4 · Lift Lt. 4',
          'P5 · Robotika 2',
          'P6 · Tangga',
        ][n - 1];
        const color = n === 4 ? '#1E3A8A' : n === 6 ? '#475569' : '#D97706';
        doorAnchors.push({ key: `door${n}`, label, color, pos: world(c, 0.8), doorId });
        m.userData.doorId = doorId;
        m.material = (m.material as THREE.Material).clone();
        doorMeshes[doorId] = m;
        return;
      }

      const beaconMatch = nm.match(/BLE_B(\d)/);
      if (beaconMatch) {
        const idx = parseInt(beaconMatch[1], 10);
        beaconAnchors.push({ key: `B${idx}`, label: `B${idx}`, color: '#059669', pos: world(c, 0.4) });
        return;
      }

      for (const ra of INTERIOR_ANCHORS) {
        if (ra.match.test(nm) && !seenRoom.has(ra.key)) {
          seenRoom.add(ra.key);
          roomAnchors.push({
            key: ra.key,
            label: ra.label,
            color: ra.color,
            pos: world(c, ra.yLift ?? 4.8),
            doorId: ra.doorId,
          });
          break;
        }
      }
    });

    return { obj, scale, offset, doorAnchors, beaconAnchors, roomAnchors, doorMeshes };
  }, [scene, targetWidth]);
}

/** Masjid Ulil Albab — model .glb, dinormalisasi. */
export function useMasjidGlb(url: string, targetWidth: number) {
  const { scene } = useGLTF(url);
  return useMemo(() => normalize(scene, targetWidth), [scene, targetWidth]);
}
