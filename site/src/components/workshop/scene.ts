import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createWorkshopModel } from "./model";

// Azimuth, elevation, vertical span at the focus plane, focus height and dial rotation.
const shots = [
  [30, 21, 7.42, 0.39, 0.48],
  [-18, 12, 6.36, -0.15, -0.75],
  [44, 32, 8.98, -0.25, -1.54],
  [14, 14, 6.25, -0.18, 0.9],
  [21, 15, 7.36, 0.43, -2.40],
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

  const { damp, degToRad, smoothstep, clamp } = THREE.MathUtils;
  const focus = new THREE.Vector3();
  const orbit = new THREE.Spherical();
  const pose = [...shots[0]];
  let visible = false;
  let disposed = false;
  let previous = 0;
  let time = 0;
  let sinceChange = 0;
  let step = 0;
  let shot = 0;
  let occupied = false;
  let split = 0;
  let length = 1;
  let yaw = 0;
  let drag = 0;
  let pointerX = 0;
  let pointerY = 0;
  let scroll = 0;
  let hovering = 0;
  let lastInput = 0;
  let painted = false;

  function frame(now: number) {
    if (!visible || disposed || document.hidden) return;
    const interactive = now - lastInput < 850 || time < 2 || sinceChange < 1.7;
    if (previous && now - previous < (interactive ? 14 : 32)) return;
    const dt = previous ? Math.min((now - previous) / 1000, 0.1) : 0;
    previous = now;
    time += dt;
    sinceChange += dt;
    const to = shots[shot];
    const press = Math.sin(Math.PI * smoothstep(sinceChange, 0, 0.34));
    split = damp(split, shot === 2 ? 1 : 0, 4.3, dt);
    length = damp(length, shot === 0 || shot === 4 ? 1 : 0, shot === 4 ? 3.9 : 6, dt);
    const targetDial = step === 3 && occupied ? -1.25 : to[4];
    const targetYaw = drag + pointerX * 4.6 + scroll * 20;
    yaw = damp(yaw, targetYaw, 10, dt);
    hovering = damp(hovering, pointerY * 3.6 + scroll * 11, 7, dt);
    for (let i = 0; i < 4; i++) pose[i] = damp(pose[i], to[i], 4.4, dt);
    pose[4] = damp(pose[4], targetDial, 6, dt);
    const entrance = 1 - smoothstep(time, 0, 1.55);
    const angle = pose[0] + yaw + 7 * entrance + 3.6 * Math.sin(time * 0.64);
    const elevation = pose[1] + hovering + 4 * entrance + 1.15 * Math.sin(time * 0.87);
    const span = pose[2] * Math.max(1, 1.22 / camera.aspect) * (1 + entrance * 0.055 + Math.min(Math.abs(yaw) / 270, .16));
    const distance = span / (2 * Math.tan(degToRad(camera.fov / 2)));
    orbit.set(distance, degToRad(90 - elevation), degToRad(angle));
    focus.set(0, pose[3], 0);
    camera.position.setFromSpherical(orbit).add(focus);
    camera.lookAt(focus);
    model.update(time, step, occupied, split, length, pose[4] + Math.sin(time * 1.3) * 0.1, press);
    daylight.shadow.needsUpdate = !painted || sinceChange < 1.8;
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
  function parallax() {
    scroll = clamp(-canvas.getBoundingClientRect().top / canvas.clientHeight, 0, 1);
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
  window.addEventListener("scroll", parallax, { passive: true });

  return {
    select(nextStep: number, nextOccupied: boolean, peek: boolean) {
      const nextShot = peek ? 2 : nextStep;
      if (step === nextStep && occupied === nextOccupied && shot === nextShot) return;
      step = nextStep;
      shot = nextShot;
      occupied = nextOccupied;
      drag = 0;
      sinceChange = 0;
      if (!time) {
        pose.splice(0, 5, ...shots[shot]);
        split = shot === 2 ? 1 : 0;
        length = shot === 0 || shot === 4 ? 1 : 0;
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
      window.removeEventListener("scroll", parallax);
      model.dispose();
      floor.geometry.dispose();
      floor.material.dispose();
      daylight.shadow.dispose();
      environment.dispose();
      renderer.dispose();
    },
  };
}
