import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

type Point = [number, number];
type Placement = [x: number, y: number, z: number, turn?: number];

const width = 3.95;
const height = 2.48;
const pins = Array.from({ length: 10 }, (_, i) => (i - 4.5) * 0.085);

function texture(w: number, h: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext("2d")!);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

// Keep the copper artwork and the moving signals in the same local coordinates.
function printCircuit(signals: THREE.CurvePath<THREE.Vector2>[]) {
  const map = texture(1536, 960, (ctx) => {
    ctx.translate(768, 480);
    ctx.scale(1536 / (width - 0.04), -960 / (height - 0.04));
    ctx.fillStyle = "#102f2f";
    ctx.fillRect(-2, -1.25, 4, 2.5);
    ctx.strokeStyle = "#77917c";
    ctx.lineWidth = 0.006;
    ctx.beginPath();
    ctx.roundRect(-1.89, -1.15, 3.78, 2.3, 0.12);
    ctx.stroke();

    function trace(points: Point[], live: boolean) {
      ctx.beginPath();
      for (const [x, y] of points) ctx.lineTo(x, y);
      ctx.strokeStyle = live ? "#e5a159" : "#a78555";
      ctx.lineWidth = live ? 0.019 : 0.011;
      ctx.stroke();
      const [x, y] = points[points.length - 1];
      ctx.beginPath();
      ctx.arc(x, y, 0.024, 0, Math.PI * 2);
      ctx.fillStyle = "#071d1c";
      ctx.fill();
      ctx.stroke();
      if (live) {
        const path = new THREE.CurvePath<THREE.Vector2>();
        const nodes = points.map(([x, y]) => new THREE.Vector2(x, y));
        for (let i = 1; i < nodes.length; i++) {
          path.add(new THREE.LineCurve(nodes[i - 1], nodes[i]));
        }
        signals.push(path);
      }
    }

    for (const side of [-1, 1]) {
      pins.forEach((offset, i) => {
        const bend = 0.94 - Math.abs(offset) * 0.65;
        const end = 1.65 * offset;
        trace([
          [0.6 * side, offset], [bend * side, offset],
          [(bend + Math.abs(end - offset)) * side, end],
          [(i % 2 ? 1.54 : 1.38) * side, end],
        ], i === 1 || i === 5 || i === 8);
        trace([
          [offset, 0.6 * side], [offset, 0.72 * side],
          [offset * 1.35, (0.72 + Math.abs(offset) * 0.35) * side],
          [offset * 1.35, 1 * side],
        ], i === 3);
        ctx.fillStyle = "#d9aa67";
        ctx.fillRect(offset * 1.35 - 0.036, 1 * side, 0.072, 0.135 * side);
      });
      for (let row = 0; row < 2; row++) {
        for (let i = -7; i <= 7; i++) {
          ctx.fillStyle = "#69928a";
          ctx.fillRect((1.66 + row * 0.16) * side - 0.02, i * 0.095 - 0.02, 0.04, 0.04);
        }
      }
    }

    // Baked contact occlusion for the socket and the two component banks.
    ctx.shadowColor = "#010c0c";
    ctx.shadowBlur = 24;
    ctx.fillStyle = "#041514";
    ctx.fillRect(-0.56, -0.56, 1.12, 1.12);
    for (const side of [-1, 1]) {
      ctx.fillRect(0.74 * side, 0.85 * side, 0.78 * side, 0.16 * side);
      ctx.fillRect(-0.74 * side, 0.85 * side, -0.78 * side, 0.16 * side);
    }
  });
  map.anisotropy = 4;
  return map;
}

