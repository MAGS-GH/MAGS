import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createWorkshopModel } from "./model";

// Azimuth, elevation, vertical span, focus height, dial angle and case separation.
const shots = [
  [30, 21, 7.42, 0.39, 0.48, 0],
  [-23, 16, 7.10, -0.12, -0.75, 0.25],
  [44, 32, 8.98, -0.25, -1.54, 1],
  [14, 14, 6.25, -0.18, 0.9, 0],
  [21, 15, 7.36, 0.43, -2.40, 0],
];
// Lift the camera over the top of the case during the reveal, then follow the dial.
const arcs = [
  { pan: -6, lift: 6, pull: 0.35, roll: -2 },
  { pan: 11, lift: 13, pull: 0.95, roll: 4 },
  { pan: 13, lift: 15, pull: 1.05, roll: -4 },
  { pan: -15, lift: 3, pull: 0.45, roll: 2 },
];

export function mountWorkshop(canvas: HTMLCanvasElement, onUnavailable: () => void, onReady: () => void) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.03;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 90);
  const model = createWorkshopModel();
  scene.add(model.root);
  const studio = new RoomEnvironment();
  const generator = new THREE.PMREMGenerator(renderer);
  const environment = generator.fromScene(studio, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.54;
  scene.environmentRotation.y = -0.6;
  studio.dispose();
  generator.dispose();

  const daylight = new THREE.DirectionalLight("#fff2db", 2.64);
  daylight.position.set(-4.4, 9.8, 3.8);
  daylight.castShadow = true;
  daylight.shadow.mapSize.set(1024, 1024);
  Object.assign(daylight.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 22 });
  daylight.shadow.camera.updateProjectionMatrix();
  daylight.shadow.bias = -0.0004;
  daylight.shadow.normalBias = 0.019;
  daylight.shadow.radius = 12;
  daylight.shadow.intensity = 0.83;
  daylight.shadow.autoUpdate = false;
  const fill = new THREE.HemisphereLight("#fffbf7", "#b5856d", 0.84);
  const rim = new THREE.DirectionalLight("#fffcf8", 2.3);
  rim.position.set(1, 4, -6);
  scene.add(daylight, fill, rim);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(50, 50),
    new THREE.ShadowMaterial({ color: "#473221", opacity: 0.16, depthWrite: false }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.70;
  floor.receiveShadow = true;
  scene.add(floor);

  const { damp, degToRad, smoothstep, clamp, lerp } = THREE.MathUtils;
  const focus = new THREE.Vector3();
  const orbit = new THREE.Spherical();
  const pose = [...shots[0]];
  let visible = false;
  let disposed = false;
  let previous = 0;
  let time = 0;
  let position = 0;
  let target = 0;
  let peek = false;
  let peekMix = 0;
  let occupied = false;
  let conflict = 0;
  let sinceSelection = 1;
  let yaw = 0;
  let drag = 0;
  let pointerX = 0;
  let pointerY = 0;
  let hovering = 0;
  let lastInput = 0;
  let painted = false;

  function frame(now: number) {
    if (!visible || disposed || document.hidden) return;
    const interactive = now - lastInput < 850 || time < 2;
    if (previous && now - previous < (interactive ? 14 : 32)) return;
    const dt = previous ? Math.min((now - previous) / 1000, 0.1) : 0;
    previous = now;
    time += dt;
    sinceSelection += dt;
    // One reversible playhead for the camera, components, display and printer.
    // Smoothing absorbs wheel notches without starting a timed animation per stop.
    position = damp(position, target, 14, dt);
    peekMix = damp(peekMix, Number(peek), 5, dt);
    conflict = damp(conflict, Number(occupied), 7, dt);
    const from = Math.min(shots.length - 2, Math.floor(position));
    const fraction = position - from;
    const travel = smoothstep(fraction, from === 0 ? 0 : 0.12, 0.88);
    const arc = arcs[from];
    const sweep = Math.sin(Math.PI * travel) ** 2 * (1 - peekMix);
    for (let i = 0; i < pose.length; i++) {
      pose[i] = lerp(lerp(shots[from][i], shots[from + 1][i], travel), shots[2][i], peekMix);
    }
    const step = Math.round(position);
    const calendar = 1 - smoothstep(Math.abs(position - 3), 0.1, 0.87);
    const turn = pose[4] - 2.15 * calendar * conflict + Math.sin(time * 1.3) * 0.1;
    const press = Math.max(1 - smoothstep(Math.abs(fraction - 0.5), 0, 0.14),
      Math.sin(Math.PI * smoothstep(sinceSelection, 0, 0.34)));
    const paper = (1 - smoothstep(position, 0.03, 0.53) + smoothstep(position, 3.50, 3.92)) * (1 - peekMix);
    yaw = damp(yaw, drag + pointerX * 4.6, 10, dt);
    hovering = damp(hovering, pointerY * 3.6, 7, dt);
    const entrance = (1 - smoothstep(time, 0, 1.55)) * (1 - smoothstep(position, 0, 0.4));
    const angle = pose[0] + arc.pan * sweep + yaw + 7 * entrance + 3.6 * Math.sin(time * 0.64);
    const elevation = pose[1] + arc.lift * sweep + hovering + 4 * entrance + 1.15 * Math.sin(time * 0.87);
    const span = (pose[2] + arc.pull * sweep) * Math.max(1, 1.22 / camera.aspect) * (1 + entrance * 0.055 + Math.min(Math.abs(yaw) / 270, .16));
    const distance = span / (2 * Math.tan(degToRad(camera.fov / 2)));
    orbit.set(distance, degToRad(90 - elevation), degToRad(angle));
    focus.set(0, pose[3], 0);
    camera.position.setFromSpherical(orbit).add(focus);
    camera.lookAt(focus);
    camera.rotateZ(degToRad(arc.roll * sweep));
    model.update(time, step, occupied, pose[5], paper, turn, press);
    daylight.shadow.needsUpdate = !painted || interactive || Math.abs(target - position) > 0.001;
    renderer.render(scene, camera);
    if (!painted) {
      painted = true;
      onReady();
    }
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setDrawingBufferSize(w, h, Math.min(window.devicePixelRatio, 2, Math.sqrt(1_650_000 / (w * h))));
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  function playback() {
    previous = 0;
    renderer.setAnimationLoop(!disposed && visible && !document.hidden ? frame : null);
  }
  function contextLost(event: Event) {
    event.preventDefault();
    renderer.setAnimationLoop(null);
    onUnavailable();
  }
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    playback();
  });
  const observer = new ResizeObserver(resize);
  resize();
  observer.observe(canvas);
  intersection.observe(canvas);
  canvas.addEventListener("webglcontextlost", contextLost);
  document.addEventListener("visibilitychange", playback);

  return {
    select(next: number, nextOccupied: boolean, nextPeek: boolean) {
      if (Math.round(next) !== Math.round(target) || peek !== nextPeek) drag = 0;
      if (occupied !== nextOccupied) sinceSelection = 0;
      target = clamp(next, 0, shots.length - 1);
      occupied = nextOccupied;
      peek = nextPeek;
      lastInput = performance.now();
      if (!painted || !visible) {
        position = target;
        peekMix = Number(peek);
        conflict = Number(occupied);
      }
    },
    look(x: number, y: number) {
      pointerX = x;
      pointerY = y;
      lastInput = performance.now();
    },
    rotate(delta: number) {
      drag = clamp(drag + delta, -97, 80);
      lastInput = performance.now();
    },
    turn() {
      drag = drag < -20 ? 32 : drag > 20 ? 0 : -48;
      lastInput = performance.now();
    },
    dispose() {
      disposed = true;
      renderer.setAnimationLoop(null);
      intersection.disconnect();
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", contextLost);
      document.removeEventListener("visibilitychange", playback);
      model.dispose();
      floor.geometry.dispose();
      floor.material.dispose();
      daylight.shadow.dispose();
      environment.dispose();
      renderer.dispose();
    },
  };
}
