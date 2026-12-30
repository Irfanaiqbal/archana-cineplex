import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  BoxGeometry,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  PerspectiveCamera,
  Raycaster,
  Vector3,
} from "three";
import { rooms, photos } from "./data/cinema";
import { aim, layout } from "./data/geometry";
import { films } from "./data/films";
import maps from "./data/maps.json";
const counts = [278, 196, 131, 125];
let total = 0;
for (const room of rooms) {
  const map = maps.screens[room.source - 1],
    ids = new Set(),
    positions = new Set();
  const mesh = new InstancedMesh(
    new BoxGeometry(0.51, 0.15, 0.48),
    new MeshBasicMaterial(),
    room.seats.length,
  );
  layout(mesh, room, 0, 0.4, -0.085);
  const cam = new PerspectiveCamera(),
    m = new Matrix4();
  let index = 0;
  for (const [j, row] of map.rows.entries())
    for (const entry of row.seats) {
      const s = room.seats[index];
      assert.equal(s.id, row.row + "-" + entry.number);
      assert.equal(s.j, j);
      assert.equal(s.col, entry.column);
      assert.equal(s.x, ((map.gridColumns + 1) / 2 - entry.column) * 0.68);
      assert.equal(s.z, room.front + (map.rows.length - 1 - j) * room.pitch);
      assert.equal(s.y, (map.rows.length - 1 - j) * room.rise);
      assert(!ids.has(s.id));
      ids.add(s.id);
      const key = [s.x, s.z].join();
      assert(!positions.has(key));
      positions.add(key);
      mesh.getMatrixAt(index, m);
      const base = new Vector3().setFromMatrixPosition(m);
      const ray = new Raycaster(
        base.clone().add(new Vector3(0, 3, 0)),
        new Vector3(0, -1, 0),
      );
      assert.equal(ray.intersectObject(mesh)[0]?.instanceId, index);
      for (const aspect of [0.85, 1.9, 2.45]) {
        aim(cam, room, s, aspect);
        assert(
          cam.position.distanceTo(
            base.clone().add(new Vector3(0, 0.79, 0.085)),
          ) < 0.00001,
        );
        const screen = new Vector3(0, 1.4 + room.height / 2, 0).project(cam);
        assert(Math.abs(screen.x) + Math.abs(screen.y) < 1e-6 && screen.z < 1);
      }
      index++;
      total++;
    }
  assert.equal(index, counts[room.source - 1]);
  console.log(
    "Screen",
    room.number,
    index,
    "IDs, chair hits and eye positions OK",
  );
}
assert.equal(total, 730);
const shows = films.flatMap((f) => f.shows);
for (const s of shows) {
  assert(rooms[s.screen - 1]);
  assert(Number.isFinite(Date.parse(s.date + "T" + s.time + ":00+05:30")));
}
for (const path of [...photos, ...films.map((f) => f.poster)])
  assert(existsSync("public" + path));
console.log(shows.length, "show assignments and all artwork OK");
