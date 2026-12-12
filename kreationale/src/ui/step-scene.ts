import {
  BufferGeometry, Line, LineDashedMaterial, Mesh, OrthographicCamera, PlaneGeometry, Raycaster, Scene, ShaderMaterial, SphereGeometry,
  Vector2, Vector3, WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RUNGS } from "../core/types";
import { brass, floor, glass, vertex } from "./step-materials";

const stride = new Vector2(1.49, .64);
const size = new Vector3(1.42, .6, 2.82);
const radius = .56;
const yaw = .62;
const pitch = .47;
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(v, max));
const circle = Math.PI * 2;

export function buildStairs(canvas: HTMLCanvasElement, context: WebGL2RenderingContext, start: number, dark: boolean, select: (i: number) => void) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-4, 4, 4, -4, .1, 60);
  const marble = new Mesh(new SphereGeometry(radius, 64, 48), new ShaderMaterial({ vertexShader: vertex, fragmentShader: brass }));
  const night = { value: dark ? 1 : 0 };
  const halfSize = size.clone().multiplyScalar(.5);
  const box = new RoundedBoxGeometry(size.x, size.y, size.z, 7, .11);
  const plates = RUNGS.map((_, i) => {
    const material = new ShaderMaterial({
      vertexShader: vertex, fragmentShader: glass,
      uniforms: { night, halfSize: { value: halfSize }, marble: { value: marble.position }, level: { value: i / 4 }, selected: { value: 0 } },
    });
    return new Mesh(box, material);
  });
  const ground = new Mesh(new PlaneGeometry(32, 32), new ShaderMaterial({
    vertexShader: vertex, fragmentShader: floor, transparent: true, depthWrite: false,
    uniforms: { night, stride: { value: stride } },
  }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.86;
  const trail = new LineDashedMaterial({ dashSize: .062, gapSize: .058, transparent: true, opacity: .65, depthWrite: false });
  const segments = 84;
  const paths = plates.slice(1).map((_, i) => {
    const points = Array.from({ length: segments + 1 }, (_, point) => {
      const fraction = point / segments;
      const t = i - 2 + fraction;
      return new Vector3(stride.x * t, stride.y * t + halfSize.y + .01 + fraction * (1 - fraction) * 6, 0);
    });
    return new Line(new BufferGeometry().setFromPoints(points), trail).computeLineDistances();
  });
  scene.add(ground, ...plates, ...paths, marble);

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const ray = new Raycaster();
  const pointer = new Vector2();
  const targets = [...plates, marble];
  const axis = new Vector2();
  let viewWidth = 1;
  let viewHeight = 1;
  let angle = 0;
  let elevation = 0;
  let targetAngle = 0;
  let targetElevation = 0;
  let drag: { id: number; x: number; y: number; angle: number; elevation: number; ball: boolean; start: number; moved: boolean } | undefined;
  let current = reduced.matches ? start : 0;
  let destination = start;
  let hover = -1;
  let frame = 0;
  let visible = true;
  let previous = 0;
  let entrance = reduced.matches ? 1 : 0;
  const lift = plates.map(() => 0);

  function invalidate() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(paint);
  }

  function paint(now: number) {
    frame = 0;
    const dt = Math.min(.05, Math.max(0, (now - previous) / 1000));
    previous = now;
    const snap = reduced.matches;
    const smooth = snap ? 1 : 1 - Math.exp(-dt * 14);
    angle += (targetAngle - angle) * smooth;
    elevation += (targetElevation - elevation) * smooth;
    const a = yaw + angle;
    const b = pitch + elevation;
    const halfHeight = Math.max(3.51 + Math.max(0, Math.abs(Math.sin(a)) - .62) * 1.72 + Math.max(0,elevation)*1.5, 4.18 * viewHeight / viewWidth);
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.right = halfHeight * viewWidth / viewHeight;
    camera.left = -camera.right;
    camera.position.set(-Math.sin(a)*Math.cos(b), Math.sin(b), Math.cos(a)*Math.cos(b)).multiplyScalar(14);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();

    entrance = snap ? 1 : Math.min(1, entrance + dt*1.1);
    const delta = destination - current;
    const speed = drag?.ball ? 8 : 2.35 + Math.max(0, Math.abs(delta) - 1) * .85;
    if (snap || Math.abs(delta) <= speed*dt) current = destination;
    else current += Math.sign(delta) * speed * dt;
    let moving = entrance < 1 || current !== destination || Math.abs(angle-targetAngle) + Math.abs(elevation-targetElevation) > .0001;
    for (const [i, step] of plates.entries()) {
      const u = clamp((entrance - i*.086) / .64, 0, 1);
      const enter = (1-u)**3;
      const target = !snap && hover === i ? .105 : 0;
      lift[i] += (target - lift[i]!) * smooth;
      if (Math.abs(lift[i]! - target) > .0005) moving = true;
      step.position.set((i-2) * stride.x, (i-2) * stride.y + lift[i]! - enter*.45, enter*(i-2)*.06);
      step.material.uniforms.selected!.value = Math.max(0, 1 - Math.abs(current - i));
    }
    const index = Math.floor(current);
    const u = current - index;
    const left = plates[index]!.position;
    const right = plates[Math.min(index + 1, plates.length - 1)]!.position;
    marble.position.lerpVectors(left, right, u);
    marble.position.y += radius + halfSize.y + 4 * u * (1 - u) * (drag?.ball ? .32 : .78);
    trail.color.set(night.value ? 0x99baff : 0x2455f5);
    paths.forEach((line, i) => {
      const points = Math.round(clamp(current - i, 0, 1) * segments);
      line.geometry.setDrawRange(0, points + 1);
    });
    renderer.render(scene, camera);
    if (moving) invalidate();
  }

  function sizeCanvas() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    viewWidth = width;
    viewHeight = height;
    const ratio = Math.min(Math.max(devicePixelRatio, 1.5), 2, 1900 / Math.max(width, height));
    renderer.setSize(Math.round(width * ratio), Math.round(height * ratio), false);
    invalidate();
  }

  function hit(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    pointer.set((event.clientX-rect.left)/rect.width*2-1, 1-(event.clientY-rect.top)/rect.height*2);
    ray.setFromCamera(pointer, camera);
    const first = ray.intersectObjects(targets, false)[0];
    return first ? targets.findIndex((target) => target === first.object) : -1;
  }

  function rotate(next: number, tilt: number) {
    targetAngle = next;
    targetElevation = clamp(tilt, -.21, .35);
    const degrees = Math.round(Math.atan2(Math.sin(next),Math.cos(next)) * 360 / circle);
    canvas.setAttribute("aria-valuenow", String(degrees));
    invalidate();
  }

  function press(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return;
    const ball = hit(e) === plates.length;
    if (ball) {
      const direction = new Vector3(stride.x, stride.y, 0).applyQuaternion(camera.quaternion.clone().invert());
      axis.set(direction.x, -direction.y).multiplyScalar(viewHeight / (camera.top - camera.bottom));
      if (axis.lengthSq() < 400) axis.set(viewWidth / plates.length, 0);
    }
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, angle: targetAngle, elevation: targetElevation, ball, start: current, moved: false };
    canvas.style.cursor = "grabbing";
    canvas.setPointerCapture(e.pointerId);
  }

  function move(e: PointerEvent) {
    if (!e.isPrimary) return;
    if (!drag) {
      if (e.pointerType !== "mouse") return;
      const over = hit(e);
      if (over !== hover) {
        canvas.style.cursor = over >= 0 && over < plates.length ? "pointer" : "";
        hover = over;
        invalidate();
      }
      return;
    }
    if (drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx,dy) < 5) return;
    drag.moved = true;
    hover = -1;
    if (drag.ball) {
      const offset = (dx * axis.x + dy * axis.y) / axis.lengthSq();
      const step = clamp(Math.round(drag.start + offset), 0, plates.length - 1);
      if (step !== destination) select(step);
    } else rotate(drag.angle + dx / viewWidth * circle, drag.elevation + dy / viewHeight);
  }

  function release(e: PointerEvent) {
    if (drag?.id !== e.pointerId) return;
    if (e.type === "pointerup" && !drag.moved) {
      const index = hit(e);
      if (index >= 0 && index < plates.length) select(index);
    }
    drag = undefined;
    leave();
  }

  function leave() { hover = -1; canvas.style.cursor = ""; invalidate(); }
  function reset() { rotate(Math.round(targetAngle / circle) * circle, 0); }
  function keyboard(e: KeyboardEvent) {
    if (e.key === "Home") reset();
    else if (e.key === "ArrowRight" || e.key === "ArrowUp") rotate(targetAngle + circle/24, targetElevation);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") rotate(targetAngle - circle/24, targetElevation);
    else return;
    e.preventDefault();
  }

  const controller = new AbortController();
  const options = { signal: controller.signal };
  canvas.addEventListener("pointerdown", press, options);
  canvas.addEventListener("pointermove", move, options);
  canvas.addEventListener("pointerleave", leave, options);
  canvas.addEventListener("pointerup", release, options);
  canvas.addEventListener("pointercancel", release, options);
  canvas.addEventListener("lostpointercapture", release, options);
  canvas.addEventListener("keydown", keyboard, options);
  canvas.addEventListener("webglcontextrestored", invalidate, options);
  document.addEventListener("visibilitychange", invalidate, options);
  reduced.addEventListener("change", invalidate, options);
  const resize = new ResizeObserver(sizeCanvas);
  const observe = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting;
    if (visible) invalidate();
    else { cancelAnimationFrame(frame); frame = 0; }
  });
  resize.observe(canvas);
  observe.observe(canvas);
  sizeCanvas();

  return {
    reset,
    update(i: number, dark: boolean) { destination = i; night.value = dark ? 1 : 0; invalidate(); },
    dispose() {
      controller.abort();
      cancelAnimationFrame(frame);
      resize.disconnect();
      observe.disconnect();
      for (const mesh of [...plates, marble, ground]) mesh.material.dispose();
      for (const line of paths) line.geometry.dispose();
      trail.dispose();
      ground.geometry.dispose();
      marble.geometry.dispose();
      box.dispose();
      renderer.dispose();
    },
  };
}
