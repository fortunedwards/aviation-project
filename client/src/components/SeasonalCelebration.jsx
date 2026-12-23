import { useEffect, useMemo, useState } from 'react';
import { Gift, Sparkles, X } from 'lucide-react';

const isHolidaySeason = (date) =>
  (date.getMonth() === 11 && date.getDate() >= 1) ||
  (date.getMonth() === 0 && date.getDate() <= 6);

const getSeasonKey = (date) =>
  `aeroconsult-holiday-greeting-${date.getMonth() === 0 ? date.getFullYear() - 1 : date.getFullYear()}`;

function SeasonalCelebration() {
  const snowflakes = useMemo(() => Array.from({ length: 22 }, (_, index) => ({
    id: index,
    left: `${(index * 43 + 9) % 100}%`,
    delay: `${(index * 1.7) % 13}s`,
    duration: `${13 + ((index * 7) % 12)}s`,
    size: `${8 + ((index * 3) % 8)}px`,
    opacity: 0.25 + ((index * 11) % 35) / 100,
  })), []);
  const [active, setActive] = useState(false);
  const [greetingOpen, setGreetingOpen] = useState(false);

  useEffect(() => {
    const today = new Date();
    if (!isHolidaySeason(today)) return;

    setActive(true);
    try {
      setGreetingOpen(window.localStorage.getItem(getSeasonKey(today)) !== 'dismissed');
    } catch {
      setGreetingOpen(true);
    }
  }, []);

  const dismissGreeting = () => {
    setGreetingOpen(false);
    try {
      window.localStorage.setItem(getSeasonKey(new Date()), 'dismissed');
    } catch {
      // The greeting still dismisses for the current visit when storage is unavailable.
    }
  };

  if (!active) return null;

  return (
    <>
      <div className="holiday-snow-layer" aria-hidden="true">
        {snowflakes.map((flake) => (
          <span
            key={flake.id}
            className="holiday-snowflake"
            style={{
              left: flake.left,
              animationDelay: flake.delay,
              animationDuration: flake.duration,
              fontSize: flake.size,
              opacity: flake.opacity,
            }}
          >
            {flake.id % 3 === 0 ? '✳' : '•'}
          </span>
        ))}
      </div>

      {greetingOpen && (
        <aside className="holiday-greeting" role="status" aria-label="Holiday greeting">
          <div className="holiday-greeting-icon"><Gift size={19} strokeWidth={1.8} /></div>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#9fd7ff]">
              <Sparkles size={12} /> Season’s greetings
            </p>
            <p className="mt-1 text-sm font-semibold leading-5 text-white">Wishing you a joyful holiday season.</p>
            <p className="mt-1 text-xs leading-5 text-white/65">Warm wishes from everyone at Aeroconsult Ltd.</p>
          </div>
          <button type="button" onClick={dismissGreeting} aria-label="Dismiss holiday greeting" className="holiday-greeting-close">
            <X size={16} />
          </button>
        </aside>
      )}
    </>
  );
}

export default SeasonalCelebration;
