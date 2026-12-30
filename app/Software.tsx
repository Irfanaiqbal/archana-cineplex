import { useRef, useLayoutEffect } from "react";
import { PerspectiveCamera, Vector3 } from "three";
import { aim } from "../data/geometry";
import { Seat } from "../data/cinema";
import type { Props } from "./Scene";
type Point = [number, number, number];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(v, b));
// Canvas fallback uses the same 3D coordinates and camera as the GPU renderer.
export default function Software({
  r,
  selected,
  first,
  hover,
  choose,
  reduced,
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null!);
  const actions = useRef({ hover, choose });
  actions.current = { hover, choose };
  const orbit = useRef({ angle: 0.11, tilt: 0.77, scale: 1, x: 0, y: 0 });
  useLayoutEffect(() => {
    const el = ref.current,
      c = el.getContext("2d")!,
      o = orbit.current;
    const deep = r.front + r.pitch * r.n,
      half = r.width / 2,
      h = r.height + 2.6;
    let hits: { s: Seat; x: number; y: number; w: number; h: number }[] = [],
      hot: Seat | undefined;
    let frame = 0,
      progress = selected && !first && !reduced ? 0 : 1,
      start = performance.now();
    function paint(w: number, height: number, s?: Seat) {
      const camera = new PerspectiveCamera(43, w / height, 0.04, 180);
      const d = Math.max((r.width * 1.66 * height) / w, deep * 1.34) / o.scale;
      const target = new Vector3(o.x, 1.55 + o.y, deep * 0.54);
      camera.position
        .set(
          Math.sin(o.angle) * Math.cos(o.tilt),
          Math.sin(o.tilt),
          Math.cos(o.angle) * Math.cos(o.tilt),
        )
        .multiplyScalar(d)
        .add(target);
      camera.lookAt(target);
      if (s) {
        const dest = camera.clone();
        aim(dest, r, s, w / height);
        camera.position.lerp(dest.position, progress);
        camera.quaternion.slerp(dest.quaternion, progress);
        camera.fov += progress * (dest.fov - 43);
        camera.updateProjectionMatrix();
      }
      camera.updateMatrixWorld();
      const f = height / 2 / Math.tan((camera.fov * Math.PI) / 360);
      function point(x: number, y: number, z: number): Point {
        const v = new Vector3(x, y, z).applyMatrix4(camera.matrixWorldInverse);
        const k = f / Math.max(0.02, -v.z);
        return [w / 2 + v.x * k, height / 2 - v.y * k, k];
      }
      function poly(color: string, ...points: Point[]) {
        c.fillStyle = color;
        c.beginPath();
        for (const p of points) {
          const [x, y] = point(...p);
          c.lineTo(x, y);
        }
        c.closePath();
        c.fill();
      }
      function front(
        color: string,
        x: number,
        y: number,
        z: number,
        a: number,
        b: number,
      ) {
        poly(color, [x, y, z], [x + a, y, z], [x + a, y + b, z], [x, y + b, z]);
      }
      const floor = s
        ? Math.max(1, Math.min(deep, camera.position.z - 0.12))
        : deep;
      if (s) {
        const roof = c.createLinearGradient(0, 0, 0, height * 0.55);
        roof.addColorStop(0, "#09090d");
        roof.addColorStop(1, "#2f2527");
        c.fillStyle = roof;
        c.fillRect(0, 0, w, height);
        for (let j = 2; j < floor; j += 3.4)
          for (const side of [-0.31, 0, 0.31]) {
            const [u, v, k] = point(side * r.width, h, j);
            if (k > f || v < 0 || v > height) continue;
            const glow = c.createRadialGradient(u, v, 0, u, v, k * 0.58);
            glow.addColorStop(0, "#fff5c9");
            glow.addColorStop(0.12, "#f9d79f88");
            glow.addColorStop(1, "#efa54a00");
            c.fillStyle = glow;
            c.fillRect(u - k * 0.6, v - k * 0.6, k * 1.2, k * 1.2);
          }
      }
      front("#19161a", -half, 0, -0.3, r.width, h);
      for (const sign of [-1, 1]) {
        const x = sign * half;
        for (let j = 0; j < 10; j++) {
          const z = (deep * j) / 10,
            b = Math.min(floor, z + deep / 10);
          if (z >= b || camera.position.x * sign > half) continue;
          const wall = (color: string, y1: number, y2: number, to: number) =>
            poly(color, [x, y1, z], [x, y1, to], [x, y2, to], [x, y2, z]);
          wall(j % 2 ? "#38282a" : "#472f2a", 0, h, b);
          wall("#251e23", 0, h * 0.36, b);
          wall("#edac68", h * 0.36, h * 0.86, z + 0.035);
          wall("#130f14", h * 0.56, h * 0.65, Math.min(z + 0.4, b));
        }
      }
      poly(
        "#30282a",
        [-half, 0, 0],
        [half, 0, 0],
        [half, 0, floor],
        [-half, 0, floor],
      );
      front(
        "#060507",
        -r.screen / 2 - 0.14,
        1.26,
        -0.04,
        r.screen + 0.28,
        r.height + 0.28,
      );
      const [cx, cy, k] = point(0, 1.4 + r.height / 2, 0);
      const g = c.createRadialGradient(cx, cy, 0, cx, cy, r.screen * 0.7 * k);
      g.addColorStop(0, "#fffbed");
      g.addColorStop(1, "#d5b896");
      front("#ffedcc", -r.screen / 2, 1.4, 0, r.screen, r.height);
      c.fillStyle = g;
      c.fill();
      for (let j = 0; j < r.n; j++) {
        const z = r.front + j * r.pitch - r.pitch / 2,
          y = j * r.rise;
        if (z > floor) break;
        const end = Math.min(floor, z + r.pitch);
        poly(
          j % 2 ? "#393033" : "#352d30",
          [-half, y, z],
          [half, y, z],
          [half, y, end],
          [-half, y, end],
        );
        for (let sign of [-1, 1]) {
          const x = sign * (half - 0.4);
          poly(
            "#ffc475",
            [x, y, z],
            [x + 0.08, y, z],
            [x + 0.08, y, z + 0.4],
            [x, y, z + 0.4],
          );
        }
      }
      const sorted = r.seats
        .map((a) => ({ a, p: point(a.x, a.y + 0.58, a.z) }))
        .sort((a, b) => a.p[2] - b.p[2]);
      for (const {
        a,
        p: [x, y, k],
      } of sorted) {
        if (
          (s && a.z >= s.z && progress > 0.95) ||
          a.z > floor + 0.1 ||
          k > f * 1.9 ||
          x < -k ||
          x > w + k ||
          y < -k ||
          y > height + k
        )
          continue;
        const width = 0.61 * k,
          high = (0.88 + 0.18 * Math.sin(o.tilt)) * k;
        const left = x - width / 2,
          top = y - high * 0.48;
        if (!selected) hits.push({ s: a, x: left, y: top, w: width, h: high });
        function cushion(
          px: number,
          py: number,
          bw: number,
          bh: number,
          fill: string,
        ) {
          c.beginPath();
          c.roundRect(
            left + px * width,
            top + py * high,
            width * bw,
            high * bh,
            0.095 * k,
          );
          c.fillStyle = fill;
          c.fill();
        }
        const color = hot === a ? "#ffe086" : r.color;
        cushion(0.02, 0.13, 0.99, 0.89, "#120e13");
        cushion(0.02, 0.03, 0.96, 0.84, color);
        cushion(0.02, 0.03, 0.96, 0.84, "#0004");
        cushion(0.065, 0.13, 0.87, 0.77, "#1a1518");
        cushion(0.055, 0, 0.89, 0.2, color);
        const fabric = c.createLinearGradient(
          left,
          top,
          left,
          top + high * 0.2,
        );
        fabric.addColorStop(0, "#ffdec459");
        fabric.addColorStop(0.3, "#ffffff11");
        fabric.addColorStop(1, "#16080e70");
        c.fillStyle = fabric;
        c.fill();
        cushion(0.11, 0.02, 0.78, 0.043, "#ffebc044");
        cushion(0.12, 0.18, 0.76, 0.54, "#2b2427");
        cushion(0.15, 0.21, 0.7, 0.025, "#ffffff1a");
        if (hot === a) {
          c.strokeStyle = "#ffdf94";
          c.lineWidth = 2;
          c.strokeRect(left, top, width, high);
        }
      }
    }
    function draw() {
      const w = el.clientWidth,
        h = el.clientHeight,
        dpr = Math.min(window.devicePixelRatio, 1.5);
      if (!w || !h) return;
      if (
        el.width !== Math.round(w * dpr) ||
        el.height !== Math.round(h * dpr)
      ) {
        el.width = Math.round(w * dpr);
        el.height = Math.round(h * dpr);
      }
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);
      hits = [];
      const split = selected && first,
        vertical = w < h * 1.35;
      const a = split && !vertical ? w / 2 : w,
        b = split && vertical ? h / 2 : h;
      const views = split ? [first, selected] : [selected];
      views.forEach((s, i) => {
        c.save();
        c.translate(vertical ? 0 : a * i, vertical ? b * i : 0);
        c.beginPath();
        c.rect(0, 0, a, b);
        c.clip();
        paint(a, b, s);
        c.restore();
      });
    }
    function animate() {
      progress =
        1 - Math.pow(1 - clamp((performance.now() - start) / 720, 0, 1), 3);
      draw();
      if (progress < 1) frame = requestAnimationFrame(animate);
    }
    animate();
    const observer = new ResizeObserver(draw);
    observer.observe(el);
    const pointers = new Map<number, number[]>();
    let travel = 0;
    function pick(e: PointerEvent) {
      const x = e.offsetX,
        y = e.offsetY;
      return hits
        .slice()
        .reverse()
        .find((a) => x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h)
        ?.s;
    }
    el.onpointerdown = (e) => {
      if (selected) return;
      el.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      travel = pointers.size > 1 ? 10 : 0;
    };
    function highlight(s?: Seat) {
      if (s !== hot) {
        hot = s;
        actions.current.hover(s);
        el.style.cursor = s ? "pointer" : "grab";
        draw();
      }
    }
    el.onpointermove = (e) => {
      if (selected) return;
      const p = pointers.get(e.pointerId);
      if (!p) return highlight(pick(e));
      const x = e.clientX,
        y = e.clientY,
        dx = x - p[0],
        dy = y - p[1];
      travel += Math.hypot(dx, dy);
      const q = [...pointers.values()].find((a) => a !== p);
      if (q || e.buttons === 2 || e.shiftKey) {
        if (q)
          o.scale = clamp(
            (o.scale * Math.hypot(x - q[0], y - q[1])) /
              Math.max(1, Math.hypot(p[0] - q[0], p[1] - q[1])),
            0.65,
            4,
          );
        o.x -= (dx * 0.035) / o.scale;
        o.y += (dy * 0.035) / o.scale;
      } else {
        o.angle = clamp(o.angle - dx * 0.005, -0.72, 0.72);
        o.tilt = clamp(o.tilt + dy * 0.005, 0.25, 1.45);
      }
      pointers.set(e.pointerId, [x, y]);
      draw();
    };
    el.onpointerleave = () => highlight();
    el.onpointerup = (e) => {
      if (pointers.delete(e.pointerId) && travel < 6) {
        const s = pick(e);
        if (s) actions.current.choose(s);
      }
    };
    el.onpointercancel = (e) => {
      pointers.delete(e.pointerId);
    };
    el.oncontextmenu = (e) => e.preventDefault();
    el.onwheel = (e) => {
      if (!selected) {
        e.preventDefault();
        o.scale = clamp(o.scale * Math.exp(-e.deltaY * 0.001), 0.65, 4);
        draw();
      }
    };
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [r, selected, first, reduced]);
  return <canvas ref={ref} style={{ width: "100%", height: "100%" }} />;
}
