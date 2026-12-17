import { useEffect, useRef, type PointerEvent } from 'react';

interface InteractiveTreeLayerProps {
  progress: number;
  onTreeTouch: (clientX: number, clientY: number, isStar: boolean) => void;
}

const STRIPS = 36;
const TREE_IMG_SRC = '/images/christmas-tree.png';

export default function InteractiveTreeLayer({
  progress,
  onTreeTouch,
}: InteractiveTreeLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const lastTouchRef = useRef<{ x: number; y: number; time: number }>({
    x: 0,
    y: 0,
    time: 0,
  });

  // Coupled spring-damper physics per horizontal tree slice
  const posRef = useRef<Float32Array>(new Float32Array(STRIPS));
  const velRef = useRef<Float32Array>(new Float32Array(STRIPS));
  const isAnimatingRef = useRef<boolean>(false);

  // Fade out smoothly as soon as scrolling begins so the zooming video takes over
  const opacity = Math.max(0, 1 - progress / 0.09);
  const isVisible = opacity > 0.02;

  useEffect(() => {
    const img = new Image();
    img.src = TREE_IMG_SRC;
    img.onload = () => {
      imgRef.current = img;
      drawTree();
    };
  }, []);

  const drawTree = () => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Position the tree cutout to align over the video's Christmas tree
    const treeHeight = h * 0.86;
    const treeWidth = treeHeight * (img.naturalWidth / img.naturalHeight);
    const baseX = (w - treeWidth) * 0.5;
    const baseY = h * 0.14;

    const srcStripH = img.naturalHeight / STRIPS;
    const dstStripH = treeHeight / STRIPS;
    const pos = posRef.current;

    for (let i = 0; i < STRIPS; i++) {
      const offsetX = pos[i];
      // Subtle 3D foreshortening when a branch bends
      const bendScale = 1 - Math.min(0.06, Math.abs(offsetX) * 0.0018);
      const drawW = treeWidth * bendScale;
      const drawX = baseX + (treeWidth - drawW) * 0.5 + offsetX;

      ctx.drawImage(
        img,
        0,
        i * srcStripH,
        img.naturalWidth,
        srcStripH + 0.6,
        drawX,
        baseY + i * dstStripH,
        drawW,
        dstStripH + 0.8
      );
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      drawTree();
    };

    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [isVisible]);

  useEffect(() => {
    if (!isVisible) return;
    let rafId = 0;

    const stepPhysics = () => {
      const pos = posRef.current;
      const vel = velRef.current;
      let maxEnergy = 0;

      // Anchor bottom trunk (last 2 strips); propagate wave through branches
      for (let i = 0; i < STRIPS - 2; i++) {
        const springForce = -0.14 * pos[i];
        const prevPull = i > 0 ? (pos[i - 1] - pos[i]) * 0.16 : 0;
        const nextPull = (pos[i + 1] - pos[i]) * 0.16;

        vel[i] = (vel[i] + springForce + prevPull + nextPull) * 0.88;
        pos[i] += vel[i];

        maxEnergy = Math.max(maxEnergy, Math.abs(pos[i]), Math.abs(vel[i]));
      }

      pos[STRIPS - 2] = 0;
      pos[STRIPS - 1] = 0;

      if (maxEnergy > 0.04) {
        isAnimatingRef.current = true;
        drawTree();
      } else if (isAnimatingRef.current) {
        isAnimatingRef.current = false;
        pos.fill(0);
        vel.fill(0);
        drawTree();
      }

      rafId = requestAnimationFrame(stepPhysics);
    };

    rafId = requestAnimationFrame(stepPhysics);
    return () => cancelAnimationFrame(rafId);
  }, [isVisible]);

  const applyTreeImpulse = (clientX: number, clientY: number, dirX: number) => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;

    const rect = canvas.getBoundingClientRect();
    const relX = (clientX - rect.left) / rect.width;
    const relY = (clientY - rect.top) / rect.height;

    // Check if pointer is inside the tree's conical silhouette
    if (relY < 0.14 || relY > 0.96) return;
    const treeNormY = (relY - 0.14) / 0.82; // 0 = star, 1 = base
    const halfWidthAtY = 0.07 + treeNormY * 0.38;
    if (Math.abs(relX - 0.5) > halfWidthAtY) return;

    const hitStrip = Math.min(
      STRIPS - 3,
      Math.max(0, Math.floor(treeNormY * STRIPS))
    );
    const isStar = treeNormY < 0.12;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const strength = (isStar ? 14 : 18) * dpr * dirX;

    const vel = velRef.current;
    for (let i = 0; i < STRIPS - 2; i++) {
      const dist = Math.abs(i - hitStrip);
      const falloff = Math.exp(-(dist * dist) / 26);
      vel[i] += strength * falloff;
    }

    onTreeTouch(clientX, clientY, isStar);
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const dir = nx >= 0 ? 1 : -1;
    lastTouchRef.current = { x: e.clientX, y: e.clientY, time: performance.now() };
    applyTreeImpulse(e.clientX, e.clientY, dir);
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.buttons === 0 && e.pointerType === 'mouse') return;
    const now = performance.now();
    if (now - lastTouchRef.current.time < 45) return;

    const dx = e.clientX - lastTouchRef.current.x;
    if (Math.abs(dx) < 3) return;

    lastTouchRef.current = { x: e.clientX, y: e.clientY, time: now };
    const dir = Math.max(-1.6, Math.min(1.6, dx * 0.12));
    applyTreeImpulse(e.clientX, e.clientY, dir);
  };

  if (!isVisible) return null;

  return (
    <div
      className="interactive-tree-layer"
      style={{ opacity }}
      aria-hidden={!isVisible}
    >
      <canvas
        ref={canvasRef}
        className="interactive-tree-canvas"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
      />
    </div>
  );
}

