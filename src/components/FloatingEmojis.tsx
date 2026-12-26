import { useMemo } from 'react';

interface FloatingEmojisProps {
  active: boolean;
}

const CELEBRATION_EMOJIS = ['✨', '🎆', '🥂', '🎉', '🌟', '🎊', '💫'];

export function FloatingEmojis({ active }: FloatingEmojisProps) {
  const items = useMemo(() => {
    const count = active ? 14 : 6;
    return Array.from({ length: count }, (_, idx) => ({
      id: idx,
      emoji: CELEBRATION_EMOJIS[idx % CELEBRATION_EMOJIS.length],
      leftPercent: 6 + ((idx * 97) % 88),
      durationSeconds: 10 + (idx % 5) * 2.4,
      delaySeconds: -(idx * 1.4),
      sizeClass: idx % 3 === 0 ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl',
    }));
  }, [active]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden select-none"
    >
      {items.map((item) => (
        <span
          key={item.id}
          className={`animate-float-emoji absolute bottom-[-10vh] opacity-0 ${item.sizeClass}`}
          style={{
            left: `${item.leftPercent}%`,
            animationDuration: `${item.durationSeconds}s`,
            animationDelay: `${item.delaySeconds}s`,
          }}
        >
          {item.emoji}
        </span>
      ))}
    </div>
  );
}
