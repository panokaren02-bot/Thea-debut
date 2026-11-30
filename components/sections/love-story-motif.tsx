"use client"

import React, { useEffect, useId, useRef } from "react"
import { motion, useSpring, useTransform, type MotionValue } from "motion/react"

/* ==========================================================================
   My Story motif background (styles: love-story-red.css, "Motif background")
   - Gold sun-star lattice pattern, fixed on screen (no parallax), behind the content
   - Butterflies (above the content) that rest on the chapter photos, take off
     when you scroll or tap them, flutter around, then land again on a photo
     after a few random seconds
   Both layers are pinned to the viewport while the section scrolls.
   ========================================================================== */

type Variant = "royal" | "gold" | "lilac"

// Wing colors: inner glow → wing color → outer edge, dark border band, spots
const PALETTES: Record<Variant, { inner: string; mid: string; outer: string; band: string; spot: string }> = {
  royal: { inner: "#F3E8FF", mid: "#9B6FD1", outer: "#4A1C70", band: "#1E0B33", spot: "#E8C46A" },
  gold: { inner: "#FFF6DC", mid: "#D2A850", outer: "#8A5A1C", band: "#3A2208", spot: "#FFFFFF" },
  lilac: { inner: "#FFFFFF", mid: "#B98BE0", outer: "#5A2387", band: "#2D1048", spot: "#F7E7B0" },
}

// Up to 6 butterflies (4 on phones); size in px
const FLOCK: { variant: Variant; size: number }[] = [
  { variant: "royal", size: 46 },
  { variant: "gold", size: 36 },
  { variant: "lilac", size: 52 },
  { variant: "royal", size: 32 },
  { variant: "lilac", size: 40 },
  { variant: "gold", size: 44 },
]

function Wing({ uid, variant, side }: { uid: string; variant: Variant; side: "l" | "r" }) {
  const p = PALETTES[variant]
  const grad = `${uid}-${side}-g`
  const sheen = `${uid}-${side}-s`
  // Drawn as a right wing (body on the left edge); the left wing is mirrored in CSS
  const fore = "M1,44 C4,22 18,4 40,3 C48,3 50,12 47,21 C42,34 28,44 1,48 Z"
  const hind = "M1,51 C16,51 30,58 35,72 C38,84 32,96 23,95 C13,94 5,80 1,56 Z"
  return (
    <svg viewBox="0 0 50 100" className="ls-butterfly__svg" aria-hidden>
      <defs>
        <radialGradient id={grad} cx="0" cy="0.5" r="1" fx="0" fy="0.5">
          <stop offset="0%" stopColor={p.inner} />
          <stop offset="45%" stopColor={p.mid} />
          <stop offset="85%" stopColor={p.outer} />
        </radialGradient>
        <linearGradient id={sheen} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.45" />
          <stop offset="50%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Wings with a dark border band */}
      <path d={fore} fill={`url(#${grad})`} stroke={p.band} strokeWidth="2.2" strokeLinejoin="round" />
      <path d={hind} fill={`url(#${grad})`} stroke={p.band} strokeWidth="2.2" strokeLinejoin="round" />
      {/* Veins */}
      <path
        d="M1,46 L43,8 M1,46 L47,17 M1,46 L36,35 M1,46 L22,42 M1,53 L33,70 M1,53 L29,88 M1,53 L14,90"
        stroke={p.band}
        strokeOpacity="0.38"
        strokeWidth="0.6"
        fill="none"
      />
      {/* Spots along the edge */}
      <circle cx="40" cy="8" r="1.9" fill={p.spot} />
      <circle cx="45.5" cy="14" r="1.3" fill={p.spot} />
      <circle cx="34" cy="5.5" r="1.1" fill={p.spot} />
      <circle cx="30" cy="86" r="2.3" fill={p.spot} />
      <circle cx="34.5" cy="76" r="1.3" fill={p.spot} />
      {/* Soft iridescent sheen */}
      <path d={fore} fill={`url(#${sheen})`} />
    </svg>
  )
}

