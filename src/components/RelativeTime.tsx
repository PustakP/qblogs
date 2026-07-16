"use client";

import { useEffect, useState } from "react";
import { formatAbsolute, formatRelative } from "@/lib/time";

/**
 * Ticking relative timestamp ("now", "5m", "3h", "2d"), refreshed every 30s.
 * Renders an absolute date until mounted so SSR and hydration match.
 */
export default function RelativeTime({ iso }: { iso: string }) {
  const [label, setLabel] = useState<string>(() => formatAbsolute(iso));

  useEffect(() => {
    setLabel(formatRelative(iso));
    const timer = setInterval(() => setLabel(formatRelative(iso)), 30_000);
    return () => clearInterval(timer);
  }, [iso]);

  return (
    <time
      dateTime={iso}
      title={new Date(iso).toLocaleString()}
      className="text-text-secondary"
    >
      {label}
    </time>
  );
}
