import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { celebrationAudio } from '../utils/celebrationAudio';

export interface FireworksCanvasHandle {
  launchGrandFinale: (onFirstExplosion?: () => void) => void;
  launchGiftBurst: () => void;
  launchRocketTo: (clientX: number, clientY: number) => void;
}

interface FireworksCanvasProps {
  celebrationActive: boolean;
  onSkyTap?: () => void;
}

interface Star {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  twinkleSpeed: number;
  phase: number;
  hue: number;
}

interface AmbientDust {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  gold: boolean;
}

type BurstStyle = 'chrysanthemum' | 'willow' | 'ring' | 'peony';

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  hue: number;
  secondaryHue: number;
  style: BurstStyle;
  trail: { x: number; y: number }[];
  isSyncLead?: boolean;
}

interface Spark {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  hue: number;
  saturation: number;
  lightness: number;
  alpha: number;
  decay: number;
  gravity: number;
  drag: number;
  size: number;
  twinkle: boolean;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  hue: number;
  alpha: number;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  wobble: number;
  wobbleSpeed: number;
  alpha: number;
}

const PALETTES: Array<{ primary: number; secondary: number; name: string }> = [
  { primary: 45, secondary: 36, name: 'gold' }, // Luxury Gold
  { primary: 215, secondary: 195, name: 'sapphire' }, // Royal Blue
  { primary: 278, secondary: 305, name: 'violet' }, // Imperial Purple
  { primary: 338, secondary: 42, name: 'roseGold' }, // Rose & Gold
  { primary: 162, secondary: 48, name: 'emeraldGold' }, // Emerald & Gold
  { primary: 25, secondary: 50, name: 'champagne' }, // Warm Champagne
];

const CONFETTI_COLORS = [
  '#FACC15',
  '#FDE68A',
  '#60A5FA',
  '#C084FC',
  '#F472B6',
  '#E2E8F0',
  '#F59E0B',
];