function ButterflyArt({ variant }: { variant: Variant }) {
  const uid = useId().replace(/:/g, "")
  return (
    <div className="ls-butterfly__tilt">
      <div className="ls-butterfly__wing ls-butterfly__wing--l">
        <Wing uid={uid} variant={variant} side="l" />
      </div>
      <div className="ls-butterfly__wing ls-butterfly__wing--r">
        <Wing uid={uid} variant={variant} side="r" />
      </div>
      <span className="ls-butterfly__body" />
    </div>
  )
}

// Elements butterflies can land on: chapter photo frames, plain cards, or anything marked
// data-perch (add data-perch to a photo wrapper in any section to make it a landing spot)
export const DEFAULT_PERCH_SELECTOR = ".story-pattern-frame, .story-plain-card, [data-perch]"

type Perch = { el: Element; spot: number; fx: number; fy: number; angle: number }

type Bug = {
  el: HTMLDivElement
  size: number
  state: "perched" | "flying" | "landing"
  perch: Perch | null
  x: number
  y: number
  vx: number
  vy: number
  tx: number
  ty: number
  retarget: number
  landIn: number // seconds of calm before heading back to a photo
  takeoffIn: number // tiny random reaction delay so they don't all lift at once
  angle: number
  phase: number
  flap: string
}

const rand = (min: number, max: number) => min + Math.random() * (max - min)
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

// Resting spots on the photo frame's edges and corners (fraction of width/height),
// so butterflies never sit on the face; each with a natural resting angle
const PERCH_SPOTS = [
  { fx: 0.05, fy: 0.04, angle: -35 }, // top-left corner
  { fx: 0.95, fy: 0.05, angle: 35 }, // top-right corner
  { fx: 0.03, fy: 0.62, angle: -80 }, // left edge
  { fx: 0.97, fy: 0.7, angle: 80 }, // right edge
  { fx: 0.12, fy: 0.97, angle: -150 }, // bottom-left
  { fx: 0.88, fy: 0.96, angle: 150 }, // bottom-right
  { fx: 0.5, fy: 0.02, angle: rand(-12, 12) }, // top edge, centered
] as const

// An element can limit its spots with data-perch-spots="2,3,4,5,6" (indexes into PERCH_SPOTS),
// e.g. an arch-topped card has no top corners to sit on
const allowedSpots = (el: Element) => {
  const raw = el.getAttribute("data-perch-spots")
  const list = raw
    ? raw.split(",").map(Number).filter((i) => Number.isInteger(i) && i >= 0 && i < PERCH_SPOTS.length)
    : []
  return list.length ? list : PERCH_SPOTS.map((_, i) => i)
}

const makePerch = (el: Element, taken: number[] = []): Perch => {
  const all = allowedSpots(el)
  const free = all.filter((i) => !taken.includes(i))
  const pool = free.length ? free : all
  const spot = pool[Math.floor(Math.random() * pool.length)]
  const base = PERCH_SPOTS[spot]
  return {
    el,
    spot,
    fx: base.fx + rand(-0.03, 0.03),
    fy: base.fy + rand(-0.03, 0.03),
    angle: base.angle + rand(-12, 12),
  }
}

function setState(b: Bug, state: Bug["state"]) {
  b.state = state
  b.el.dataset.state = state
}

