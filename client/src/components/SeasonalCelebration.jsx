import { useEffect, useMemo, useState } from 'react';
import { Bell, Gift, TreePine } from 'lucide-react';

const isHolidaySeason = (date) =>
  (date.getMonth() === 11 && date.getDate() >= 1) ||
  (date.getMonth() === 0 && date.getDate() <= 6);

function SeasonalCelebration() {
  const fallingDecorations = useMemo(() => Array.from({ length: 34 }, (_, index) => ({
    id: index,
    left: `${(index * 43 + 9) % 100}%`,
    delay: `${(index * 1.7) % 13}s`,
    duration: `${12 + ((index * 7) % 13)}s`,
    size: `${12 + ((index * 5) % 15)}px`,
    opacity: 0.68 + ((index * 7) % 30) / 100,
    type: index % 6 === 0 ? 'tree' : index % 6 === 1 ? 'bell' : index % 6 === 2 ? 'hat' : index % 6 === 3 ? 'gift' : 'snow',
  })), []);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const today = new Date();
    if (!isHolidaySeason(today)) return;

    setActive(true);
  }, []);

  if (!active) return null;

  return (
    <div className="holiday-snow-layer" aria-hidden="true">
      {fallingDecorations.map((item) => (
        <span
          key={item.id}
          className={`holiday-falling-item holiday-${item.type}`}
          style={{
            left: item.left,
            animationDelay: item.delay,
            animationDuration: item.duration,
            fontSize: item.size,
            opacity: item.opacity,
          }}
        >
          {item.type === 'tree' ? <TreePine size="1em" strokeWidth={1.8} /> : null}
          {item.type === 'bell' ? <Bell size="1em" strokeWidth={1.8} /> : null}
          {item.type === 'gift' ? <Gift size="1em" strokeWidth={1.8} /> : null}
          {item.type === 'hat' ? (
            <svg viewBox="0 0 32 32" width="1em" height="1em" fill="none" aria-hidden="true">
              <path d="M6 23.7c1.3-1.2 2.9-1.8 4.8-1.8 4.2 0 6.5-3.2 8.2-8.9.8-2.7 2.6-5.1 5.5-6.4-1.3 6.4.4 11.3 4.2 15.4l-2.1 4.1H8.1L6 23.7Z" fill="#d84b55" />
              <path d="M5.2 22.3c5.4-2.8 12.7.7 21.8-1.4l3.2 4.3c-8.4 3.1-16.3-1.4-23.8 1.7l-1.2-4.6Z" fill="#fff" />
              <circle cx="24.7" cy="6.3" r="3.1" fill="#fff" />
            </svg>
          ) : null}
          {item.type === 'snow' ? '\u2744\uFE0E' : null}
        </span>
      ))}
    </div>
  );
}

export default SeasonalCelebration;