export const FireworksCanvas = forwardRef<FireworksCanvasHandle, FireworksCanvasProps>(
  function FireworksCanvas({ celebrationActive, onSkyTap }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const celebrationActiveRef = useRef(celebrationActive);
    celebrationActiveRef.current = celebrationActive;

    const syncCallbackRef = useRef<(() => void) | null>(null);
    const stateRef = useRef<{
      width: number;
      height: number;
      isMobile: boolean;
      reducedMotion: boolean;
      stars: Star[];
      dust: AmbientDust[];
      rockets: Rocket[];
      sparks: Spark[];
      shockwaves: Shockwave[];
      confetti: ConfettiPiece[];
      autoShowTimer: number;
    }>({
      width: 1200,
      height: 800,
      isMobile: false,
      reducedMotion: false,
      stars: [],
      dust: [],
      rockets: [],
      sparks: [],
      shockwaves: [],
      confetti: [],
      autoShowTimer: 0,
    });

    const spawnConfetti = (count: number, originYRatio = 0.25) => {
      const s = stateRef.current;
      if (s.reducedMotion) return;
      const cap = s.isMobile ? 85 : 170;
      for (let i = 0; i < count; i += 1) {
        if (s.confetti.length >= cap) break;
        s.confetti.push({
          x: Math.random() * s.width,
          y: -15 - Math.random() * (s.height * originYRatio),
          vx: (Math.random() - 0.5) * 2.2,
          vy: 1.5 + Math.random() * 2.4,
          width: 6 + Math.random() * 6,
          height: 3.5 + Math.random() * 4,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.16,
          wobble: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.04 + Math.random() * 0.06,
          alpha: 0.92,
        });
      }
    };

    const spawnRocket = (
      startX?: number,
      targetX?: number,
      targetY?: number,
      forcedPaletteIndex?: number,
      isSyncLead = false
    ) => {
      const s = stateRef.current;
      const w = s.width;
      const h = s.height;

      const sx = startX ?? w * (0.12 + Math.random() * 0.76);
      const tx = targetX ?? sx + (Math.random() - 0.5) * Math.min(220, w * 0.25);
      const ty = targetY ?? h * (0.14 + Math.random() * 0.34);

      const palette =
        forcedPaletteIndex !== undefined
          ? PALETTES[forcedPaletteIndex % PALETTES.length]
          : PALETTES[Math.floor(Math.random() * PALETTES.length)];

      const styles: BurstStyle[] = ['chrysanthemum', 'willow', 'ring', 'peony'];
      const style = styles[Math.floor(Math.random() * styles.length)];

      const dy = Math.max(120, h - ty);
      const flightFrames = 36 + Math.random() * 14;
      const gravity = 0.15;
      // vy solved approximately so rocket peaks near targetY
      const vy = -(dy / flightFrames + 0.5 * gravity * flightFrames);
      const vx = (tx - sx) / flightFrames;

      s.rockets.push({
        x: sx,
        y: h + 8,
        vx,
        vy,
        targetY: ty,
        hue: palette.primary,
        secondaryHue: palette.secondary,
        style,
        trail: [],
        isSyncLead,
      });

      if (celebrationActiveRef.current || isSyncLead) {
        celebrationAudio.playRocketLaunch();
      }
    };

    const explodeRocket = (rocket: Rocket) => {
      const s = stateRef.current;
      const maxSparks = s.isMobile ? 420 : 950;
      const baseCount = s.isMobile ? 54 : 92;

      s.shockwaves.push({
        x: rocket.x,
        y: rocket.y,
        radius: 4,
        maxRadius: s.isMobile ? 90 : 145,
        hue: rocket.hue,
        alpha: 0.55,
      });

      celebrationAudio.playFireworkBurst(
        rocket.isSyncLead ? 1.05 : 0.78,
        rocket.style
      );

      if (rocket.isSyncLead && syncCallbackRef.current) {
        const cb = syncCallbackRef.current;
        syncCallbackRef.current = null;
        cb();
        spawnConfetti(s.isMobile ? 48 : 95, 0.18);
      }

      const count = Math.min(baseCount, Math.max(24, maxSparks - s.sparks.length));

      for (let i = 0; i < count; i += 1) {
        let angle = Math.random() * Math.PI * 2;
        let speed = 1.6 + Math.random() * 5.8;
        let gravity = 0.065;
        let drag = 0.972;
        let decay = 0.012 + Math.random() * 0.012;
        let size = 1.8 + Math.random() * 1.8;
        let hue = Math.random() < 0.65 ? rocket.hue : rocket.secondaryHue;

        if (rocket.style === 'ring') {
          angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.08;
          speed = i % 3 === 0 ? 2.5 + Math.random() * 1.2 : 5.2 + Math.random() * 0.65;
          drag = 0.968;
          decay = 0.014 + Math.random() * 0.008;
        } else if (rocket.style === 'willow') {
          speed = 1.2 + Math.random() * 4.9;
          gravity = 0.095;
          drag = 0.962;
          decay = 0.0075 + Math.random() * 0.008;
          hue = 43 + (Math.random() - 0.5) * 12;
          size = 1.6 + Math.random() * 1.5;
        } else if (rocket.style === 'chrysanthemum') {
          speed = 2.4 + Math.random() * 5.6;
          drag = 0.976;
          decay = 0.01 + Math.random() * 0.01;
        }

        s.sparks.push({
          x: rocket.x,
          y: rocket.y,
          prevX: rocket.x,
          prevY: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          hue,
          saturation: 88 + Math.random() * 12,
          lightness: 58 + Math.random() * 22,
          alpha: 1,
          decay,
          gravity,
          drag,
          size,
          twinkle: Math.random() < 0.45,
        });
      }
    };

    useImperativeHandle(ref, () => ({
      launchGrandFinale(onFirstExplosion?: () => void) {
        const s = stateRef.current;
        if (onFirstExplosion) {
          syncCallbackRef.current = onFirstExplosion;
        }

        const w = s.width;
        const h = s.height;

        // Wave 1: 5 synchronized majestic rockets (lead center gold rocket triggers 3D 2027 reveal)
        const wave1Positions = [0.22, 0.38, 0.5, 0.62, 0.78];
        wave1Positions.forEach((ratio, idx) => {
          window.setTimeout(() => {
            spawnRocket(
              w * ratio,
              w * (ratio + (Math.random() - 0.5) * 0.06),
              h * (idx === 2 ? 0.22 : 0.26 + Math.random() * 0.12),
              idx === 2 ? 0 : idx,
              idx === 2
            );
          }, idx * 80);
        });

        // Wave 2: Flanking golden & purple-blue bursts
        window.setTimeout(() => {
          [0.16, 0.34, 0.66, 0.84].forEach((ratio, idx) => {
            window.setTimeout(() => {
              spawnRocket(
                w * ratio,
                w * ratio,
                h * (0.18 + Math.random() * 0.16),
                idx + 1,
                false
              );
            }, idx * 110);
          });
        }, 720);

        // Wave 3: Grand crescendo across the sky
        window.setTimeout(() => {
          [0.25, 0.45, 0.55, 0.75].forEach((ratio, idx) => {
            window.setTimeout(() => {
              spawnRocket(
                w * ratio,
                w * (ratio + (Math.random() - 0.5) * 0.08),
                h * (0.15 + Math.random() * 0.18),
                idx === 1 || idx === 2 ? 0 : idx + 2,
                false
              );
            }, idx * 95);
          });
          spawnConfetti(s.isMobile ? 42 : 85, 0.1);
        }, 1450);

        // Fallback trigger in case reducedMotion or fast resize prevents apex callback
        if (onFirstExplosion) {
          window.setTimeout(() => {
            if (syncCallbackRef.current) {
              const cb = syncCallbackRef.current;
              syncCallbackRef.current = null;
              cb();
              spawnConfetti(s.isMobile ? 35 : 70, 0.15);
            }
          }, 900);
        }
      },

      launchGiftBurst() {
        const s = stateRef.current;
        const w = s.width;
        const h = s.height;
        [0.3, 0.5, 0.7].forEach((ratio, idx) => {
          window.setTimeout(() => {
            spawnRocket(w * ratio, w * ratio, h * 0.25, idx === 1 ? 0 : 3, false);
          }, idx * 90);
        });
        spawnConfetti(s.isMobile ? 45 : 90, 0.12);
      },

      launchRocketTo(clientX: number, clientY: number) {
        const s = stateRef.current;
        const clampedY = Math.min(s.height * 0.62, Math.max(s.height * 0.1, clientY));
        const startX = s.width * 0.5 + (clientX - s.width * 0.5) * 0.45;
        spawnRocket(startX, clientX, clampedY);
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      stateRef.current.reducedMotion = motionQuery.matches;

      const initBackdrop = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const isMobile = w < 768;

        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        stateRef.current.width = w;
        stateRef.current.height = h;
        stateRef.current.isMobile = isMobile;

        const starCount = isMobile ? 95 : 190;
        stateRef.current.stars = Array.from({ length: starCount }, () => ({
          x: Math.random() * w,
          y: Math.random() * h * 0.88,
          radius: 0.5 + Math.random() * 1.6,
          alpha: 0.25 + Math.random() * 0.75,
          twinkleSpeed: 0.015 + Math.random() * 0.035,
          phase: Math.random() * Math.PI * 2,
          hue: Math.random() < 0.35 ? 44 : 215,
        }));

        const dustCount = isMobile ? 22 : 48;
        stateRef.current.dust = Array.from({ length: dustCount }, () => ({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.24,
          vy: -0.15 - Math.random() * 0.32,
          size: 1 + Math.random() * 2.2,
          alpha: 0.16 + Math.random() * 0.42,
          gold: Math.random() < 0.65,
        }));
      };

      initBackdrop();
      window.addEventListener('resize', initBackdrop);

      let animationId = 0;
      let frameTick = 0;

      const tick = () => {
        frameTick += 1;
        const s = stateRef.current;
        const { width: w, height: h } = s;

        // Soft fading trail clear for luminous rocket & spark streaks
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = celebrationActiveRef.current
          ? 'rgba(3, 5, 14, 0.21)'
          : 'rgba(3, 5, 14, 0.32)';
        ctx.fillRect(0, 0, w, h);

        // Draw twinkling stars
        for (let i = 0; i < s.stars.length; i += 1) {
          const star = s.stars[i];
          star.phase += star.twinkleSpeed;
          const twinkle = 0.45 + 0.55 * Math.sin(star.phase);
          const a = star.alpha * twinkle;
          ctx.fillStyle =
            star.hue === 44
              ? `rgba(253, 230, 138, ${a.toFixed(3)})`
              : `rgba(219, 234, 254, ${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
          ctx.fill();
        }

        // Draw floating luminous stardust
        for (let i = 0; i < s.dust.length; i += 1) {
          const p = s.dust[i];
          if (!s.reducedMotion) {
            p.x += p.vx;
            p.y += p.vy;
            if (p.y < -10) {
              p.y = h + 10;
              p.x = Math.random() * w;
            }
            if (p.x < -10) p.x = w + 10;
            if (p.x > w + 10) p.x = -10;
          }
          ctx.fillStyle = p.gold
            ? `rgba(251, 191, 36, ${p.alpha.toFixed(3)})`
            : `rgba(147, 197, 253, ${p.alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        // Ambient ongoing celebratory fireworks once launched
        if (celebrationActiveRef.current && !s.reducedMotion) {
          const interval = s.isMobile ? 64 : 42;
          if (frameTick % interval === 0 && s.rockets.length < 7) {
            spawnRocket();
            if (Math.random() < 0.35) {
              window.setTimeout(() => spawnRocket(), 140);
            }
          }
        }

        // Additive blending for fireworks luminescence
        ctx.globalCompositeOperation = 'lighter';

        // Update & draw ascending rockets with golden trails
        for (let i = s.rockets.length - 1; i >= 0; i -= 1) {
          const r = s.rockets[i];
          r.trail.push({ x: r.x, y: r.y });
          if (r.trail.length > 10) r.trail.shift();

          r.x += r.vx;
          r.y += r.vy;
          r.vy += 0.15;

          // Golden spark tail
          for (let t = 0; t < r.trail.length; t += 1) {
            const pt = r.trail[t];
            const ratio = (t + 1) / r.trail.length;
            ctx.fillStyle = `rgba(253, 212, 102, ${(ratio * 0.72).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 1.2 + ratio * 1.4, 0, Math.PI * 2);
            ctx.fill();
          }

          // Rocket head glow
          ctx.fillStyle = 'rgba(255, 248, 220, 0.96)';
          ctx.beginPath();
          ctx.arc(r.x, r.y, 2.8, 0, Math.PI * 2);
          ctx.fill();

          if (r.vy >= -0.4 || r.y <= r.targetY) {
            explodeRocket(r);
            s.rockets.splice(i, 1);
          }
        }

        // Update & draw shockwave rings
        for (let i = s.shockwaves.length - 1; i >= 0; i -= 1) {
          const sw = s.shockwaves[i];
          sw.radius += (sw.maxRadius - sw.radius) * 0.14;
          sw.alpha *= 0.9;
          ctx.strokeStyle = `hsla(${sw.hue}, 95%, 70%, ${sw.alpha.toFixed(3)})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
          ctx.stroke();

          if (sw.alpha < 0.025) {
            s.shockwaves.splice(i, 1);
          }
        }

        // Update & draw explosion sparks
        for (let i = s.sparks.length - 1; i >= 0; i -= 1) {
          const sp = s.sparks[i];
          sp.prevX = sp.x;
          sp.prevY = sp.y;
          sp.vx *= sp.drag;
          sp.vy *= sp.drag;
          sp.vy += sp.gravity;
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.alpha -= sp.decay;

          if (sp.alpha <= 0.02) {
            s.sparks.splice(i, 1);
            continue;
          }

          const flicker = sp.twinkle && Math.random() < 0.25 ? 0.35 : 1;
          const a = sp.alpha * flicker;

          ctx.strokeStyle = `hsla(${sp.hue}, ${sp.saturation}%, ${sp.lightness}%, ${a.toFixed(3)})`;
          ctx.lineWidth = sp.size;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(sp.prevX, sp.prevY);
          ctx.lineTo(sp.x, sp.y);
          ctx.stroke();
        }

        // Switch back to normal compositing for opaque metallic confetti ribbons
        ctx.globalCompositeOperation = 'source-over';
        for (let i = s.confetti.length - 1; i >= 0; i -= 1) {
          const c = s.confetti[i];
          c.wobble += c.wobbleSpeed;
          c.x += c.vx + Math.sin(c.wobble) * 0.9;
          c.y += c.vy;
          c.rotation += c.rotationSpeed;

          if (c.y > h + 20) {
            s.confetti.splice(i, 1);
            continue;
          }

          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.rotate(c.rotation);
          ctx.scale(1, Math.cos(c.wobble));
          ctx.globalAlpha = c.alpha;
          ctx.fillStyle = c.color;
          ctx.fillRect(-c.width * 0.5, -c.height * 0.5, c.width, c.height);
          ctx.restore();
        }

        animationId = window.requestAnimationFrame(tick);
      };

      animationId = window.requestAnimationFrame(tick);

      return () => {
        window.cancelAnimationFrame(animationId);
        window.removeEventListener('resize', initBackdrop);
      };
    }, []);

    const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
      const s = stateRef.current;
      const clampedY = Math.min(s.height * 0.62, Math.max(s.height * 0.1, e.clientY));
      const startX = s.width * 0.5 + (e.clientX - s.width * 0.5) * 0.45;
      spawnRocket(startX, e.clientX, clampedY);
      onSkyTap?.();
    };

    return (
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        aria-label="Interactive New Year 2027 fireworks sky"
        className="fixed inset-0 z-0 cursor-crosshair"
      />
    );
  }
);
