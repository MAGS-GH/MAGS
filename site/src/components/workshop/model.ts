import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { createBoard } from "./board";
import { workshopSurfaces } from "./surfaces";

type Point = [number, number, number];
type Paint = (ctx: CanvasRenderingContext2D) => void;

function decal(width: number, height: number, paint: Paint) {
  const panel = document.createElement("canvas");
  panel.width = width;
  panel.height = height;
  const ctx = panel.getContext("2d")!;
  paint(ctx);
  const texture = new THREE.CanvasTexture(panel);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// Consolidate the fixed trim of each moving part into one draw call per finish.
function batch(part: THREE.Group) {
  const groups = new Map<THREE.Material, THREE.BufferGeometry[]>();
  for (const piece of [...part.children]) {
    if (!(piece instanceof THREE.Mesh) || piece.material.transparent) continue;
    const geometry = piece.geometry.index ? piece.geometry.toNonIndexed() : piece.geometry;
    if (piece.geometry !== geometry) piece.geometry.dispose();
    piece.updateMatrix();
    geometry.applyMatrix4(piece.matrix);
    if (!groups.has(piece.material)) groups.set(piece.material, []);
    groups.get(piece.material)!.push(geometry);
    part.remove(piece);
  }
  for (const [material, geometries] of groups) {
    const mesh = new THREE.Mesh(mergeGeometries(geometries), material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    part.add(mesh);
    geometries.forEach((g) => g.dispose());
  }
}

export function createWorkshopModel() {
  const root = new THREE.Group();
  const surfaces = workshopSurfaces();
  const textures: THREE.Texture[] = [];
  const board = createBoard();
  const finish = (color: string, roughness = 0.42, metalness = 0) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const enamel = finish("#f6f1e4");
  const shell = finish("#e3ded0", 0.48);
  const edge = finish("#c4bdaa", 0.55);
  const dark = finish("#262729", 0.36, 0.12);
  const rubber = finish("#15161a", 0.65);
  const graphite = finish("#414244", 0.31, 0.24);
  const steel = finish("#bababb", 0.24, 0.88);
  const blaze = finish("#ff5405", 0.31);
  const cord = finish("#ff5808", 0.37);
  const copper = finish("#c63807", 0.31, 0.24);
  const lamp = finish("#ff7117");
  lamp.emissive.set("#ff5e09");
  const unlit = finish("#9b4924");
  const print = (texture: THREE.Texture) => {
    textures.push(texture);
    return new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false });
  };

  function group(parent: THREE.Group, x = 0, y = 0, z = 0) {
    const part = new THREE.Group();
    part.position.set(x, y, z);
    parent.add(part);
    return part;
  }
  function mesh(parent: THREE.Group, geometry: THREE.BufferGeometry, material: THREE.Material, at: Point) {
    const piece = new THREE.Mesh(geometry, material);
    piece.position.set(...at);
    parent.add(piece);
    return piece;
  }
  function box(part: THREE.Group, material: THREE.Material, size: Point, at: Point, radius = 0.04) {
    const geometry = radius ? new RoundedBoxGeometry(...size, radius > 0.1 ? 4 : 2, radius) : new THREE.BoxGeometry(...size);
    return mesh(part, geometry, material, at);
  }
  function wheel(part: THREE.Group, material: THREE.Material, radius: number, depth: number, at: Point, axis: "x" | "y" | "z" = "z") {
    const piece = mesh(part, new THREE.CylinderGeometry(radius, radius, depth, radius > 0.25 ? 64 : 24), material, at);
    if (axis === "z") piece.rotation.x = Math.PI / 2;
    if (axis === "x") piece.rotation.z = Math.PI / 2;
    return piece;
  }
  function plane(part: THREE.Group, material: THREE.Material, width: number, height: number, at: Point) {
    return mesh(part, new THREE.PlaneGeometry(width, height), material, at);
  }
  function cable(part: THREE.Group, points: Point[], material: THREE.Material, radius: number) {
    const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    // Both paths start at the jack. Only the free loop moves, keeping the cable gauge constant.
    const tucked = new THREE.CatmullRomCurve3(curve.points.map(({ x, y, z }, i) => {
      const offset = Math.max(0, Math.abs(x) - 2.75);
      return new THREE.Vector3(x - Math.sign(x) * offset * 0.53, y, z - (x < 0 && i > 1 ? 0.44 : 0));
    }));
    const segments = points.length * 10;
    const tube = new THREE.TubeGeometry(curve, segments, radius, 16);
    const contracted = new THREE.TubeGeometry(tucked, segments, radius, 16);
    tube.morphAttributes.position = [contracted.attributes.position];
    tube.morphAttributes.normal = [contracted.attributes.normal];
    const wire = mesh(part, tube, material, [0, 0, 0]);
    wire.castShadow = true;
    wire.receiveShadow = true;
    return wire;
  }

  const body = group(root);
  const face = group(root);
  const knob = group(face, 1.48, 0.23, 1.64);
  const keys = group(face, -0.7, -1.06, 1.59);
  root.add(board.root);

  // The keyboard, display and controller ride on the removable front panel.
  box(body, shell, [4.68, 3.04, 2.31], [0, 0, -0.345], 0.265);
  box(body, edge, [4.62, 2.98, 0.2], [0, 0, 0.76], 0.095);
  box(body, rubber, [4.57, 2.93, 0.125], [0, 0, 0.84], 0.06);
  box(body, graphite, [4.29, 2.67, 0.16], [0, 0, 0.84], 0.078);
  box(face, enamel, [4.71, 3.09, 0.79], [0, 0, 1.22], 0.24);
  box(face, edge, [4.61, 2.99, 0.18], [0, 0, 0.935], 0.09);
  box(face, rubber, [4.19, 2.62, 0.09], [0, 0, 0.839]);
  for (const x of [-1.76, 1.76]) {
    for (const z of [-1.02, 1.13]) {
      wheel(z > 0 ? face : body, rubber, 0.29, 0.23, [x, -1.58, z], "y");
    }
  }

  box(face, edge, [2.91, 1.99, 0.17], [-0.66, 0.245, 1.617], 0.085);
  box(face, dark, [2.85, 1.94, 0.3], [-0.66, 0.245, 1.605], 0.149);
  box(face, graphite, [2.6, 1.715, 0.12], [-0.66, 0.245, 1.706], 0.06);
  box(face, rubber, [2.565, 1.68, 0.12], [-0.66, 0.245, 1.715], 0.058);
  const screen = new THREE.MeshBasicMaterial({
    map: surfaces.displays[0], transparent: true, toneMapped: false, depthWrite: false,
  });
  const monitor = plane(face, screen, 2.485, 1.603, [-0.66, 0.245, 1.78]);
  const beam = new THREE.MeshBasicMaterial({
    color: "#ff914c", transparent: true, blending: THREE.AdditiveBlending, opacity: 0.15, depthWrite: false,
  });
  const scan = plane(face, beam, 2.35, 0.055, [-0.66, 0.25, 1.79]);

  box(face, dark, [2.70, 0.36, 0.09], [-0.70, -1.065, 1.615], 0.042);
  for (let k = 0; k < 6; k++) {
    const x = -1.10 + k * 0.44;
    box(keys, k === 0 ? blaze : k === 5 ? graphite : shell, [0.405, 0.283, 0.246], [x, 0, 0.12], 0.046);
    box(keys, k === 0 || k === 5 ? enamel : graphite, [0.11, 0.024, 0.01], [x, 0.015, 0.244], 0);
  }
  wheel(face, edge, 0.514, 0.045, [1.48, 0.23, 1.627]);
  wheel(face, rubber, 0.482, 0.09, [1.48, 0.23, 1.66]);
  const spindle = wheel(group(face), steel, 0.093, 0.54, [1.48, 0.23, 1.91]);
  wheel(knob, copper, 0.407, 0.28, [0, 0, 0.167]);
  wheel(knob, blaze, 0.395, 0.313, [0, 0, 0.164]);
  wheel(knob, blaze, 0.353, 0.02, [0, 0, 0.322]);
  for (let i = 0; i < 52; i++) {
    const a = i * Math.PI / 26;
    box(knob, blaze, [0.037, 0.044, 0.25], [0.401 * Math.sin(a), 0.401 * Math.cos(a), 0.179], 0.009).rotation.z = -a;
  }
  box(knob, rubber, [0.036, 0.177, 0.014], [0, 0.24, 0.336], 0.006);
  for (let i = -10; i <= 10; i++) {
    const a = i * 0.235;
    box(face, graphite, [0.016, i % 5 === 0 ? 0.103 : 0.052, 0.009],
      [1.48 + 0.6 * Math.sin(a), 0.23 + 0.6 * Math.cos(a), 1.618], 0).rotation.z = -a;
  }
  const label = print(decal(448, 96, (ctx) => {
    ctx.fillStyle = "#282927";
    ctx.font = "bold 62px Arial, sans-serif";
    ctx.fillText("MAGS", 8, 70);
    ctx.font = "52px monospace";
    ctx.fillText(" / 01", 221, 68);
  }));
  plane(face, label, 1.13, 0.242, [1.49, 1.11, 1.622]);
  for (let i = 0; i < 8; i++) {
    box(face, dark, [0.062, 0.54, 0.036], [1.18 + i * 0.12, -0.935, 1.61], 0.018);
  }
  const lights = group(face);
  for (let i = 0; i < 3; i++) {
    wheel(face, dark, 0.068, 0.02, [0.94, -0.73 - i * 0.21, 1.624]);
    wheel(lights, lamp, 0.046, 0.028, [0.94, -0.73 - i * 0.21, 1.64]);
  }

  // Thermal printer, ventilation slots and countersunk side screws.
  box(body, edge, [2.25, 0.165, 0.58], [-0.48, 1.496, -0.20], 0.082);
  box(body, dark, [2.14, 0.125, 0.44], [-0.48, 1.534, -0.20], 0.06);
  box(body, rubber, [1.93, 0.08, 0.137], [-0.48, 1.573, -0.20], 0.036);
  for (let k = 0; k < 7; k++) {
    box(body, dark, [0.057, 0.029, 1.22], [1.03 + k * 0.137, 1.514, -0.36], 0.014);
  }
  for (const side of [-1, 1]) {
    for (let k = 0; k < 10; k++) {
      box(body, graphite, [0.033, 1.01, 0.068], [side * 2.334, 0.492, -1.00 + k * 0.143], 0.016);
    }
    for (const z of [-1.15, 0.45]) {
      for (const y of [-1.09, 1.09]) {
        wheel(body, edge, 0.085, 0.038, [side * 2.33, y, z], "x");
        wheel(body, steel, 0.065, 0.046, [side * 2.334, y, z], "x");
        box(body, dark, [0.018, 0.084, 0.016], [side * 2.35, y, z], 0).rotation.x = y;
      }
    }
    for (const [x, r, depth, material] of [
      [2.36, 0.30, 0.09, rubber], [2.45, 0.25, 0.12, steel], [2.56, 0.203, 0.13, dark],
      [2.625, 0.188, 0.027, steel], [2.72, 0.162, 0.19, rubber],
    ] as const) {
      wheel(body, material, r, depth, [side * x, -0.71, -0.2], "x");
    }
    for (let k = 0; k < 4; k++) {
      wheel(body, dark, 0.173, 0.026, [side * (2.66 + k * 0.045), -0.71, -0.2], "x");
    }
  }

  const rightCord = group(body);
  const leftCord = group(body);
  const output = cable(rightCord, [
    [2.75, -0.71, -0.2], [3.27, -0.8, -0.18], [3.68, -1.21, -0.22], [3.8, -1.46, -0.73],
    [3.61, -1.38, -1.36], [3.31, -0.19, -1.94], [3.04, 0.86, -2.04], [2.44, 1.58, -2.18],
    [1.63, 1.72, -2.30], [0.96, 1.19, -2.29], [0.69, 0.52, -1.47],
  ], cord, 0.115);
  const input = cable(leftCord, [
    [-2.75, -0.71, -0.2], [-3.25, -0.77, -0.12], [-3.72, -1.20, 0.43],
    [-3.62, -1.57, 1.32], [-3.03, -1.576, 1.98], [-2.23, -1.576, 2.13],
    [-1.34, -1.576, 1.75], [-1.26, -1.576, 0.85], [-1.39, -1.576, -0.7],
    [-1.82, -1.21, -1.9], [-1.25, -0.65, -2.02], [-0.98, -0.53, -1.35],
  ], cord, 0.115);

  const paper = new THREE.MeshStandardMaterial({
    map: surfaces.receipts[0], roughness: 0.82, side: THREE.DoubleSide,
  });
  const strip = new THREE.PlaneGeometry(1.73, 2.18, 60, 32);
  const receipt = mesh(group(body), strip, paper, [-0.48, 1.59, -0.20]);
  receipt.castShadow = true;
  receipt.receiveShadow = true;
  function feed(amount: number, wave: number) {
    const pos = strip.attributes.position;
    for (let row = 0; row <= 32; row++) {
      const t = 1 - row / 32;
      const arc = t * amount;
      const y = arc * 2.10 - 0.21 * arc ** 4;
      const z = -0.53 * arc + 0.77 * arc ** 3 + wave * arc ** 2;
      for (let col = 0; col <= 60; col++) {
        const i = row * 61 + col;
        const teeth = !row && col % 2 ? amount * 0.029 : 0;
        pos.setY(i, y - teeth);
        pos.setZ(i, z + arc * (0.008 * pos.getX(i) ** 2) - teeth);
        strip.attributes.uv.setY(i, 1 - amount * (1 - t));
      }
    }
    pos.needsUpdate = strip.attributes.uv.needsUpdate = true;
    strip.computeVertexNormals();
    strip.computeBoundingSphere();
  }

  // Shadows under the feet and the cable keep the machine grounded from every angle.
  const shade = print(decal(128, 128, (ctx) => {
    const fade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    fade.addColorStop(0, "rgba(57,36,19,.58)");
    fade.addColorStop(0.56, "rgba(51,30,17,.29)");
    fade.addColorStop(1, "rgba(59,42,26,0)");
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 128, 128);
  }));
  for (const [part, x, z, w, h] of [
    [body, 0, -0.24, 7.3, 4.6], [face, 0, 1, 6, 2.75], [leftCord, -2.63, 1.85, 3.2, 1.04], [rightCord, 3.42, -0.62, 1.78, 2.6],
  ] as const) {
    plane(part, shade, w, h, [x, -1.69, z]).rotation.x = -Math.PI / 2;
  }
  batch(body);
  batch(face);
  batch(knob);
  batch(keys);

  let previousFeed = -1;
  let previousWave = -1;
  function update(time: number, step: number, occupied: boolean, split: number, paperHeight: number, turn: number, press: number) {
    // Let the cover clear the board before raising it. The dial comes off its axle last.
    const lift = THREE.MathUtils.smoothstep(split, 0.22, 0.96);
    const release = THREE.MathUtils.smoothstep(split, 0.58, 1);
    const keyTravel = THREE.MathUtils.smoothstep(split, 0.1, 0.53);
    const slack = 1 - Math.max(split, paperHeight);
    input.morphTargetInfluences![0] = output.morphTargetInfluences![0] = slack;
    body.position.z = -1.42 * split;
    face.position.z = 1.74 * split;
    face.position.y = 0.02 * split;
    knob.position.z = 1.64 + 0.48 * release;
    spindle.position.z = knob.position.z - 0.24;
    board.root.visible = split > 0.08;
    board.root.position.set(0, lift * 1.30, 0.53 + 0.53 * split);
    board.root.rotation.x = -0.14 * Math.sin(Math.PI * lift);
    if (board.root.visible) board.update(time);
    screen.map = surfaces.displays[step === 3 && occupied ? 4 : step === 4 ? 5 : step];
    monitor.scale.y = 1 - press * 0.09;
    screen.color.setScalar(1 - press * 0.48);
    const sweep = (time * 0.52) % 1;
    scan.position.y = 1.01 - sweep * 1.52;
    beam.opacity = Math.sin(sweep * Math.PI) * 0.095;
    paper.map = surfaces.receipts[step === 4 ? (occupied ? 2 : 1) : 0];
    const wave = Math.sin(time * 2.1) * 0.054 + Math.sin(time * 3.18) * 0.02;
    receipt.visible = paperHeight > 0.01;
    if (receipt.visible && (Math.abs(previousFeed - paperHeight) > 0.001 || Math.abs(previousWave - wave) > 0.002)) {
      feed(paperHeight, wave);
      previousFeed = paperHeight;
      previousWave = wave;
    }
    knob.rotation.z = turn;
    keys.position.z = 1.59 - press * 0.115 + 0.31 * keyTravel;
    lights.children.forEach((piece, i) => {
      if (piece instanceof THREE.Mesh) piece.material = (Math.floor(time * 3) + i) % 4 === 1 ? unlit : lamp;
    });
    lamp.emissiveIntensity = 1.3 + Math.sin(time * 3.23) * 0.3;
  }

  return {
    root, update,
    dispose() {
      board.root.removeFromParent();
      board.dispose();
      const materials = new Set<THREE.Material>([lamp, unlit]);
      root.traverse((piece) => {
        if (piece instanceof THREE.Mesh) {
          piece.geometry.dispose();
          materials.add(piece.material);
        }
      });
      materials.forEach((material) => material.dispose());
      textures.forEach((texture) => texture.dispose());
      surfaces.dispose();
    },
  };
}
