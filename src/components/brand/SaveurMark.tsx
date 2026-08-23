/**
 * The Saveur mark — a cloche (restaurant serving dome) with its handle.
 *
 * Drawn with bold, closed shapes so it stays legible at 16px. The previous
 * version used a thin handle stub that collapsed into a keyhole shape at
 * favicon sizes; the handle is now a solid disc that reads cleanly.
 *
 * Single source of truth for the logo across header, footer, splash,
 * favicon and app icons, so the brand never drifts between surfaces.
 */

/** Just the glyph. Inherits `currentColor`, so it works on any background. */
export function SaveurGlyph({ size = 20, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="currentColor"
    >
      {/* handle — a solid disc, survives down to 16px */}
      <circle cx="12" cy="4.6" r="1.9" />
      {/* dome */}
      <path d="M12 7.2c-4.3 0-7.8 3.2-8.2 7.3h16.4c-.4-4.1-3.9-7.3-8.2-7.3Z" />
      {/* plate */}
      <rect x="2" y="16.1" width="20" height="2.9" rx="1.45" />
    </svg>
  );
}

/** The glyph inside its gold tile — the app-icon lockup. */
export function SaveurMark({ size = 36, className = '' }: { size?: number; className?: string }) {
  return (
    <span
      className={`grid place-items-center rounded-xl bg-clay-500 text-ink shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <SaveurGlyph size={Math.round(size * 0.6)} />
    </span>
  );
}

/** Mark + wordmark, used in the header and footer. */
export function SaveurLockup({ size = 36, className = '' }: { size?: number; className?: string }) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <SaveurMark size={size} />
      <span
        className="font-display font-700 tracking-[-0.02em] leading-none"
        style={{ fontSize: Math.round(size * 0.66) }}
      >
        Saveur
      </span>
    </span>
  );
}
