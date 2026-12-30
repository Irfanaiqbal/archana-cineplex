import { PerspectiveCamera, Matrix4, InstancedMesh, Color } from "three";
import { eye, Room, Seat } from "./cinema";
export function aim(
  camera: PerspectiveCamera,
  r: Room,
  s: Seat,
  aspect: number,
) {
  camera.aspect = aspect;
  camera.fov = Math.max(58, (2 * Math.atan(0.95 / aspect) * 180) / Math.PI);
  camera.position.set(...eye(s));
  camera.lookAt(0, 1.4 + r.height / 2, 0);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
export function layout(
  mesh: InstancedMesh,
  r: Room,
  x: number,
  y: number,
  z: number,
  tilt = 0,
  color?: string,
  hot?: Seat,
) {
  const mat = new Matrix4().makeRotationX(tilt);
  r.seats.forEach((s, i) => {
    mesh.setMatrixAt(i, mat.setPosition(s.x + x, s.y + y, s.z + z));
    mesh.setColorAt(i, new Color(s === hot ? "#ffce61" : color || r.color));
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.instanceColor!.needsUpdate = true;
  mesh.computeBoundingSphere();
}
