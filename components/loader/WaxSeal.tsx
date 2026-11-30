import React, { useId } from 'react';

/*
  Code-drawn wax seal for the envelope (no image file needed).
  Dusty-rose wax with an irregular poured edge, a pressed inner disc, a ring of
  sun rays (the lantern-light motif) and the celebrant's monogram stamped in gold.
  Colors come from the envelope tokens (envelope-invite.css) with fallbacks.
*/

// Irregular poured-wax outline in a 100×100 box (deterministic so SSR and client match)
const WAX_EDGE = (() => {
  const points: string[] = [];
  const steps = 96;
  for (let i = 0; i < steps; i += 1) {
    const t = (i / steps) * Math.PI * 2;
    const r =
      46.5 +
      1.9 * Math.sin(7 * t) +
      1.2 * Math.sin(13 * t + 1.1) +
      0.7 * Math.sin(23 * t + 0.4);
    points.push(`${(50 + r * Math.cos(t)).toFixed(2)},${(50 + r * Math.sin(t)).toFixed(2)}`);
  }
  return `M${points.join('L')}Z`;
})();

// Alternating long / short rays between the stamp ring and the monogram
const RAYS = Array.from({ length: 24 }, (_, i) => {
  const t = (i / 24) * Math.PI * 2 - Math.PI / 2;
  const long = i % 2 === 0;
  const inner = 25.5;
  const outer = long ? 31.5 : 29;
  const half = long ? 0.07 : 0.05;
  const p = (radius: number, angle: number) =>
    `${(50 + radius * Math.cos(angle)).toFixed(2)},${(50 + radius * Math.sin(angle)).toFixed(2)}`;
  return `M${p(inner, t - half)}L${p(outer, t)}L${p(inner, t + half)}Z`;
});

interface WaxSealProps {
  /** One or two letters stamped in the middle */
  monogram: string;
  /** Font class for the monogram (e.g. the serif used on the letter) */
  fontClassName?: string;
  className?: string;
}

export function WaxSeal({ monogram, fontClassName = '', className = '' }: WaxSealProps) {
  const uid = useId().replace(/:/g, '');
  const id = (name: string) => `seal-${name}-${uid}`;
  const letter = monogram.trim().slice(0, 2).toUpperCase();
  const fontSize = letter.length > 1 ? 24 : 32;

  return (
    <svg
      className={`env-wax-seal ${className}`.trim()}
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* Wax body: lit from the top-left */}
        <radialGradient id={id('wax')} cx="36%" cy="30%" r="78%">
          <stop offset="0" stopColor="var(--env-seal-light, #E9B9B5)" />
          <stop offset="0.45" stopColor="var(--env-seal-mid, #B97E7E)" />
          <stop offset="1" stopColor="var(--env-seal-deep, #6E4446)" />
        </radialGradient>
        {/* Pressed disc: darker in the top-left where the stamp sank deepest */}
        <radialGradient id={id('disc')} cx="64%" cy="70%" r="80%">
          <stop offset="0" stopColor="var(--env-seal-mid, #B97E7E)" />
          <stop offset="1" stopColor="var(--env-seal-deep, #6E4446)" />
        </radialGradient>
        {/* Gold foil for the ring, rays and monogram */}
        <linearGradient id={id('gold')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FBEFD2" />
          <stop offset="0.4" stopColor="var(--env-seal-gold, #D9B66E)" />
          <stop offset="0.7" stopColor="#B8914A" />
          <stop offset="1" stopColor="#F2DFB8" />
        </linearGradient>
        <radialGradient id={id('gloss')} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Poured wax */}
      <path d={WAX_EDGE} fill={`url(#${id('wax')})`} />
      {/* Rolled rim highlight */}
      <path
        d={WAX_EDGE}
        fill="none"
        stroke="#fff"
        strokeOpacity="0.22"
        strokeWidth="1.2"
        transform="translate(-0.6 -0.6)"
      />

      {/* Stamp impression */}
      <circle cx="50" cy="50" r="36.5" fill={`url(#${id('disc')})`} />
      <circle cx="50" cy="50" r="36.5" fill="none" stroke="#000" strokeOpacity="0.22" strokeWidth="1.6" />
      <circle cx="50.5" cy="50.6" r="36.6" fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="0.7" />

      {/* Gold ring + sun rays */}
      <circle cx="50" cy="50" r="33.5" fill="none" stroke={`url(#${id('gold')})`} strokeWidth="1.1" />
      <circle cx="50" cy="50" r="23.6" fill="none" stroke={`url(#${id('gold')})`} strokeWidth="0.6" strokeOpacity="0.85" />
      <g fill={`url(#${id('gold')})`} opacity="0.92">
        {RAYS.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>

      {/* Monogram: debossed shadow, highlight, then gold foil */}
      <g
        className={fontClassName}
        fontSize={fontSize}
        textAnchor="middle"
        dominantBaseline="central"
        style={{ letterSpacing: letter.length > 1 ? '-0.04em' : 0 }}
      >
        <text x="50.7" y="51.6" fill="#000" fillOpacity="0.35">
          {letter}
        </text>
        <text x="49.6" y="50.4" fill="#fff" fillOpacity="0.25">
          {letter}
        </text>
        <text x="50" y="51" fill={`url(#${id('gold')})`}>
          {letter}
        </text>
      </g>

      {/* Soft gloss on the wax */}
      <ellipse cx="34" cy="26" rx="16" ry="8" fill={`url(#${id('gloss')})`} transform="rotate(-28 34 26)" />
    </svg>
  );
}
