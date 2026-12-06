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

/**
 * Interior Lantai 4 — memuat model .glb akurat, menormalkan skala, dan
 * mengekstrak anchor 6 pintu & 5 beacon + posisi label ruangan anti-tumpuk.
 */
export function useInteriorGlb(url: string, targetWidth: number) {
  const { scene } = useGLTF(url);
  return useMemo(() => {
    const { obj, scale, offset } = normalize(scene, targetWidth);

    const doorAnchors: Anchor[] = [];
    const beaconAnchors: Anchor[] = [];
    const doorPosMap: Record<string, [number, number, number]> = {};
    const doorMeshes: Record<string, THREE.Mesh> = {};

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
          'P4 · Lift',
          'P5 · Robotika 2',
          'P6 · Tangga',
        ][n - 1];
        const color = n === 4 ? '#1E3A8A' : n === 6 ? '#475569' : '#D97706';
        const dPos = world(c, 0.7);
        doorAnchors.push({ key: `door${n}`, label, color, pos: dPos, doorId });
        doorPosMap[doorId] = dPos;
        m.userData.doorId = doorId;
        m.material = (m.material as THREE.Material).clone();
        doorMeshes[doorId] = m;
        return;
      }

      const beaconMatch = nm.match(/BLE_B(\d)/);
      if (beaconMatch) {
        const idx = parseInt(beaconMatch[1], 10);
        beaconAnchors.push({ key: `B${idx}`, label: `B${idx}`, color: '#059669', pos: world(c, 0.4) });
      }
    });

    // Hitung anchor ruangan tepat di atas masing-masing ruangan agar tidak saling menimpa
    const roomAnchors: Anchor[] = [];
    if (doorPosMap.fisika2) {
      roomAnchors.push({
        key: 'fisika2',
        label: 'Lab Fisika 2',
        color: '#D97706',
        pos: [doorPosMap.fisika2[0], 11.5, doorPosMap.fisika2[2] - 8],
        doorId: 'fisika2',
      });
    }
    if (doorPosMap.fisika1) {
      roomAnchors.push({
        key: 'fisika1',
        label: 'Lab Fisika 1',
        color: '#D97706',
        pos: [doorPosMap.fisika1[0], 11.5, doorPosMap.fisika1[2] - 8],
        doorId: 'fisika1',
      });
    }
    if (doorPosMap.robotika1 && doorPosMap.robotika2) {
      roomAnchors.push({
        key: 'robotika',
        label: 'Lab Robotika & Inovasi',
        color: '#D97706',
        pos: [(doorPosMap.robotika1[0] + doorPosMap.robotika2[0]) / 2, 12.2, doorPosMap.robotika1[2] - 9],
        doorId: 'robotika1',
      });
    }
    if (doorPosMap.lift) {
      roomAnchors.push({
        key: 'lift',
        label: 'Lift Lt. 4',
        color: '#1E3A8A',
        pos: [doorPosMap.lift[0], 12.0, doorPosMap.lift[2] - 3],
        doorId: 'lift',
      });
    }
    if (doorPosMap.tangga) {
      roomAnchors.push({
        key: 'tangga',
        label: 'Tangga Timur',
        color: '#475569',
        pos: [doorPosMap.tangga[0] + 4, 11.0, doorPosMap.tangga[2] - 2],
        doorId: 'tangga',
      });
    }

    return { obj, scale, offset, doorAnchors, beaconAnchors, roomAnchors, doorMeshes };
  }, [scene, targetWidth]);
}

/** Masjid Ulil Albab — model .glb, dinormalisasi. */
export function useMasjidGlb(url: string, targetWidth: number) {
  const { scene } = useGLTF(url);
  return useMemo(() => normalize(scene, targetWidth), [scene, targetWidth]);
}
