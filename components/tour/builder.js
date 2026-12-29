import * as THREE from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";

// The tour is drawn like a paper model: every block has three flat tones
// (top, left face, right face) and an ink outline. Nothing is lit, so the
// colours on screen are exactly the ones listed here.

export const BG = "#0d1022";
export const TEXT_3 = "#9aa0c8";
export const ROAD = "#2a3166";
export const RULE = "#444c96";

export const ACCENT = {
  blue: "#5b7cff",
  green: "#3ddc97",
  orange: "#ff8a3d",
  pink: "#ff5d8f",
  yellow: "#ffd23f",
};

// [top, left face, right face, outline]
const MATERIALS = {
  plate: ["#1e2450", "#151a3e", "#101432", RULE],
  paper: ["#f6f2e6", "#d3cdbd", "#b3ad9c", BG],
  stone: ["#9aa0d0", "#747ab0", "#5b6096", BG],
  ink: ["#343b78", "#252b5c", "#1b2048", "#5a63b4"],
  blue: ["#93a8ff", "#5b7cff", "#3f5ce0", BG],
  green: ["#86f2c2", "#3ddc97", "#22b678", BG],
  orange: ["#ffb685", "#ff8a3d", "#e06a1f", BG],
  pink: ["#ff9cba", "#ff5d8f", "#e03c70", BG],
  yellow: ["#ffe98c", "#ffd23f", "#e0b01f", BG],
};

const scratch = new THREE.Color();
const rgb = (hex) => {
  scratch.set(hex);
  return [scratch.r, scratch.g, scratch.b];
};

/** The three materials every part of the world shares. */
export function createMaterials() {
  return {
    solid: new THREE.MeshBasicMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      // Faces sit slightly behind their own outlines.
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    }),
    glass: new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    line: new THREE.LineBasicMaterial({ vertexColors: true }),
    // Set by the scene once the canvas size is known.
    fatLine: null,
  };
}

/**
 * Collects blocks, flat shapes and lines, then turns them into one group
 * with a handful of draw calls. Positions are given as (x, y, z) where x and
 * y lie on the ground and z is the height, which is how the design was drawn.
 */
export class Builder {
  constructor() {
    this.solid = { position: [], color: [] };
    this.glass = { position: [], color: [] };
    this.lines = { position: [], color: [] };
    this.ox = 0;
    this.oy = 0;
  }

  /** Later shapes are placed relative to this ground point. */
  at(ox, oy) {
    this.ox = ox;
    this.oy = oy;
    return this;
  }

  point(x, y, z) {
    return [x + this.ox, z, y + this.oy];
  }

  quad(a, b, c, d, hex) {
    const colour = rgb(hex);
    for (const v of [a, b, c, a, c, d]) {
      this.solid.position.push(...v);
      this.solid.color.push(...colour);
    }
  }

  glassQuad(a, b, c, d, hex, alpha) {
    const colour = rgb(hex);
    for (const v of [a, b, c, a, c, d]) {
      this.glass.position.push(...v);
      this.glass.color.push(...colour, alpha);
    }
  }

  line(a, b, hex) {
    const colour = rgb(hex);
    this.lines.position.push(...a, ...b);
    this.lines.color.push(...colour, ...colour);
  }

  outline(points, hex) {
    for (let i = 0; i < points.length; i++) this.line(points[i], points[(i + 1) % points.length], hex);
  }

