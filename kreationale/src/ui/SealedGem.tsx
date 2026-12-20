import { useEffect, useRef } from "react";

type Point = readonly [number, number];
const WIDTH = 680, HEIGHT = 540;
const top: Point[] = [[270, 70], [316, 70], [364, 70], [410, 70]];
const girdle: Point[] = [[190, 130], [290, 130], [390, 130], [490, 130]];
const middle: Point[] = [[240, 130], [340, 130], [440, 130]];
const tip: Point = [340, 290];
const crown = [[girdle[0]!, top[0]!, girdle[1]!], [top[0]!, top[1]!, girdle[1]!], [top[1]!, girdle[1]!, girdle[2]!], [top[1]!, top[2]!, girdle[2]!], [top[2]!, top[3]!, girdle[2]!], [top[3]!, girdle[2]!, girdle[3]!]];
const pavilion = [[girdle[0]!, middle[0]!, tip], [middle[0]!, girdle[1]!, tip], [girdle[1]!, middle[1]!, tip], [middle[1]!, girdle[2]!, tip], [girdle[2]!, middle[2]!, tip], [middle[2]!, girdle[3]!, tip]];
const crownColors = ["#b9f6ff", "#6fe0f5", "#e4fdff", "#3cc3e0", "#9cf0ff", "#58d2ea"];
const pavilionColors = ["#1a8fb8", "#0d5f86", "#2fb2d6", "#0a4d70", "#28a3cc", "#0f6a93"];
const outline = [girdle[0]!, top[0]!, top[3]!, girdle[3]!, tip];
const sparkles = [[300, 100], [372, 92], [250, 140], [425, 150], [330, 205], [358, 245], [282, 118], [395, 118]];

