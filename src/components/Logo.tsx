/**
 * qblogs logo: a "q" letterform inside a speech-bubble, drawn in currentColor
 * (q knocked out in the page background color) so it adapts to any theme.
 */
export default function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      role="img"
      aria-label="qblogs logo"
    >
      {/* speech bubble */}
      <path
        fill="currentColor"
        d="M16 2.5C8.8 2.5 3 7.6 3 13.9c0 3.5 1.9 6.6 4.9 8.7-.2 1.6-1 3.4-2.4 4.9-.3.4 0 1 .5 1 3.1-.1 6-1.3 7.9-2.7.7.1 1.4.1 2.1.1 7.2 0 13-5.1 13-11.4S23.2 2.5 16 2.5Z"
      />
      {/* the "q": ring + stem, knocked out with the background color */}
      <circle cx="14.2" cy="13.4" r="4.6" stroke="var(--bg)" strokeWidth="2.4" fill="none" />
      <rect x="17.2" y="9.2" width="2.4" height="9.6" rx="1.2" fill="var(--bg)" />
    </svg>
  );
}
