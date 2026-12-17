import { useEffect, useRef, type MutableRefObject } from 'react';

export interface TapBurst {
  x: number;
  y: number;
  id: number;
  isStar?: boolean;
}

interface StarlightCanvasProps {
  scrollProgressRef: MutableRefObject<number>;
  burstSignal: number;
  tapBurst?: TapBurst | null;
}

interface Snowflake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
  phase: number;
}

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  gold: boolean;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

export default function StarlightCanvas({
  scrollProgressRef,
  burstSignal,
  tapBurst,
}: StarlightCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstQueueRef = useRef<BurstParticle[]>([]);
  const lastBurstRef = useRef<number>(0);
  const lastTapBurstRef = useRef<number>(0);

  useEffect(() => {
    if (tapBurst && tapBurst.id !== lastTapBurstRef.current) {
      lastTapBurstRef.current = tapBurst.id;
      const count = tapBurst.isStar ? 34 : 22;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * (tapBurst.isStar ? 3.8 : 2.6) + 0.8;
        burstQueueRef.current.push({
          x: tapBurst.x,
          y: tapBurst.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed + 0.35,
          r: Math.random() * 2.1 + 0.8,
          life: 0,
          maxLife: Math.random() * 40 + 30,
        });
      }
    }
  }, [tapBurst]);

  useEffect(() => {
    if (burstSignal > 0 && burstSignal !== lastBurstRef.current) {
      lastBurstRef.current = burstSignal;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w * 0.5;
      const cy = h * 0.52;
      const count = w < 768 ? 55 : 90;

      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4.5 + 1.4;
        burstQueueRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          r: Math.random() * 2.4 + 1.0,
          life: 0,
          maxLife: Math.random() * 55 + 45,
        });
      }
    }
  }, [burstSignal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const isMobile = width < 768;
    const snowCount = isMobile ? 42 : 76;
    const starCount = isMobile ? 55 : 105;

    const snowflakes: Snowflake[] = Array.from({ length: snowCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2.0 + 0.7,
      vy: Math.random() * 0.62 + 0.22,
      vx: (Math.random() - 0.5) * 0.3,
      alpha: Math.random() * 0.5 + 0.2,
      phase: Math.random() * Math.PI * 2,
    }));

    const stars: Star[] = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.8 + 0.6,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.03 + 0.012,
      gold: Math.random() > 0.42,
    }));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const p = scrollProgressRef.current;

      // Snow fades gently as we enter the galaxy (0.42 -> 0.56)
      const snowVisibility = p < 0.42 ? 1 : Math.max(0.18, 1 - (p - 0.42) / 0.22);
      // Stars intensify from gift opening into galaxy & closing
      const starVisibility =
        p < 0.25 ? 0.35 : Math.min(1, 0.35 + ((p - 0.25) / 0.3) * 0.65);

      // 1. Twinkling stars & golden stardust
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        if (!prefersReducedMotion) {
          s.phase += s.speed;
          s.y -= 0.08;
          if (s.y < -4) s.y = height + 4;
        }
        const twinkle = 0.35 + ((Math.sin(s.phase) + 1) * 0.5) * 0.65;
        const alpha = twinkle * starVisibility * (s.gold ? 0.85 : 0.65);

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.gold
          ? `rgba(230, 209, 141, ${alpha})`
          : `rgba(220, 232, 248, ${alpha})`;
        ctx.fill();
      }

      // 2. Gentle snowfall
      for (let i = 0; i < snowflakes.length; i++) {
        const f = snowflakes[i];
        if (!prefersReducedMotion) {
          f.phase += 0.012;
          f.y += f.vy;
          f.x += f.vx + Math.sin(f.phase) * 0.2;
          if (f.y > height + 8) {
            f.y = -8;
            f.x = Math.random() * width;
          }
          if (f.x > width + 8) f.x = -8;
          if (f.x < -8) f.x = width + 8;
        }

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(248, 244, 234, ${f.alpha * snowVisibility})`;
        ctx.fill();
      }

      // 3. Golden burst particles on gift open
      const bursts = burstQueueRef.current;
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.life += 1;
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= 0.975;
        b.vy = b.vy * 0.975 + 0.03;

        const progressRatio = b.life / b.maxLife;
        const alpha = Math.max(0, 1 - progressRatio);
        if (alpha <= 0.01) {
          bursts.splice(i, 1);
          continue;
        }

        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r * 3);
        grad.addColorStop(0, `rgba(248, 244, 234, ${alpha})`);
        grad.addColorStop(0.4, `rgba(230, 209, 141, ${alpha * 0.75})`);
        grad.addColorStop(1, 'rgba(185, 155, 89, 0)');

        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * 3, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [scrollProgressRef]);

  return <canvas ref={canvasRef} className="starlight-canvas" aria-hidden="true" />;
}
