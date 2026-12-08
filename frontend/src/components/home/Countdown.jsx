import { useEffect, useState } from 'react';

// Time left until Sunday 23:59:59 this week, so the "deal of the week" never shows an expired date.
function endOfWeek(now) {
  const end = new Date(now);
  end.setDate(end.getDate() + ((7 - end.getDay()) % 7));
  end.setHours(23, 59, 59, 999);
  return end;
}

function partsUntil(end, now) {
  const seconds = Math.max(0, Math.floor((end - now) / 1000));
  return [['Days', Math.floor(seconds / 86400)], ['Hours', Math.floor(seconds / 3600) % 24], ['Minutes', Math.floor(seconds / 60) % 60], ['Seconds', seconds % 60]];
}

export default function Countdown() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="flex justify-center gap-2" role="timer" aria-label="Time left in this week’s deal">
      {partsUntil(endOfWeek(now), now).map(([label, value]) => (
        <div key={label} className="w-14 rounded-md bg-brand py-1.5 text-center text-white">
          <span className="block text-lg leading-tight font-semibold tabular-nums">{String(value).padStart(2, '0')}</span>
          <span className="text-[10px]">{label}</span>
        </div>
      ))}
    </div>
  );
}
