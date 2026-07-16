"use client";

import React from "react";

/**
 * Plain-text renderer: preserves line breaks and auto-links URLs.
 * No rich text by design.
 */
const URL_RE = /(https?:\/\/[^\s<>"']+)/g;

export default function Linkify({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const parts = text.split(URL_RE);
  return (
    <p className={`whitespace-pre-wrap break-words ${className ?? ""}`}>
      {parts.map((part, i) =>
        URL_RE.test(part) ? (
          <a
            key={i}
            href={part}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="text-accent hover:underline"
            onClick={(e) => e.stopPropagation()}
          >
            {part}
          </a>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </p>
  );
}
