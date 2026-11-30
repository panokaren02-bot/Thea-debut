'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { useReducedMotion } from 'motion/react';
import {
  LOADING_BG_PHOTOS,
  MOBILE_BACKGROUND_PHOTOS,
} from '@/lib/loading-bg-photos';
import './loading-screen.css';

export { LOADING_BG_PHOTOS };

export const MOBILE_BG_PHOTOS = MOBILE_BACKGROUND_PHOTOS;

const MARQUEE_SAMPLE_SIZE = 36;
const MARQUEE_ROWS = 3;

function pickRandomPhotos(photos: readonly string[], count: number) {
  const next = [...photos];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next.slice(0, Math.min(count, next.length));
}

// Deals photos round-robin into rows so neighbouring rows never show the same shot side by side
function splitMarqueeRows(photos: readonly string[], rows: number) {
  const out: string[][] = Array.from({ length: rows }, () => []);
  photos.forEach((src, index) => out[index % rows].push(src));
  return out;
}

// Few photos: every row shows all of them, rotated so the rows don't line up
function rotateRows(photos: readonly string[], rows: number) {
  return Array.from({ length: rows }, (_, r) => {
    const shift = Math.round((r * photos.length) / rows);
    const rotated = [...photos.slice(shift), ...photos.slice(0, shift)];
    return r % 2 === 1 ? rotated.reverse() : rotated;
  });
}

function MarqueeRow({
  photos,
  copies,
  direction,
  eagerCount,
}: {
  photos: readonly string[];
  copies: number;
  direction: 'left' | 'right';
  eagerCount: number;
}) {
  return (
    <div className={`loading-screen__marquee-row loading-screen__marquee-row--${direction}`}>
      <div className="loading-screen__slide-track">
        {Array.from({ length: copies }, (_, copy) => (
          <div key={copy} className="loading-screen__slide-strip">
            {photos.map((src, index) => {
              const eager = copy === 0 && index < eagerCount;
              return (
                <div key={`${copy}-${src}`} className="loading-screen__slide-photo">
                  <Image
                    src={src}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 24vh, 48vw"
                    quality={60}
                    priority={eager}
                    draggable={false}
                    decoding="async"
                    fetchPriority={copy === 0 && index < 2 ? 'high' : 'low'}
                    className="object-cover"
                  />
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export function PhotoMarquee({
  photos,
  copies,
  variant,
  shuffle = true,
}: {
  photos: readonly string[];
  copies: number;
  variant: 'mobile' | 'desktop' | 'loader';
  shuffle?: boolean;
}) {
  const compact = !shuffle || photos.length <= 5;
  const [selected, setSelected] = useState(() =>
    compact ? [...photos] : photos.slice(0, MARQUEE_SAMPLE_SIZE),
  );

  useEffect(() => {
    if (compact) {
      setSelected([...photos]);
      return;
    }
    setSelected(pickRandomPhotos(photos, MARQUEE_SAMPLE_SIZE));
  }, [photos, compact]);

  const rows = compact
    ? rotateRows(selected, MARQUEE_ROWS)
    : splitMarqueeRows(selected, MARQUEE_ROWS);
  const eagerCount = compact ? selected.length : 3;

  return (
    <div className={`loading-screen__marquee loading-screen__marquee--${variant}`}>
      {rows.map((row, i) => (
        <MarqueeRow
          key={i}
          photos={row}
          copies={copies}
          direction={i % 2 === 0 ? 'left' : 'right'}
          eagerCount={eagerCount}
        />
      ))}
    </div>
  );
}

/** Fixed photo marquee + veil — continuity from loading screen (photos display only). */
export function InvitePhotoBackdrop({
  className = '',
  photos,
}: {
  className?: string;
  photos?: readonly string[];
}) {
  const reduceMotion = useReducedMotion();
  const copies = reduceMotion ? 1 : 2;
  const resolved =
    photos && photos.length > 0
      ? photos
      : LOADING_BG_PHOTOS.length > 0
        ? LOADING_BG_PHOTOS
        : MOBILE_BG_PHOTOS;

  if (resolved.length === 0) return null;

  return (
    <div className={`invite-photo-backdrop ${className}`.trim()} aria-hidden="true">
      <PhotoMarquee photos={resolved} copies={copies} variant="mobile" />
      <div className="loading-screen__backdrop-veil" />
    </div>
  );
}
