'use client';
import { drawLabel } from '@/lib/draw';
import { useCanvasTexture } from './shared';
import type { ThreeElements } from '@react-three/fiber';

type Props = ThreeElements['group'] & { text: string; height?: number; color?: string; weight?: number; anchor?: 'left' | 'center' };

/** Flat caption in world space; `height` is in world units. */
export function Label({ text, height = 0.2, color = '#9A9CB0', weight = 500, anchor = 'left', ...group }: Props) {
  const tex = useCanvasTexture(() => drawLabel(text, { color, weight, size: 64 }), [text, color, weight]);
  const img = tex.image as HTMLCanvasElement;
  const w = (img.width / img.height) * height;
  return (
    <group {...group}>
      <mesh position={[anchor === 'left' ? w / 2 : 0, 0, 0]}>
        <planeGeometry args={[w, height]} />
        <meshBasicMaterial map={tex} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}