  /**
   * A block. `options` can add detail to its left face:
   *   spines / rows   a grid of lines, as on a bookshelf
   *   lit             [column, row] cells of that grid to fill with `litColour`
   *   panels          [from, to, bottom, top, colour] rectangles, in 0..1
   */
  box(x, y, z, w, d, h, material = "paper", options = {}) {
    const [top, left, right, edge] = MATERIALS[material];
    const p = (px, py, pz) => this.point(px, py, pz);

    if (options.shadow ?? z <= 0.35) {
      const s = 0.5;
      this.glassQuad(p(x + s, y + s, z + 0.008), p(x + w + s, y + s, z + 0.008), p(x + w + s, y + d + s, z + 0.008), p(x + s, y + d + s, z + 0.008), "#04061a", 0.45);
    }

    const t = [p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)];
    const l = [p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)];
    const r = [p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)];
    this.quad(...t, top);
    this.quad(...l, left);
    this.quad(...r, right);
    this.outline(t, edge);
    this.line(l[1], l[2], edge);
    this.line(l[2], l[3], edge);
    this.line(l[3], l[0], edge);
    this.line(r[2], r[3], edge);
    this.line(r[3], r[0], edge);

    // Detail sits a hair in front of the left face.
    const face = (a, v) => p(x + a * w, y + d + 0.012, z + v * h);
    const columns = options.spines || 1;
    const rows = options.rows || 1;
    for (const [i, j] of options.lit || []) {
      this.quad(face(i / columns, j / rows), face((i + 1) / columns, j / rows), face((i + 1) / columns, (j + 1) / rows), face(i / columns, (j + 1) / rows), options.litColour);
    }
    for (let j = 1; j < rows; j++) this.line(face(0, j / rows), face(1, j / rows), edge);
    for (let i = 1; i < columns; i++) this.line(face(i / columns, 0), face(i / columns, 1), edge);
    for (const [a0, a1, v0, v1, colour] of options.panels || []) {
      const corners = [face(a0, v0), face(a1, v0), face(a1, v1), face(a0, v1)];
      this.quad(...corners, colour);
      this.outline(corners, edge);
    }
    return this;
  }

  /** A flat rectangle lying on the ground or on a plate. */
  flat(x, y, z, w, d, hex, edge = RULE) {
    const lift = z + 0.012;
    const corners = [this.point(x, y, lift), this.point(x + w, y, lift), this.point(x + w, y + d, lift), this.point(x, y + d, lift)];
    this.quad(...corners, hex);
    if (edge) this.outline(corners, edge);
    return this;
  }

  /** A soft pool of light: three stacked see-through squares. */
  glow(x, y, z, radius, hex, strength = 1) {
    [
      [1, 0.1],
      [0.62, 0.16],
      [0.32, 0.22],
    ].forEach(([k, alpha], i) => {
      const r = radius * k;
      const lift = z + 0.014 + i * 0.002;
      this.glassQuad(this.point(x - r, y - r, lift), this.point(x + r, y - r, lift), this.point(x + r, y + r, lift), this.point(x - r, y + r, lift), hex, alpha * strength);
    });
    return this;
  }

  /** A dotted line through the given points. */
  dashes(points, hex, dash = 0.28, gap = 0.5) {
    let carry = 0;
    for (let i = 1; i < points.length; i++) {
      const a = new THREE.Vector3(...this.point(...points[i - 1]));
      const b = new THREE.Vector3(...this.point(...points[i]));
      const length = a.distanceTo(b);
      const step = dash + gap;
      for (let s = carry; s < length; s += step) {
        const from = a.clone().lerp(b, s / length);
        const to = a.clone().lerp(b, Math.min(length, s + dash) / length);
        this.line(from.toArray(), to.toArray(), hex);
      }
      carry = (step - ((length - carry) % step)) % step;
    }
    return this;
  }

  build(materials) {
    const group = new THREE.Group();
    if (this.solid.position.length) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(this.solid.position, 3));
      geometry.setAttribute("color", new THREE.Float32BufferAttribute(this.solid.color, 3));
      group.add(new THREE.Mesh(geometry, materials.solid));
    }
    if (this.glass.position.length) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(this.glass.position, 3));
      geometry.setAttribute("color", new THREE.Float32BufferAttribute(this.glass.color, 4));
      const mesh = new THREE.Mesh(geometry, materials.glass);
      mesh.renderOrder = 1;
      group.add(mesh);
    }
    if (this.lines.position.length) {
      const geometry = new LineSegmentsGeometry();
      geometry.setPositions(this.lines.position);
      geometry.setColors(this.lines.color);
      group.add(new LineSegments2(geometry, materials.fatLine));
    }
    return group;
  }
}
