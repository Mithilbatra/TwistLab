import type { ThreeEvent } from '@react-three/fiber';
import { Matrix4, Quaternion, type Camera, type Vector3 } from 'three';

/** What the cube, piece and clock models have in common: timing, rotations and dragging. */

/** Seconds for a quarter turn at 1× speed. */
export const TURN_SECONDS = 0.28;
/** Pixels the pointer must travel before a drag on the puzzle commits to a turn. */
export const DRAG_THRESHOLD = 14;

export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

const scratchMatrix = new Matrix4();
const quaternions = new WeakMap<readonly number[], Quaternion>();

/** A row-major 3×3 rotation as a quaternion. The engines hand back the same few rotations again and again, so each is converted once. */
export function quaternionOf(rot: readonly number[]): Quaternion {
  let quaternion = quaternions.get(rot);
  if (!quaternion) {
    scratchMatrix.set(rot[0], rot[1], rot[2], 0, rot[3], rot[4], rot[5], 0, rot[6], rot[7], rot[8], 0, 0, 0, 0, 1);
    quaternion = new Quaternion().setFromRotationMatrix(scratchMatrix);
    quaternions.set(rot, quaternion);
  }
  return quaternion;
}

/** Where a point lands on screen: pixels from the middle of the canvas, y pointing down. */
export function toScreen(point: Vector3, camera: Camera, size: { width: number; height: number }): [number, number] {
  const projected = point.clone().project(camera);
  return [(projected.x * size.width) / 2, (-projected.y * size.height) / 2];
}

/**
 * After a press on the puzzle, waits until the pointer has moved far enough to mean a drag, then calls `onDrag` once with
 * how far it went in pixels. The camera is held still meanwhile so that it does not orbit as well.
 */
export function followDrag(
  event: ThreeEvent<PointerEvent>,
  controls: { enabled: boolean } | null,
  onDrag: (dx: number, dy: number) => void,
) {
  const { clientX, clientY } = event.nativeEvent;
  if (controls) controls.enabled = false;

  const finish = () => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', finish);
    window.removeEventListener('pointercancel', finish);
    if (controls) controls.enabled = true;
  };
  const onMove = (pointer: PointerEvent) => {
    const dx = pointer.clientX - clientX;
    const dy = pointer.clientY - clientY;
    if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    finish();
    onDrag(dx, dy);
  };

  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', finish);
  window.addEventListener('pointercancel', finish);
}