function useButterflyFlight(
  layerRef: React.RefObject<HTMLDivElement | null>,
  rootRef: React.RefObject<HTMLElement | null>,
  bugRefs: React.MutableRefObject<(HTMLDivElement | null)[]>,
  enabled: boolean,
  perchSelector: string,
) {
  useEffect(() => {
    const layer = layerRef.current
    const root = rootRef.current
    if (!enabled || !layer || !root) return

    // The layer covers the whole section and scrolls with the page, so all positions are in
    // section coordinates: a butterfly on a photo stays exactly on it while you scroll.
    let w = layer.clientWidth
    let h = layer.clientHeight // full section height
    const view = () => {
      const top = -layer.getBoundingClientRect().top
      return { top, height: window.innerHeight }
    }
    const count = w < 640 ? 4 : FLOCK.length
    // Only perches that are rendered and not scrolled sideways out of view
    // (e.g. hidden desktop grid on phones, or carousel cards swiped away)
    const perches = () =>
      Array.from(root.querySelectorAll(perchSelector)).filter((el) => {
        const r = el.getBoundingClientRect()
        return r.width > 0 && r.right > 20 && r.left < window.innerWidth - 20
      })

    // Start every butterfly resting on a photo, spread through the story
    const initial = perches()
    const bugs: Bug[] = []
    bugRefs.current.forEach((el, i) => {
      if (!el) return
      if (i >= count) {
        el.style.display = "none"
        return
      }
      el.style.display = ""
      el.style.setProperty("--rest-delay", `${-rand(0, 5).toFixed(2)}s`)
      const frame = initial.length ? initial[Math.floor((i * initial.length) / count) % initial.length] : null
      const b: Bug = {
        el,
        size: FLOCK[i].size,
        state: "flying",
        perch: frame
          ? makePerch(frame, bugs.filter((o) => o.perch?.el === frame).map((o) => o.perch!.spot))
          : null,
        x: rand(0.1, 0.9) * w,
        y: view().top + rand(0.1, 0.9) * window.innerHeight,
        vx: 0,
        vy: 0,
        tx: rand(0.1, 0.9) * w,
        ty: view().top + rand(0.1, 0.9) * window.innerHeight,
        retarget: 0,
        landIn: rand(1, 3),
        takeoffIn: -1,
        angle: 0,
        phase: rand(0, Math.PI * 2),
        flap: "",
      }
      if (b.perch) {
        b.angle = b.perch.angle
        setState(b, "perched")
      } else setState(b, "flying")
      bugs.push(b)
    })

    let pendingScroll = 0
    let lastScrollY = window.scrollY
    let lastScrollAt = 0
    let running = false
    let raf = 0
    let last = 0

    const perchPoint = (p: Perch, layerRect: DOMRect) => {
      const r = p.el.getBoundingClientRect()
      return { x: r.left + p.fx * r.width - layerRect.left, y: r.top + p.fy * r.height - layerRect.top }
    }

    const takeOff = (b: Bug, strength = 1) => {
      setState(b, "flying")
      b.takeoffIn = -1
      b.vx = rand(-140, 140) * strength
      b.vy = -rand(140, 240) * strength
      const v = view()
      b.tx = clamp(b.x + rand(-0.35, 0.35) * w, 0.05 * w, 0.95 * w)
      b.ty = clamp(b.y - rand(0.1, 0.35) * v.height, v.top + 0.08 * v.height, v.top + 0.9 * v.height)
      b.retarget = rand(0.8, 1.6)
      b.landIn = rand(1.2, 3.8)
    }

    // Pick a photo that is on screen and not too crowded
    const chooseLanding = (b: Bug, layerRect: DOMRect) => {
      const vh = window.innerHeight
      const visible = perches().filter((el) => {
        const r = el.getBoundingClientRect()
        return r.bottom > 80 && r.top < vh - 80 && r.width > 0
      })
      if (!visible.length) return false
      const others = (el: Element) => bugs.filter((o) => o !== b && o.perch?.el === el && o.state !== "flying")
      visible.sort((a, c) => others(a).length - others(c).length + rand(-0.5, 0.5))
      b.perch = makePerch(visible[0], others(visible[0]).map((o) => o.perch!.spot))
      const pt = perchPoint(b.perch, layerRect)
      b.tx = pt.x
      b.ty = pt.y
      setState(b, "landing")
      return true
    }

    const frame = (t: number) => {
      const dt = Math.min((t - (last || t)) / 1000, 0.05)
      last = t
      const now = t / 1000
      const scrolled = Math.abs(pendingScroll)
      pendingScroll = 0
      const scrolling = scrolled > 1.5
      const calm = now - lastScrollAt > 0.35
      const layerRect = layer.getBoundingClientRect()
      const vTop = -layerRect.top
      const vH = window.innerHeight
      // Section height changes as photos load; keep bounds current
      w = layer.clientWidth
      h = layer.clientHeight

      for (const b of bugs) {
        if (b.state === "perched" && b.perch) {
          if (b.perch.el.isConnected) {
            const pt = perchPoint(b.perch, layerRect)
            b.x = pt.x
            b.y = pt.y
          }
          b.angle = b.perch.angle
          const onScreen = b.y > vTop - 40 && b.y < vTop + vH + 40
          // Its photo slid sideways out of view (carousel swipe) or was removed
          // (e.g. a rotating card list): fly off it
          if (!b.perch.el.isConnected || b.x < -10 || b.x > w + 10) takeOff(b)
          // Scrolling startles the ones you can see (each reacts a split second apart)
          if (scrolling && onScreen && b.takeoffIn < 0) b.takeoffIn = rand(0, 0.25)
          if (b.takeoffIn >= 0) {
            b.takeoffIn -= dt
            if (b.takeoffIn < 0) takeOff(b)
          }
        } else {
          if (b.state === "landing" && scrolling) {
            // Disturbed on approach: back up into the air
            setState(b, "flying")
            b.landIn = rand(1.2, 3.5)
          }

          if (b.state === "flying") {
            if (scrolling) b.landIn = Math.max(b.landIn, rand(1, 3.5))
            if (calm) b.landIn -= dt
            b.retarget -= dt
            if (b.retarget <= 0 || Math.hypot(b.tx - b.x, b.ty - b.y) < 30) {
              b.tx = rand(0.06, 0.94) * w
              b.ty = vTop + rand(0.1, 0.9) * vH
              b.retarget = rand(1.2, 2.8)
            }
            if (b.landIn <= 0 && !chooseLanding(b, layerRect)) b.landIn = rand(0.8, 1.6)
          }

          let arrive = 1
          if (b.state === "landing" && b.perch && !b.perch.el.isConnected) {
            // Target card disappeared mid-approach: pick another spot
            setState(b, "flying")
            b.landIn = rand(0.5, 1.2)
          }
          if (b.state === "landing" && b.perch) {
            const pt = perchPoint(b.perch, layerRect)
            b.tx = pt.x
            b.ty = pt.y
            const d = Math.hypot(b.tx - b.x, b.ty - b.y)
            if (d < 5) {
              b.x = b.tx
              b.y = b.ty
              b.vx = 0
              b.vy = 0
              setState(b, "perched")
            }
            arrive = clamp(d / 120, 0.18, 1) // slow down for a soft landing
          }

          if (b.state !== "perched") {
            const dx = b.tx - b.x
            const dy = b.ty - b.y
            const d = Math.hypot(dx, dy) || 1
            const speed = (b.state === "landing" ? 170 : 120) * arrive
            const steer = b.state === "landing" ? 3.2 : 1.6
            b.vx += ((dx / d) * speed - b.vx) * steer * dt
            b.vy += ((dy / d) * speed - b.vy) * steer * dt
            b.x += b.vx * dt
            // Fluttery bob on top of the flight path (fades out while landing)
            b.y += b.vy * dt + Math.sin(now * 7 + b.phase) * 0.8 * arrive
            b.x = clamp(b.x, 0, w)
            b.y = clamp(b.y, 0, h)

            // Face the direction of travel; settle into the resting angle on final approach
            const travel = (Math.atan2(b.vy, b.vx) * 180) / Math.PI + 90
            const target = b.state === "landing" && arrive < 0.5 && b.perch ? b.perch.angle : travel
            const diff = ((target - b.angle + 540) % 360) - 180
            b.angle += diff * Math.min(1, dt * 5)
          }
        }

        const v = Math.hypot(b.vx, b.vy)
        const flap = b.state === "landing" ? "0.2s" : v > 160 ? "0.1s" : "0.16s"
        if (flap !== b.flap) {
          b.flap = flap
          b.el.style.setProperty("--flap", flap)
        }
        b.el.style.transform = `translate3d(${b.x - b.size / 2}px, ${b.y - b.size / 2}px, 0) rotate(${b.angle}deg)`
      }
      raf = requestAnimationFrame(frame)
    }

    const start = () => {
      if (running) return
      running = true
      last = 0
      raf = requestAnimationFrame(frame)
    }
    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
    }

    // A tap near a butterfly makes it fly off
    const onPointerDown = (e: PointerEvent) => {
      const rect = layer.getBoundingClientRect()
      const px = e.clientX - rect.left
      const py = e.clientY - rect.top
      for (const b of bugs) {
        if (Math.hypot(b.x - px, b.y - py) < 90) {
          takeOff(b, 1.3)
          b.vx = Math.sign(b.x - px || 1) * rand(160, 240)
        }
      }
    }
    const onScroll = () => {
      const y = window.scrollY
      pendingScroll += y - lastScrollY
      lastScrollY = y
      lastScrollAt = performance.now() / 1000
    }
    const onResize = () => {
      w = layer.clientWidth
      h = layer.clientHeight
    }
    let inView = false
    const onVisibility = () => {
      if (document.hidden) stop()
      else if (inView) start()
    }
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      if (inView && !document.hidden) start()
      else stop()
    })
    io.observe(root)

    root.addEventListener("pointerdown", onPointerDown, { passive: true })
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onResize)
    document.addEventListener("visibilitychange", onVisibility)

    return () => {
      stop()
      io.disconnect()
      root.removeEventListener("pointerdown", onPointerDown)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onResize)
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [layerRef, rootRef, bugRefs, enabled, perchSelector])
}

