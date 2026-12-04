import { useMemo } from 'react';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';

export interface RoomAnchor {
  key: string;
  label: string;
  color: string;
  selectable: boolean;
  pos: [number, number, number];
}

const ROOM_MATCHERS: { match: RegExp; key: string; label: string; color: string; selectable: boolean }[] = [
  { match: /toilet/i, key: 'toilet', label: 'Toilet', color: '#0F766E', selectable: false },
  { match: /robotika/i, key: 'robotika', label: 'Lab Robotika', color: '#D97706', selectable: true },
  { match: /04[_.]?05/i, key: '0405', label: '04.05 GB', color: '#D97706', selectable: true },
  { match: /04[_.]?06/i, key: '0406', label: '04.06 GB', color: '#D97706', selectable: true },
  { match: /lift/i, key: 'lift', label: 'Lift Lt. 4', color: '#1E3A8A', selectable: false },
  { match: /tangga/i, key: 'tangga', label: 'Tangga', color: '#475569', selectable: false },
  { match: /koridor/i, key: 'koridor', label: 'Koridor Datar', color: '#059669', selectable: false },
];

/**
 * Memuat file .glb lalu menormalkan skala/posisi agar konsisten dengan preset kamera:
 * - diskalakan sehingga lebar footprint = targetWidth
 * - dipusatkan di XZ dan diletakkan rata di lantai (min.y = 0)
 * Mengembalikan objek siap-render + daftar anchor label ruangan (koordinat dunia).
 */
export function useNormalizedGlb(url: string, targetWidth: number, withRoomMeta = false) {
  const { scene } = useGLTF(url);
  return useMemo(() => {
    const obj = scene.clone(true);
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
          mat.emissiveIntensity = 0.9;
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

    const anchors: RoomAnchor[] = [];
    if (withRoomMeta) {
      const seen = new Set<string>();
      obj.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        const nm = m.name || m.parent?.name || '';
        for (const rk of ROOM_MATCHERS) {
          if (rk.match.test(nm) && !seen.has(rk.key)) {
            seen.add(rk.key);
            const mb = new THREE.Box3().setFromObject(m);
            const c = new THREE.Vector3();
            mb.getCenter(c);
            if (rk.selectable) {
              m.userData.roomKey = rk.key;
              // material unik per ruang agar hover highlight terisolasi
              m.material = (m.material as THREE.Material).clone();
            }
            anchors.push({
              key: rk.key,
              label: rk.label,
              color: rk.color,
              selectable: rk.selectable,
              pos: [c.x * scale + offset.x, mb.max.y * scale + offset.y + 1.4, c.z * scale + offset.z],
            });
            break;
          }
        }
      });
    }

    return { obj, scale, offset, anchors, size };
  }, [scene, targetWidth, withRoomMeta]);
}