/** Decorative gem glint, enclosed by a translucent shield to represent the sealed answer. */
export function SealedGem() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    const x = element?.getContext("2d");
    if (!element || !x) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    element.width = WIDTH * dpr;
    element.height = HEIGHT * dpr;
    x.scale(dpr, dpr);
    const texture = document.createElement("canvas");
    texture.width = 100; texture.height = 74;
    const gx = texture.getContext("2d");
    if (!gx) return;
    const image = gx.createImageData(texture.width, texture.height);
    const data = image.data;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frameId = 0, visible = true, lastFrame = 0;

    function poly(points: readonly Point[]) {
      x!.beginPath(); x!.moveTo(points[0]![0], points[0]![1]);
      for (let i = 1; i < points.length; i++) x!.lineTo(points[i]![0], points[i]![1]);
      x!.closePath();
    }
    function shield() {
      x!.beginPath();
      x!.moveTo(340, 44);
      x!.bezierCurveTo(405, 73, 476, 82, 526, 90);
      x!.lineTo(526, 248);
      x!.bezierCurveTo(526, 369, 451, 449, 340, 495);
      x!.bezierCurveTo(229, 449, 154, 369, 154, 248);
      x!.lineTo(154, 90);
      x!.bezierCurveTo(204, 82, 275, 73, 340, 44);
      x!.closePath();
    }
    function updateTexture(t: number) {
      for (let j = 0; j < 74; j++) for (let i = 0; i < 100; i++) {
        const nx = i / 100 * 3, ny = j / 74 * 2.2;
        const w = .6 * Math.sin(nx * 2.1 + t * .7) + .5 * Math.sin(ny * 3.3 - t * .9) + .4 * Math.sin((nx + ny) * 1.7 + t * .5);
        const a = Math.sin((nx * Math.cos(1) + ny * Math.sin(1)) * 7 + w * 2 - t * 1.6);
        const b = Math.sin((nx * Math.cos(-.45) + ny * Math.sin(-.45)) * 5.3 + w * 1.5 + t * 1.1);
        const b1 = a > 0 ? a ** 6 : 0, b2 = b > 0 ? b ** 10 : 0;
        const intensity = Math.min(1, (b1 * .95 + b2 * .7) * (.65 + .35 * Math.sin(t * 1.9 + nx * 1.3 - ny)));
        const hue = .5 + .5 * Math.sin(w * 1.4 + t * .35), k = (j * 100 + i) * 4;
        data[k] = 140 + 115 * hue; data[k + 1] = 70 + 40 * (1 - hue) + 60 * b2; data[k + 2] = 255; data[k + 3] = intensity * 235;
      }
      gx!.putImageData(image, 0, 0);
    }
    function draw(t: number) {
      x!.clearRect(0, 0, WIDTH, HEIGHT);
      const bg = x!.createRadialGradient(340, 255, 15, 340, 255, 420);
      bg.addColorStop(0, "#17142e"); bg.addColorStop(1, "#070811"); x!.fillStyle = bg; x!.fillRect(0, 0, WIDTH, HEIGHT);
      // The quiet outer shield makes the protective barrier visible without hiding the gem.
      x!.save(); shield(); x!.fillStyle = "rgba(75, 157, 225, .045)"; x!.fill();
      x!.shadowColor = "rgba(102, 165, 255, .25)"; x!.shadowBlur = 20;
      x!.strokeStyle = "rgba(177, 210, 255, .46)"; x!.lineWidth = 1.5; x!.stroke(); x!.restore();
      x!.save(); x!.translate(340, 266); x!.scale(.93, .93); x!.translate(-340, -266);
      shield(); x!.strokeStyle = "rgba(164, 207, 255, .13)"; x!.lineWidth = 1; x!.stroke(); x!.restore();

      x!.save(); x!.translate(0, 90);
      x!.save(); x!.shadowColor = `rgba(150,80,255,${.45 + .2 * Math.sin(t * 1.3)})`; x!.shadowBlur = 55; poly(outline); x!.fillStyle = "#0e5f86"; x!.fill(); x!.restore();
      x!.save(); poly(outline); x!.clip();
      crown.forEach((f, i) => { poly(f); x!.fillStyle = crownColors[i]!; x!.fill(); x!.fillStyle = `rgba(255,255,255,${.1 * (1 + Math.sin(t * .8 + i * 1.7))})`; x!.fill(); });
      pavilion.forEach((f, i) => { poly(f); x!.fillStyle = pavilionColors[i]!; x!.fill(); x!.fillStyle = `rgba(255,255,255,${.07 * (1 + Math.sin(t * .6 + i * 2.3))})`; x!.fill(); });
      updateTexture(t); x!.globalCompositeOperation = "lighter"; x!.imageSmoothingEnabled = true; x!.drawImage(texture, 190, 70, 300, 220);
      const sweep = (t % 4.5) / 4.5;
      if (sweep < .6) {
        x!.save(); x!.translate(150 + sweep / .6 * 400, 180); x!.rotate(.45);
        const light = x!.createLinearGradient(-50, 0, 50, 0);
        light.addColorStop(0, "rgba(255,255,255,0)"); light.addColorStop(.5, "rgba(255,255,255,.32)"); light.addColorStop(1, "rgba(255,255,255,0)");
        x!.fillStyle = light; x!.fillRect(-50, -300, 100, 600); x!.restore();
      }
      x!.globalCompositeOperation = "source-over"; x!.strokeStyle = "rgba(255,255,255,.22)"; x!.lineWidth = .8;
      [...crown, ...pavilion].forEach((f) => { poly(f); x!.stroke(); }); x!.restore();
      poly(outline); x!.strokeStyle = "rgba(215,195,255,.55)"; x!.lineWidth = 1.2; x!.stroke();
      x!.globalCompositeOperation = "lighter";
      sparkles.forEach(([a = 0, b = 0], i) => {
        const s = Math.max(0, Math.sin(t * (.8 + i * .11) + i * .79)) ** 14;
        if (s < .01) return;
        const glow = x!.createRadialGradient(a, b, 0, a, b, 12 * s);
        glow.addColorStop(0, `rgba(255,255,255,${s})`); glow.addColorStop(1, "rgba(200,160,255,0)");
        x!.fillStyle = glow; x!.beginPath(); x!.arc(a, b, 12 * s, 0, Math.PI * 2); x!.fill();
        x!.strokeStyle = `rgba(255,255,255,${s})`; x!.lineWidth = 1.1; x!.beginPath();
        x!.moveTo(a - 20 * s, b); x!.lineTo(a + 20 * s, b); x!.moveTo(a, b - 20 * s); x!.lineTo(a, b + 20 * s); x!.stroke();
      });
      x!.restore();
    }
    function loop(now: number) {
      if (!visible || motion.matches || document.hidden) { frameId = 0; return; }
      if (now - lastFrame >= 33) { draw(now / 1000); lastFrame = now; }
      frameId = requestAnimationFrame(loop);
    }
    function sync() {
      if (frameId) { cancelAnimationFrame(frameId); frameId = 0; }
      if (motion.matches) { draw(1.3); return; }
      if (visible && !document.hidden) frameId = requestAnimationFrame(loop);
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry?.isIntersecting ?? false; sync(); });
    observer.observe(element);
    motion.addEventListener("change", sync); document.addEventListener("visibilitychange", sync);
    draw(1.3); sync();
    return () => { observer.disconnect(); motion.removeEventListener("change", sync); document.removeEventListener("visibilitychange", sync); if (frameId) cancelAnimationFrame(frameId); };
  }, []);

  return <figure className="art sealed-gem"><canvas ref={canvas} role="img" aria-label="A shimmering blue gem protected inside a translucent shield" /></figure>;
}
