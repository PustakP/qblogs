/**
 * Colored circle avatar with an initial letter. If `src` is an http(s) URL it
 * renders the image (owner avatar from siteConfig); a short `src` (emoji) is
 * rendered as the glyph inside the colored circle.
 */
export default function Avatar({
  name,
  color = "#71767b",
  src,
  size = 40,
}: {
  name: string;
  color?: string | null;
  src?: string | null;
  size?: number;
}) {
  const initial = (name?.trim()?.[0] ?? "?").toUpperCase();

  if (src && /^https?:\/\//.test(src)) {
    // Plain <img> keeps this zero-config — no next/image domain allowlist
    // needed for a self-hosted project with an arbitrary avatar URL.
    // eslint-disable-next-line @next/next/no-img-element
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={name}
        width={size}
        height={size}
        className="shrink-0 rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }

  const isEmoji = !!src && Array.from(src).length <= 2;

  return (
    <div
      aria-hidden
      className="flex shrink-0 select-none items-center justify-center rounded-full font-bold text-white"
      style={{
        width: size,
        height: size,
        backgroundColor: color ?? "#71767b",
        fontSize: Math.round(size * 0.45),
      }}
    >
      {isEmoji ? src : initial}
    </div>
  );
}