export function createBoard() {
  const root = new THREE.Group();
  const signals: THREE.CurvePath<THREE.Vector2>[] = [];
  const circuit = printCircuit(signals);
  const glow = texture(96, 96, (ctx) => {
    const gradient = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
    gradient.addColorStop(0, "#fffad8");
    gradient.addColorStop(0.13, "#ffbd56");
    gradient.addColorStop(0.26, "#ff5906c0");
    gradient.addColorStop(0.55, "#ff46003b");
    gradient.addColorStop(1, "#ff400000");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 96, 96);
  });

  const metal = (color: string, roughness: number) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.78 });
  const copper = metal("#f0af64", 0.28);
  const silver = metal("#d7dedb", 0.24);
  const graphite = metal("#475057", 0.26);
  const black = new THREE.MeshStandardMaterial({ color: "#161b20", roughness: 0.46 });
  const amber = new THREE.MeshStandardMaterial({
    color: "#ff7d13", emissive: "#ff5404", emissiveIntensity: 1.35, roughness: 0.24,
  });
  const batches: THREE.InstancedMesh<THREE.BufferGeometry, THREE.Material>[] = [];
  const transform = new THREE.Matrix4();

  function batch(geometry: THREE.BufferGeometry, material: THREE.Material, placements: Placement[]) {
    const mesh = new THREE.InstancedMesh(geometry, material, placements.length);
    placements.forEach(([x, y, z, turn = 0], index) => {
      mesh.setMatrixAt(index, transform.makeRotationZ(turn).setPosition(x, y, z));
    });
    root.add(mesh);
    batches.push(mesh);
    return mesh;
  }
  function block(w: number, h: number, d: number, bevel = 0.012) {
    return new RoundedBoxGeometry(w, h, d, bevel <= 0.012 ? 1 : 2, bevel);
  }
  function disc(radius: number, depth: number) {
    return new THREE.CylinderGeometry(radius, radius, depth, 24).rotateX(Math.PI / 2);
  }

  batch(block(width, height, 0.08, 0.02), new THREE.MeshStandardMaterial({ color: "#103632" }), [[0, 0, 0]]);
  batch(new THREE.PlaneGeometry(width - 0.04, height - 0.04),
    new THREE.MeshStandardMaterial({ map: circuit, roughness: 0.52 }), [[0, 0, 0.041]]);

  const corners: Point[] = [[1.75, 1.01], [1.75, -1.01], [-1.75, 1.01], [-1.75, -1.01]];
  batch(disc(0.115, 0.023), copper, corners.map(([x, y]) => [x, y, 0.053]));
  batch(disc(0.092, 0.045), silver, corners.map(([x, y]) => [x, y, 0.085]));
  batch(block(0.122, 0.021, 0.006), black, corners.map(([x, y], i) => [x, y, 0.108, i + 0.55]));

  // Four banks of leads sit under a stepped, bevelled heat spreader.
  const leads: Placement[] = [];
  for (const side of [-1, 1]) {
    for (const p of pins) {
      leads.push([0.59 * side, p, 0.076], [p, 0.59 * side, 0.076, Math.PI / 2]);
    }
  }
  batch(block(0.165, 0.042, 0.069), copper, leads);
  batch(block(1.11, 1.11, 0.13, 0.042), black, [[0, 0, 0.115]]);
  batch(block(0.97, 0.97, 0.055, 0.025), copper, [[0, 0, 0.193]]);
  batch(block(0.92, 0.92, 0.081, 0.04), graphite, [[0, 0, 0.233]]);
  batch(block(0.73, 0.73, 0.027), black, [[0, 0, 0.275]]);
  batch(block(0.032, 0.59, 0.048), graphite, pins.map((p) => [p * 0.76, 0, 0.309]));
  batch(disc(0.023, 0.01), copper, [[-0.395, 0.395, 0.274]]);

  const caps: Point[] = [];
  for (const side of [-1, 1]) {
    for (const x of [0.83, 1.12, 1.41]) caps.push([x * side, -0.93 * side]);
  }
  batch(disc(0.133, 0.032), silver, caps.map(([x, y]) => [x, y, 0.06]));
  batch(disc(0.122, 0.234), black, caps.map(([x, y]) => [x, y, 0.18]));
  batch(disc(0.109, 0.022), silver, caps.map(([x, y]) => [x, y, 0.298]));
  batch(block(0.163, 0.012, 0.004), graphite, caps.flatMap<Placement>(([x, y]) => [
    [x, y, 0.31], [x, y, 0.31, Math.PI / 2],
  ]));

  const lights = Array.from({ length: 6 }, (_, i) => 0.77 + 0.14 * i);
  batch(block(0.89, 0.23, 0.095), black, [[1.12, 0.93, 0.09], [-1.12, -0.93, 0.09]]);
  batch(block(0.087, 0.14, 0.049), amber, lights.map((x) => [x, 0.93, 0.156]));
  batch(block(0.076, 0.14, 0.08), copper, lights.map((x) => [-x, -0.93, 0.17]));

  const pulses = batch(new THREE.PlaneGeometry(), new THREE.MeshBasicMaterial({
    map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
  }), Array.from({ length: signals.length + lights.length }, () => [0, 0, 0]));
  pulses.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  pulses.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 2.5);
  function update(time: number) {
    signals.forEach((path, i) => {
      const t = THREE.MathUtils.euclideanModulo(time * 0.62 + i * 0.38, 1);
      const { x, y } = path.getPoint(i < 4 ? 1 - t : t);
      const size = 0.27 * Math.sin(t * Math.PI) ** 0.45;
      pulses.setMatrixAt(i, transform.makeScale(size, size, 1).setPosition(x, y, 0.049));
    });
    lights.forEach((x, i) => {
      const size = 0.25 + 0.12 * Math.cos(time * 4.5 - i * 0.97);
      pulses.setMatrixAt(i + signals.length, transform.makeScale(size, size, 1).setPosition(x, 0.93, 0.183));
    });
    pulses.instanceMatrix.needsUpdate = true;
  }
  update(0);

  return {
    root,
    update,
    dispose() {
      circuit.dispose();
      glow.dispose();
      for (const mesh of batches) {
        mesh.geometry.dispose();
        mesh.dispose();
      }
      new Set(batches.map(({ material }) => material)).forEach((material) => material.dispose());
    },
  };
}
