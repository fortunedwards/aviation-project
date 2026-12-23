import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
const isHolidaySeason = (date) =>
  (date.getMonth() === 11 && date.getDate() >= 1) ||
  (date.getMonth() === 0 && date.getDate() <= 6);

function SeasonalCelebration() {
  const { pathname } = useLocation();
  const supportedPage = ['/', '/about', '/training-calendar', '/courses'].includes(pathname);
  const fallingDecorations = useMemo(() => Array.from({ length: 42 }, (_, index) => {
    const type = index % 6 === 0 ? 'tree' : index % 6 === 1 ? 'bell' : index % 6 === 2 ? 'hat' : index % 6 === 3 ? 'gift' : 'snow';
    return {
      id: index,
      left: `${(index * 43 + 9) % 100}%`,
      delay: `${(index * 1.25) % 10}s`,
      duration: type === 'snow' ? `${12 + ((index * 7) % 13)}s` : '25s',
      size: type === 'snow' ? `${8 + ((index * 5) % 9)}px` : `${9 + ((index * 5) % 6)}px`,
      opacity: type === 'snow' ? 0.7 + ((index * 7) % 25) / 100 : 0.92,
      type,
      symbol: type === 'tree' ? '\u{1F384}' : type === 'bell' ? '\u{1F514}' : type === 'hat' ? '\u{1F385}' : type === 'gift' ? '\u{1F381}' : '\u2744\uFE0E',
    };
  }), []);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const today = new Date();
    if (!isHolidaySeason(today)) return;

    setActive(true);
  }, []);

  if (!active || !supportedPage) return null;

  return (
    <div className="holiday-snow-layer" aria-hidden="true">
      {fallingDecorations.map((item) => (
        <span
          key={item.id}
          className={`holiday-falling-item holiday-${item.type}${item.type !== 'snow' ? ' holiday-cycle-item' : ''}`}
          style={{
            left: item.left,
            animationDelay: item.delay,
            animationDuration: item.duration,
            fontSize: item.size,
            opacity: item.opacity,
          }}
        >
          {item.symbol}
        </span>
      ))}
    </div>
  );
}

export default SeasonalCelebration;