/**
 * Reusable motif background for any section on the purple gradient:
 *   const rootRef = useRef<HTMLDivElement>(null)
 *   const { scrollYProgress } = useScroll({ target: rootRef, offset: ["start end", "end start"] })
 *   <div ref={rootRef} className="relative overflow-x-clip" style={{ background: ... }}>
 *     <MotifBackground progress={scrollYProgress} animate={!reduceMotion} rootRef={rootRef} />
 *     ...content (z-index above 0), photo wrappers marked data-perch...
 *   </div>
 * Needs love-story-red.css imported (the .ls-* styles).
 */
export function MotifBackground({
  progress,
  animate,
  rootRef,
  perchSelector = DEFAULT_PERCH_SELECTOR,
  butterflies = true,
}: {
  progress: MotionValue<number>
  animate: boolean
  rootRef: React.RefObject<HTMLElement | null>
  // CSS selector for elements butterflies land on
  perchSelector?: string
  // false = pattern only
  butterflies?: boolean
}) {
  const smooth = useSpring(progress, { stiffness: 80, damping: 24, mass: 0.4 })
  const warmth = useTransform(smooth, [0, 1], [0.15, 1])

  const layerRef = useRef<HTMLDivElement>(null)
  const bugRefs = useRef<(HTMLDivElement | null)[]>([])
  const flying = animate && butterflies
  useButterflyFlight(layerRef, rootRef, bugRefs, flying, perchSelector)

  return (
    <>
      {/* Behind the content: pattern, warm glow, vignette */}
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden>
        <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
          {/* Fixed pattern: stays still on screen while the content scrolls over it */}
          <div className="ls-motif__pattern absolute inset-0" />
          <motion.div className="ls-motif__warmth absolute inset-0" style={{ opacity: animate ? warmth : 0.4 }} />
          <div className="ls-motif__vignette absolute inset-0" />
        </div>
      </div>

      {/* Above the content: butterflies resting on / flying over the photos.
          Not pinned — this layer scrolls with the page like the photos do. */}
      {flying && (
        <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden" aria-hidden>
          <div ref={layerRef} className="absolute inset-0">
            {FLOCK.map((b, i) => (
              <div
                key={i}
                ref={(el) => {
                  bugRefs.current[i] = el
                }}
                className="ls-butterfly"
                style={{ "--bf-size": `${b.size}px`, display: "none" } as React.CSSProperties}
              >
                <ButterflyArt variant={b.variant} />
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  )
}

// Original name, kept for My Story
export const LoveStoryMotifBackground = MotifBackground
