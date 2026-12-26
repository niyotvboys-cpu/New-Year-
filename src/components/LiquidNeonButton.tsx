import {
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';

export type LiquidNeonVariant =
  | 'gold'
  | 'neon'
  | 'emerald'
  | 'blue'
  | 'instagram'
  | 'ghost';

interface RippleItem {
  id: number;
  x: number;
  y: number;
}

interface SharedProps {
  variant?: LiquidNeonVariant;
  particles?: boolean;
  children: ReactNode;
  className?: string;
}

const PARTICLE_DOTS = [
  { top: '-5px', left: '14%', color: '#facc15', delay: '0s' },
  { top: '-4px', right: '18%', color: '#22d3ee', delay: '0.8s' },
  { bottom: '-5px', left: '26%', color: '#a855f7', delay: '1.4s' },
  { bottom: '-4px', right: '14%', color: '#60a5fa', delay: '2.1s' },
];

function useLiquidInteraction() {
  const [magnetic, setMagnetic] = useState({ x: 0, y: 0, hovered: false });
  const [ripples, setRipples] = useState<RippleItem[]>([]);
  const [flashKey, setFlashKey] = useState(0);
  const [bouncing, setBouncing] = useState(false);
  const rippleCounterRef = useRef(0);
  const bounceTimerRef = useRef<number | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    setMagnetic({
      x: Number((relX * 7).toFixed(2)),
      y: Number((relY * 5).toFixed(2)),
      hovered: true,
    });
  };

  const handlePointerLeave = () => {
    setMagnetic({ x: 0, y: 0, hovered: false });
  };

  const triggerClickEffects = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX ? e.clientX - rect.left : rect.width * 0.5;
    const y = e.clientY ? e.clientY - rect.top : rect.height * 0.5;

    rippleCounterRef.current += 1;
    const id = rippleCounterRef.current;
    setRipples((prev) => [...prev.slice(-3), { id, x, y }]);
    setFlashKey((k) => k + 1);
    setBouncing(true);

    if (bounceTimerRef.current !== null) {
      window.clearTimeout(bounceTimerRef.current);
    }
    bounceTimerRef.current = window.setTimeout(() => {
      setBouncing(false);
    }, 430);

    window.setTimeout(() => {
      setRipples((prev) => prev.filter((item) => item.id !== id));
    }, 650);
  };

  const transformStyle = magnetic.hovered
    ? `translate3d(${magnetic.x}px, ${magnetic.y}px, 0) scale(1.03)`
    : undefined;

  return {
    ripples,
    flashKey,
    bouncing,
    transformStyle,
    handlePointerMove,
    handlePointerLeave,
    triggerClickEffects,
  };
}

function LiquidLayers({
  ripples,
  flashKey,
  particles,
}: {
  ripples: RippleItem[];
  flashKey: number;
  particles?: boolean;
}) {
  return (
    <>
      <span aria-hidden="true" className="liquid-glass-surface">
        <span className="liquid-glass-fill" />
        <span className="liquid-glass-beam" />
        {flashKey > 0 && <span key={flashKey} className="liquid-neon-flash" />}
        {ripples.map((r) => (
          <span
            key={r.id}
            className="liquid-click-ripple"
            style={{ left: `${r.x}px`, top: `${r.y}px` }}
          />
        ))}
      </span>

      {particles &&
        PARTICLE_DOTS.map((dot, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            className="liquid-btn-particle"
            style={{
              top: dot.top,
              bottom: dot.bottom,
              left: dot.left,
              right: dot.right,
              backgroundColor: dot.color,
              boxShadow: `0 0 8px ${dot.color}`,
              animationDelay: dot.delay,
            }}
          />
        ))}
    </>
  );
}

export function LiquidNeonButton({
  variant = 'neon',
  particles = false,
  children,
  className = '',
  onClick,
  onPointerMove,
  onPointerLeave,
  style,
  ...rest
}: SharedProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  const {
    ripples,
    flashKey,
    bouncing,
    transformStyle,
    handlePointerMove,
    handlePointerLeave,
    triggerClickEffects,
  } = useLiquidInteraction();

  return (
    <button
      {...rest}
      onPointerMove={(e) => {
        handlePointerMove(e);
        onPointerMove?.(e);
      }}
      onPointerLeave={(e) => {
        handlePointerLeave();
        onPointerLeave?.(e);
      }}
      onClick={(e) => {
        triggerClickEffects(e);
        onClick?.(e);
      }}
      style={{
        ...style,
        transform: transformStyle ?? style?.transform,
      }}
      className={`liquid-glass-btn liquid-variant-${variant} ${
        bouncing ? 'is-bouncing' : ''
      } inline-flex items-center justify-center whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 disabled:cursor-not-allowed disabled:opacity-65 ${className}`}
    >
      <LiquidLayers ripples={ripples} flashKey={flashKey} particles={particles} />
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </button>
  );
}

export function LiquidNeonLink({
  variant = 'neon',
  particles = false,
  children,
  className = '',
  onClick,
  onPointerMove,
  onPointerLeave,
  style,
  ...rest
}: SharedProps & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const {
    ripples,
    flashKey,
    bouncing,
    transformStyle,
    handlePointerMove,
    handlePointerLeave,
    triggerClickEffects,
  } = useLiquidInteraction();

  return (
    <a
      {...rest}
      onPointerMove={(e) => {
        handlePointerMove(e);
        onPointerMove?.(e);
      }}
      onPointerLeave={(e) => {
        handlePointerLeave();
        onPointerLeave?.(e);
      }}
      onClick={(e) => {
        triggerClickEffects(e);
        onClick?.(e);
      }}
      style={{
        ...style,
        transform: transformStyle ?? style?.transform,
      }}
      className={`liquid-glass-btn liquid-variant-${variant} ${
        bouncing ? 'is-bouncing' : ''
      } inline-flex items-center justify-center whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${className}`}
    >
      <LiquidLayers ripples={ripples} flashKey={flashKey} particles={particles} />
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </a>
  );
}
