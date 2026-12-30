import { aim, layout } from "../data/geometry";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Room, Seat, eye } from "../data/cinema";
export type Props = {
  r: Room;
  selected?: Seat;
  first?: Seat;
  hover: (s?: Seat) => void;
  choose: (s: Seat) => void;
  reduced: boolean;
  fail: () => void;
};
type Part = [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  string?,
  number?,
];
// dimensions, local centre, edge radius, optional finish and pitch
const parts: Part[] = [
  [0.54, 0.78, 0.17, 0, 0.67, 0.215, 0.075, undefined, -0.12],
  [0.53, 0.25, 0.18, 0, 0.96, 0.167, 0.07, undefined, -0.1],
  [0.51, 0.15, 0.48, 0, 0.4, -0.085, 0.061],
  [0.55, 0.59, 0.08, 0, 0.59, 0.3, 0.035, "#211d21", -0.12],
  [0.4, 0.36, 0.36, 0, 0.18, 0, 0.03, "#19161b"],
  ...[-0.293, 0.293].map(
    (x) => [0.075, 0.12, 0.56, x, 0.55, 0, 0.035, "#262125"] as Part,
  ),
];
function Chairs({
  r,
  hot,
  pick,
  set,
}: {
  r: Room;
  hot?: Seat;
  pick: Props["choose"];
  set: Props["hover"];
}) {
  const group = useRef<THREE.Group>(null!);
  const shapes = useMemo(
    () =>
      parts.map(
        ([w, h, d, , , , radius]) => new RoundedBoxGeometry(w, h, d, 1, radius),
      ),
    [],
  );
  useLayoutEffect(() => {
    group.current.children.forEach((m, j) => {
      const mesh = m as THREE.InstancedMesh,
        [, , , x, y, z, , color, tilt] = parts[j];
      layout(mesh, r, x, y, z, tilt, color, hot);
    });
  }, [r, hot]);
  return (
    <group
      ref={group}
      onPointerOver={(e) => {
        e.stopPropagation();
        set(r.seats[e.instanceId!]);
      }}
      onPointerMove={(e) => {
        e.stopPropagation();
        set(r.seats[e.instanceId!]);
      }}
      onPointerOut={() => set()}
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta < 6) pick(r.seats[e.instanceId!]);
      }}
    >
      {shapes.map((geo, j) => (
        <instancedMesh key={j} args={[geo, undefined, r.seats.length]}>
          <meshStandardMaterial roughness={0.79} />
        </instancedMesh>
      ))}
    </group>
  );
}
function Block({
  at,
  size,
  color,
  lit = false,
}: {
  at: [number, number, number];
  size: [number, number, number];
  color: string;
  lit?: boolean;
}) {
  return (
    <mesh position={at}>
      <boxGeometry args={size} />
      {lit ? (
        <meshBasicMaterial color={color} />
      ) : (
        <meshStandardMaterial color={color} />
      )}
    </mesh>
  );
}
function Hall({ r }: { r: Room }) {
  const deep = r.front + r.pitch * r.n + 1,
    h = r.height + 2.6;
  return (
    <>
      <hemisphereLight intensity={1.15} color="#ffede1" groundColor="#876574" />
      <directionalLight position={[5, 9, -3]} intensity={2.1} color="#ffdebb" />
      <pointLight
        position={[0, 4, 1.2]}
        color="#fff3d9"
        intensity={95}
        distance={18}
      />
      <Block
        at={[0, -0.16, deep / 2]}
        size={[r.width, 0.3, deep]}
        color="#242127"
      />
      <Block at={[0, h / 2, -0.3]} size={[r.width, h, 0.3]} color="#141217" />
      <Block
        at={[0, 1.4 + r.height / 2, -0.09]}
        size={[r.screen + 0.32, r.height + 0.32, 0.14]}
        color="#050508"
      />
      <Block
        at={[0, 1.4 + r.height / 2, 0]}
        size={[r.screen, r.height, 0.06]}
        color="#fff1d4"
        lit
      />
      {Array.from({ length: r.n }, (_, j) => {
        const y = j * r.rise,
          z = r.front + j * r.pitch;
        return (
          <group key={j}>
            <Block
              at={[0, y / 2 - 0.02, z]}
              size={[r.width, y + 0.04, r.pitch]}
              color={j % 2 ? "#393038" : "#322c31"}
            />
            <Block
              at={[0, y - 0.04, z - r.pitch / 2]}
              size={[r.width, 0.023, 0.02]}
              color="#e49750"
              lit
            />
            {[-1, 1].map((k) => (
              <Block
                key={k}
                at={[k * (r.width / 2 - 0.35), y + 0.01, z]}
                size={[0.07, 0.02, 0.35]}
                color="#ffc484"
                lit
              />
            ))}
          </group>
        );
      })}
      {[-1, 1].map((k) => (
        <group key={k}>
          {Array.from({ length: 8 }, (_, j) => {
            const x = (k * r.width) / 2,
              z = ((j + 0.5) * deep) / 8;
            return (
              <group key={j}>
                <Block
                  at={[x, h / 2, z]}
                  size={[0.12, h, deep / 8 - 0.02]}
                  color={j % 2 ? "#372834" : "#2b2029"}
                />
                <Block
                  at={[x - k * 0.08, h * 0.61, z - deep / 16]}
                  size={[0.04, h * 0.45, 0.028]}
                  color="#e1a062"
                  lit
                />
                <Block
                  at={[x - k * 0.2, h * 0.61, z]}
                  size={[0.33, 0.66, 0.46]}
                  color="#141319"
                />
              </group>
            );
          })}
        </group>
      ))}
    </>
  );
}
function World({ r, selected, first, reduced, hover, choose, fail }: Props) {
  const { camera, size, gl, invalidate } = useThree(),
    cam = camera as THREE.PerspectiveCamera;
  const [hot, set] = useState<Seat>();
  const other = useMemo(
    () => new THREE.PerspectiveCamera(60, 1, 0.04, 150),
    [],
  );
  const target = useMemo(
    () => new THREE.Vector3(0, 1.6, (r.front + r.n * r.pitch) * 0.54),
    [r],
  );
  const end = useRef(new THREE.Vector3()),
    rotation = useRef(new THREE.Quaternion()),
    moving = useRef(false);
  const split = !!(first && selected),
    vertical = size.width < size.height * 1.35 && split;
  useEffect(() => {
    const el = gl.domElement;
    el.addEventListener("webglcontextlost", fail);
    return () => el.removeEventListener("webglcontextlost", fail);
  }, [gl, fail]);
  useLayoutEffect(() => {
    const aspect =
      (size.width / size.height) * (split ? (vertical ? 2 : 0.5) : 1);
    if (selected) {
      if (first) aim(other, r, first, aspect);
      if (cam.position.y === 18 && cam.position.z === 28) cam.lookAt(target);
      const dest = cam.clone();
      aim(dest, r, selected, aspect);
      end.current.copy(dest.position);
      rotation.current.copy(dest.quaternion);
      cam.aspect = aspect;
      cam.fov = dest.fov;
      cam.updateProjectionMatrix();
      moving.current = true;
      set(undefined);
    } else {
      moving.current = false;
      cam.aspect = aspect;
      cam.fov = 43;
      cam.updateProjectionMatrix();
      const dist = Math.max(
        (r.width * 1.66) / aspect,
        (r.front + r.n * r.pitch) * 1.34,
      );
      cam.position
        .copy(target)
        .add(
          new THREE.Vector3(0.09, 0.72, 0.69).normalize().multiplyScalar(dist),
        );
      cam.lookAt(target);
    }
    invalidate();
  }, [
    selected,
    first,
    size,
    r,
    cam,
    target,
    split,
    vertical,
    other,
    invalidate,
  ]);
  useFrame(({ scene }, dt) => {
    if (moving.current) {
      const f = reduced || split ? 1 : 1 - Math.exp(-7 * Math.min(dt, 0.08));
      cam.position.lerp(end.current, f);
      cam.quaternion.slerp(rotation.current, f);
      if (cam.position.distanceTo(end.current) < 0.004) {
        cam.position.copy(end.current);
        cam.quaternion.copy(rotation.current);
        moving.current = false;
      } else invalidate();
    }
    const w = size.width,
      h = size.height;
    function draw(c: THREE.Camera, x: number, y: number, a: number, b: number) {
      gl.setViewport(x, y, a, b);
      gl.setScissor(x, y, a, b);
      gl.render(scene, c);
    }
    gl.setScissorTest(split);
    if (split) {
      if (vertical) {
        draw(other, 0, h / 2, w, h / 2);
        draw(cam, 0, 0, w, h / 2);
      } else {
        draw(other, 0, 0, w / 2, h);
        draw(cam, w / 2, 0, w / 2, h);
      }
    } else draw(cam, 0, 0, w, h);
  }, 1);
  return (
    <>
      <color attach="background" args={["#100f12"]} />
      <Hall r={r} />
      {selected && (
        <mesh
          position={[0, r.height + 2.6, (r.front + r.pitch * r.n) / 2]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[r.width, r.front + r.pitch * r.n + 2]} />
          <meshStandardMaterial color="#19161a" />
        </mesh>
      )}
      <Chairs
        r={r}
        hot={hot}
        set={(s) => {
          if (!selected) {
            set(s);
            hover(s);
          }
        }}
        pick={(s) => {
          if (!selected) choose(s);
        }}
      />
      {!selected && (
        <OrbitControls
          target={target}
          makeDefault
          enableDamping={!reduced}
          minDistance={2}
          maxDistance={100}
          minPolarAngle={0.02}
          maxPolarAngle={1.51}
        />
      )}
    </>
  );
}
export default function Scene(props: Props) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ near: 0.04, far: 180, position: [0, 18, 28] }}
      gl={{ antialias: true }}
    >
      <World {...props} />
    </Canvas>
  );
}
