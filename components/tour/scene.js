import * as THREE from "three";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { DECK, ORIGINS, PAD, PITCH, PLATE, ROAD, STOP_CORNERS } from "@/lib/tour/layout.mjs";
import { approach, buildPath } from "@/lib/tour/path.mjs";
import { createMaterials } from "./builder";
import { BELT, BIDDERS, CARD_SLOTS, CHUNKS, PADDLES, buildMovingParts, buildStaticWorld, worldLabels } from "./world";

const WIDE = 1000; // from this width the text sits beside the scene, not under it
const VIEW = new THREE.Vector3(1, 0.8165, 1).normalize(); // looking down at 30°
const ease = (t) => t * t * (3 - 2 * t);
const clamp01 = (t) => Math.min(1, Math.max(0, t));

/**
 * Draws the tour into `canvas` and keeps it moving.
 * Throws if the browser cannot give us WebGL; the caller falls back to the
 * plain version of the site.
 */
export function createScene({ canvas, labelLayer, reducedMotion = false, onSettle = () => {} }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);

  const materials = createMaterials();
  materials.fatLine = new LineMaterial({ vertexColors: true, linewidth: 1.4 });

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1200);

  // ----- the world -----
  scene.add(buildStaticWorld(materials));
  scene.add(floorGrid());
  const parts = buildMovingParts(materials);
  scene.add(parts.request, parts.card, parts.beacon, ...parts.books, ...parts.paddles, ...parts.chunks);

  const path = buildPath(ROAD);
  const stopDistance = STOP_CORNERS.map((corner) => path.distanceTo(corner));

  // The books fly from the middle shelf to the desk on the legal island.
  const [lx, lz] = ORIGINS[1];
  const flight = new THREE.CatmullRomCurve3(
    [[7.6, 3.2, 5.8], [8.6, 3.9, 6.2], [9.8, 3.4, 6.8], [10.9, 1.8, 7.5]].map(([x, y, z]) => new THREE.Vector3(lx + x, y, lz + z)),
  );

  // ----- camera -----
  // The camera never turns, so "right" and "up" on screen are fixed directions.
  camera.position.copy(VIEW).multiplyScalar(400);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  const screenRight = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
  const screenUp = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);

  // How much room the whole map takes on screen, for the opening view.
  const map = (() => {
    const box = { r: [Infinity, -Infinity], u: [Infinity, -Infinity] };
    for (const [ox, oz] of ORIGINS) {
      for (const [x, y, z] of [[0, 0, 0], [PLATE, 0, 0], [0, 0, PLATE], [PLATE, 0, PLATE], [0, 5, 0], [PLATE, 5, 0]]) {
        const p = new THREE.Vector3(ox + x, y, oz + z);
        const r = p.dot(screenRight);
        const u = p.dot(screenUp);
        box.r = [Math.min(box.r[0], r), Math.max(box.r[1], r)];
        box.u = [Math.min(box.u[0], u), Math.max(box.u[1], u)];
      }
    }
    return {
      width: box.r[1] - box.r[0],
      height: box.u[1] - box.u[0],
      centre: screenRight.clone().multiplyScalar((box.r[0] + box.r[1]) / 2).addScaledVector(screenUp, (box.u[0] + box.u[1]) / 2),
    };
  })();

  let width = 1;
  let height = 1;
  let stop = 0;
  let settled = -1;
  let travelled = stopDistance[0];
  let bidAt = -10;
  const view = { look: new THREE.Vector3(), zoom: 20 };
  const goal = { look: new THREE.Vector3(), zoom: 20 };

  /** Where the camera should look, and how close, for a stop. */
  function aim(index) {
    const wide = width >= WIDE;
    let subject;
    let zoom;
    if (index === 0) {
      subject = map.centre;
      zoom = wide ? Math.min((width * 0.53) / map.width, (height * 0.7) / map.height) : Math.min((width * 0.94) / map.width, (height * 0.3) / map.height);
    } else {
      const [ox, oz] = ORIGINS[index];
      subject = new THREE.Vector3(ox + PLATE / 2, 1.2, oz + PLATE / 2);
      zoom = wide ? Math.min(width * 0.029, height * 0.048) : Math.min(width / 21.5, (height * 0.33) / 15.5);
    }
    // Leave room for the text: beside the scene when wide, under it when narrow.
    const dx = wide ? width * (index === 0 ? 0.2 : 0.13) : 0;
    const dy = wide ? -height * 0.02 : height * 0.26;
    goal.zoom = zoom;
    goal.look.copy(subject).addScaledVector(screenRight, -dx / zoom).addScaledVector(screenUp, -dy / zoom);
  }

  function placeCamera() {
    camera.position.copy(view.look).addScaledVector(VIEW, 400);
    camera.zoom = view.zoom;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  function resize() {
    const box = canvas.getBoundingClientRect();
    width = Math.max(1, Math.round(box.width));
    height = Math.max(1, Math.round(box.height));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    materials.fatLine.resolution.set(width, height);
    camera.left = -width / 2;
    camera.right = width / 2;
    camera.top = height / 2;
    camera.bottom = -height / 2;
    const before = goal.zoom;
    aim(stop);
    // A resize is not a journey: keep the camera where the new layout wants it.
    if (settled === stop || before !== goal.zoom) {
      view.look.copy(goal.look);
      view.zoom = goal.zoom;
    }
    placeCamera();
  }

  // ----- labels -----
  const labels = worldLabels().map((label) => {
    const el = document.createElement("span");
    el.className = `t-label t-label--${label.kind}`;
    el.dataset.accent = label.accent;
    el.textContent = label.text;
    labelLayer.appendChild(el);
    return { ...label, el, point: new THREE.Vector3(...label.at) };
  });
  const scoreLabel = labels.find((l) => l.key === "score");
  const projected = new THREE.Vector3();

  function placeLabels() {
    for (const label of labels) {
      const shown = label.stops.includes(stop) && (label.kind === "island" || settled === stop) && label.hidden !== true;
      label.el.dataset.shown = shown ? "true" : "false";
      projected.copy(label.point).project(camera);
      const x = (projected.x * 0.5 + 0.5) * width;
      const y = (-projected.y * 0.5 + 0.5) * height;
      label.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    }
  }

  // ----- the moving parts -----
  function animate(time) {
    // With reduced motion every loop is frozen on one telling frame.
    const t = reducedMotion ? 1.6 : time;

    const [px, py, pz] = path.at(travelled);
    const moving = travelled !== stopDistance[stop];
    const hop = reducedMotion ? 0 : moving ? Math.abs(Math.sin(time * 9)) * 0.18 : Math.sin(time * 2.2) * 0.05 + 0.05;
    parts.request.position.set(px, py + 0.22 + hop, pz);

    parts.books.forEach((book, i) => {
      const u = (t / 4.5 + i * 0.5) % 1;
      book.visible = u < 0.8;
      book.position.copy(flight.getPoint(clamp01(u / 0.8)));
    });

    // The candidate card: lift, slide to the next stage, drop, and back.
    const [rx, rz] = ORIGINS[2];
    const c = t % 9;
    const lift = ease(clamp01(c / 0.8)) - ease(clamp01((c - 3.6) / 0.7)) + ease(clamp01((c - 6.2) / 0.6)) - ease(clamp01((c - 8.2) / 0.6));
    const slide = ease(clamp01((c - 2.4) / 1.1)) - ease(clamp01((c - 7) / 1.1));
    const cardX = CARD_SLOTS[0][0] + (CARD_SLOTS[1][0] - CARD_SLOTS[0][0]) * slide;
    parts.card.position.set(rx + cardX, DECK + 0.02 + lift * 1.4, rz + CARD_SLOTS[0][1]);
    scoreLabel.point.set(rx + cardX, DECK + lift * 1.4 + 0.3, rz + CARD_SLOTS[0][1]);
    scoreLabel.hidden = lift < 0.5;

    const [ax, az] = ORIGINS[3];
    PADDLES.forEach((paddle, i) => {
      const sinceBid = time - bidAt;
      const jump = paddle.visitor && sinceBid < 1.2 ? Math.sin((sinceBid / 1.2) * Math.PI) * 1.3 : 0;
      const wave = reducedMotion ? 0 : Math.sin(time * 1.8 + i * 2.1) * 0.16;
      parts.paddles[i].position.set(ax + BIDDERS.x + paddle.column * BIDDERS.step, DECK + 1.1 + paddle.lift + wave + jump, az + BIDDERS.y + paddle.row * BIDDERS.step + 0.25);
    });

    const [sx, sz] = ORIGINS[4];
    const run = BELT.to - BELT.from;
    CHUNKS.forEach((_, i) => {
      const along = (i * (run / CHUNKS.length) + t * 0.7) % run;
      parts.chunks[i].position.set(sx + BELT.from + along, BELT.z, sz + BELT.y);
    });

    const [dx, dz] = ORIGINS[5];
    const pulse = reducedMotion ? 0 : Math.sin(time * 2) * 0.1;
    parts.beacon.position.set(dx + 5.4, DECK + PAD + 4.6 + pulse, dz + 4.9);
  }

  // ----- the loop -----
  let frame = 0;
  let frames = 0;
  let last = 0;

  function render(now) {
    frame = requestAnimationFrame(render);
    const time = now / 1000;
    const dt = Math.min(0.1, last ? time - last : 0);
    last = time;

    if (reducedMotion) {
      travelled = stopDistance[stop];
      view.look.copy(goal.look);
      view.zoom = goal.zoom;
    } else {
      // Travel time grows with distance, but a long drive never drags.
      const gap = Math.abs(stopDistance[stop] - travelled);
      travelled = approach(travelled, stopDistance[stop], dt, gap > 30 ? 4 : 2.6, 0.03);
      const k = 1 - Math.exp(-dt * 3.2);
      view.look.lerp(goal.look, k);
      view.zoom += (goal.zoom - view.zoom) * k;
    }

    const arrived = travelled === stopDistance[stop] && Math.abs(view.zoom - goal.zoom) < goal.zoom * 0.01 && view.look.distanceTo(goal.look) < 0.08;
    if (arrived && settled !== stop) {
      settled = stop;
      onSettle(stop);
    } else if (!arrived) {
      settled = -1;
    }

    placeCamera();
    animate(time);
    placeLabels();
    renderer.render(scene, camera);
    frames += 1;
    if (frames === 1 || frames % 30 === 0) canvas.dataset.frames = String(frames);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  view.look.copy(goal.look);
  view.zoom = goal.zoom;
  frame = requestAnimationFrame(render);

  return {
    /** Drive to a stop. `immediate` skips the journey (first paint, deep links). */
    setStop(index, immediate = false) {
      stop = index;
      aim(stop);
      if (immediate || reducedMotion) {
        travelled = stopDistance[stop];
        view.look.copy(goal.look);
        view.zoom = goal.zoom;
      }
    },
    /** The visitor placed a bid: their paddle goes up. */
    bid() {
      bidAt = last;
    },
    setReducedMotion(value) {
      reducedMotion = value;
    },
    /** Numbers for tests and debugging. */
    stats() {
      return { frames, triangles: renderer.info.render.triangles, calls: renderer.info.render.calls, zoom: view.zoom, travelled };
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      labels.forEach((label) => label.el.remove());
      scene.traverse((object) => object.geometry?.dispose());
      Object.values(materials).forEach((material) => material?.dispose());
      renderer.dispose();
    },
  };
}

/** Faint lines on the ground, so the dark around the islands still has depth. */
function floorGrid() {
  const positions = [];
  const from = -60;
  const to = 2 * PITCH + PLATE + 60;
  for (let t = from; t <= to; t += 2) {
    positions.push(t, -0.02, from, t, -0.02, to, from, -0.02, t, to, -0.02, t);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  return new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.055, depthWrite: false }));
}
