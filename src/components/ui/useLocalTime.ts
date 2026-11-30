import { useEffect, useState } from 'react';
import { TIME_ZONE } from '@/lib/site';

/**
 * Zeeshan's local time ("6:30 PM"), updated every 30 seconds. Null until the page has mounted,
 * so the pre-rendered HTML never carries a stale time.
 */
export function useLocalTime(): string | null {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: TIME_ZONE });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}
