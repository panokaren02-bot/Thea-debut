"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { createPortal } from "react-dom"
import Image from "next/image"
import Link from "next/link"
import localFont from "next/font/local"
import { X, ChevronLeft, ChevronRight } from "lucide-react"
import { Cinzel } from "next/font/google"
import { useReducedMotion, useScroll } from "motion/react"
import { Section } from "@/components/section"
import { sectionType } from "@/lib/section-typography"
import { useSiteConfig } from "@/hooks/use-site-config"
import { MotifBackground } from "@/components/sections/love-story-motif"
import "@/components/sections/love-story-red.css"

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
})

const theSeasons = localFont({
  src: "../../Font/Fontspring-DEMO-theseasons-reg.otf",
  display: "swap",
  variable: "--font-the-seasons",
})

const aboveTheBeyond = localFont({
  src: "../../Font/above-the-beyond-script.otf",
  display: "swap",
  variable: "--font-above-beyond",
})

// Same look as My Story: white + gold text on the purple gradient, with the shared motif
// (gold sun-star pattern behind, butterflies resting on the photos above)
const C = {
  title: "#fff",
  script: "var(--color-welcome-gold)",
  eyebrow: "var(--color-welcome-gold)",
  body: "#fff",
  soft: "var(--color-motif-blush)",
  accent: "var(--color-welcome-gold)",
  deep: "var(--color-motif-deep)",
  paper: "var(--color-motif-deep)",
  light: "var(--color-motif-soft)",
} as const

const sectionBg =
  "linear-gradient(180deg, var(--color-motif-deep) 0%, color-mix(in srgb, var(--color-motif-deep) 62%, var(--color-coastal-deep)) 100%)"

const textLift =
  "0 1px 2px color-mix(in srgb, var(--color-coastal-deep) 60%, transparent), 0 2px 14px color-mix(in srgb, var(--color-coastal-deep) 45%, transparent)"

// Photos: soft drop shadow plus a faint gold hairline so each tile reads as framed
const frameStyle: React.CSSProperties = {
  boxShadow:
    "0 18px 36px -16px color-mix(in srgb, var(--color-coastal-deep) 75%, transparent), 0 0 0 1px color-mix(in srgb, var(--color-welcome-gold) 28%, transparent)",
}

// Darkens the bottom of each photo so the ghost number stays legible
const bottomShade: React.CSSProperties = {
  background:
    "linear-gradient(to top, color-mix(in srgb, var(--color-coastal-deep) 70%, transparent) 0%, transparent 45%)",
}

const pad2 = (n: number) => String(n).padStart(2, "0")

// Large outlined "ghost" number in the photo's bottom-left corner; fills with gold on hover
function GhostNumber({ n, size }: { n: number; size: string }) {
  return (
    <span
      aria-hidden
      className={`${cinzel.className} pointer-events-none absolute bottom-0 left-2 select-none font-semibold leading-[0.8] tracking-[-0.02em] text-white/10 transition-colors duration-500 group-hover:text-[color:color-mix(in_srgb,var(--color-welcome-gold)_45%,transparent)] sm:left-3`}
      style={{
        fontSize: size,
        WebkitTextStroke: "1px color-mix(in srgb, var(--color-welcome-gold) 85%, transparent)",
        textShadow: "0 2px 12px color-mix(in srgb, var(--color-coastal-deep) 40%, transparent)",
      }}
    >
      {pad2(n)}
    </span>
  )
}

const galleryTitleSize = {
  main: "clamp(1.65rem, 8.5vw, 4.5rem)",
  script: "clamp(0.95rem, 4.8vw, 2.7rem)",
} as const

function GalleryTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <h2
      className="welcome-title-lockup relative mx-auto w-full max-w-full text-center"
      style={
        {
          "--title-size": galleryTitleSize.main,
          "--script-size": galleryTitleSize.script,
        } as React.CSSProperties
      }
    >
      <span className="sr-only">{title} — {subtitle}</span>
      <span
        aria-hidden
        className={`${theSeasons.className} block uppercase leading-[0.9] tracking-[0.04em] min-[400px]:tracking-[0.08em] sm:tracking-[0.12em] md:tracking-[0.14em]`}
        style={{ fontSize: "var(--title-size)", color: C.title, textShadow: textLift }}
      >
        {title}
      </span>
      <span
        aria-hidden
        className={`${aboveTheBeyond.className} relative z-10 mx-auto mt-1.5 block w-fit max-w-full px-1 leading-[0.88] sm:mt-2 sm:leading-[0.9]`}
        style={{
          fontSize: "var(--script-size)",
          color: C.script,
          textShadow: textLift,
        }}
      >
        {subtitle}
      </span>
    </h2>
  )
}

type GalleryItem = { image: string; text: string }

export function Gallery() {
  const { gallery } = useSiteConfig()
  const galleryItems: GalleryItem[] = gallery.images
  // Desktop mosaic: 1 featured (fills 4 cells) + 8 tiles = 12 cells → whole rows at 3 or 4 columns
  const DESKTOP_TILES = 9
  const desktopItems = galleryItems.slice(0, DESKTOP_TILES)
  const hiddenCount = galleryItems.length - desktopItems.length

  const [selectedImage, setSelectedImage] = useState<GalleryItem | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [activeSlide, setActiveSlide] = useState(0)
  const [isMounted, setIsMounted] = useState(false)
  const [touchStartX, setTouchStartX] = useState<number | null>(null)
  const [touchDeltaX, setTouchDeltaX] = useState(0)
  const [zoomScale, setZoomScale] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [pinchStartDist, setPinchStartDist] = useState<number | null>(null)
  const [pinchStartScale, setPinchStartScale] = useState(1)
  const [lastTap, setLastTap] = useState(0)
  const [panStart, setPanStart] = useState<{ x: number; y: number; panX: number; panY: number } | null>(null)
  const pointerStart = useRef({ x: 0, y: 0, dragging: false })
  const swipeConsumed = useRef(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: rootRef, offset: ["start end", "end start"] })

  const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val))

  const resetZoom = useCallback(() => {
    setZoomScale(1)
    setPan({ x: 0, y: 0 })
    setPanStart(null)
  }, [])

  const closeLightbox = useCallback(() => {
    setSelectedImage(null)
    resetZoom()
  }, [resetZoom])

  const openLightbox = useCallback((item: GalleryItem, index: number) => {
    if (pointerStart.current.dragging) return
    setSelectedImage(item)
    setCurrentIndex(index)
    resetZoom()
  }, [resetZoom])

  const handleThumbPointerDown = (event: React.PointerEvent) => {
    pointerStart.current = { x: event.clientX, y: event.clientY, dragging: false }
  }

  const handleThumbPointerMove = (event: React.PointerEvent) => {
    const dx = event.clientX - pointerStart.current.x
    const dy = event.clientY - pointerStart.current.y
    if (dx * dx + dy * dy > 64) pointerStart.current.dragging = true
  }

  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Mobile carousel: track which card is centered for the progress bar
  const handleCarouselScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const el = event.currentTarget
    const card = el.firstElementChild as HTMLElement | null
    if (!card) return
    const step = card.offsetWidth + 12 // card width + gap-3
    setActiveSlide(clamp(Math.round(el.scrollLeft / step), 0, galleryItems.length - 1))
  }

  const navigateImage = useCallback((direction: 'prev' | 'next') => {
    setCurrentIndex((prevIndex) => {
      const newIndex =
        direction === 'next'
          ? (prevIndex + 1) % galleryItems.length
          : (prevIndex - 1 + galleryItems.length) % galleryItems.length
      setSelectedImage(galleryItems[newIndex])
      return newIndex
    })
    resetZoom()
  }, [resetZoom, galleryItems])

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!selectedImage) return
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        navigateImage('prev')
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        navigateImage('next')
      }
      if (e.key === 'Escape') closeLightbox()
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [selectedImage, navigateImage, closeLightbox])

  useEffect(() => {
    if (!selectedImage) return
    const previousHtmlOverflow = document.documentElement.style.overflow
    const previousBodyOverflow = document.body.style.overflow
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = previousHtmlOverflow
      document.body.style.overflow = previousBodyOverflow
    }
  }, [selectedImage])

  // Preload adjacent images for smoother nav
  useEffect(() => {
    if (selectedImage) {
      const next = new window.Image()
      next.src = galleryItems[(currentIndex + 1) % galleryItems.length].image
      const prev = new window.Image()
      prev.src = galleryItems[(currentIndex - 1 + galleryItems.length) % galleryItems.length].image
    }
  }, [selectedImage, currentIndex, galleryItems])

  return (
    <div
      ref={rootRef}
      className={`gallery-root ${theSeasons.variable} ${aboveTheBeyond.variable} relative w-full overflow-clip`}
      style={{ background: sectionBg }}
    >
      <MotifBackground progress={scrollYProgress} animate={!reduceMotion} rootRef={rootRef} />
      <Section
        id="gallery"
        className="relative z-10 overflow-hidden pt-14 pb-10 sm:pt-16 sm:pb-12 md:pt-20 md:pb-16 lg:pt-24 lg:pb-20"
      >
      {/* Header */}
      <div className="relative z-20 mx-auto mb-8 max-w-5xl px-3 text-center sm:mb-10 sm:px-4 md:mb-12">
        <p
          className={`${cinzel.className} mx-auto max-w-[20rem] px-2 text-[0.6875rem] font-semibold leading-snug tracking-[0.12em] uppercase min-[400px]:max-w-none min-[400px]:text-[0.75rem] min-[400px]:tracking-[0.16em] sm:mt-5 sm:text-[0.9375rem] sm:tracking-[0.2em] md:text-base md:tracking-[0.22em]`}
          style={{ color: C.eyebrow, textShadow: textLift }}
        >
          {gallery.eyebrow}
        </p>
        <div className="mx-auto mt-3 sm:mt-4 md:mt-5">
          <GalleryTitle title={gallery.title} subtitle={gallery.subtitle} />
        </div>
        <p
          className={`font-goudy-italic mx-auto mt-4 max-w-xl px-2 sm:mt-5 md:mt-6 ${sectionType.textRelaxed}`}
          style={{ color: C.body, textShadow: textLift }}
        >
          {gallery.description}
        </p>
      </div>

      {/* Gallery content */}
      <div className="relative z-20 w-full max-w-6xl mx-auto px-6 sm:px-10 md:px-12 pb-2 sm:pb-3">
          <>
            {/* Mobile: swipeable sliding gallery (scroll-snap carousel).
                Full-bleed (cancels the wrapper's px-6) with 11% side padding, so every
                card — first and last included — snaps to the center with even margins
                and the neighbours peek in on both sides. */}
            <div className="sm:hidden">
              <div
                className="-mx-6 flex gap-3 overflow-x-auto px-[11%] pt-2 pb-6 snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                aria-label="Gallery carousel"
                onScroll={handleCarouselScroll}
              >
                {galleryItems.map((item, index) => (
                  <button
                    key={item.image + index}
                    type="button"
                    data-perch
                    className="group relative snap-center shrink-0 w-[78%] rounded-lg transition-transform duration-300 active:scale-[0.98]"
                    style={frameStyle}
                    onPointerDown={handleThumbPointerDown}
                    onPointerMove={handleThumbPointerMove}
                    onClick={() => openLightbox(item, index)}
                    aria-label={`Open image ${index + 1}`}
                  >
                    <div className="relative aspect-[2/3] overflow-hidden rounded-lg">
                      <Image
                        src={item.image}
                        alt={item.text || `Gallery image ${index + 1}`}
                        fill
                        sizes="78vw"
                        className="object-cover"
                      />
                      <div className="pointer-events-none absolute inset-0" style={bottomShade} aria-hidden />
                      <GhostNumber n={index + 1} size="4.5rem" />
                    </div>
                  </button>
                ))}
              </div>

              {/* Progress: thin gold bar + "03 / 17" */}
              <div className="mx-auto mt-1 flex max-w-[78%] items-center gap-3" aria-hidden>
                <span
                  className="relative h-px flex-1 overflow-hidden"
                  style={{ background: "color-mix(in srgb, var(--color-welcome-gold) 25%, transparent)" }}
                >
                  <span
                    className="absolute inset-y-0 left-0 transition-[width] duration-300 ease-out"
                    style={{
                      width: `${((activeSlide + 1) / galleryItems.length) * 100}%`,
                      background: C.accent,
                    }}
                  />
                </span>
                <span
                  className={`${cinzel.className} text-[0.6875rem] tabular-nums tracking-[0.18em]`}
                  style={{ color: C.light, textShadow: textLift }}
                >
                  {pad2(activeSlide + 1)} / {pad2(galleryItems.length)}
                </span>
              </div>
              <p
                className={`${cinzel.className} mt-3 text-center tracking-[0.2em] uppercase ${sectionType.label}`}
                style={{ color: C.eyebrow, textShadow: textLift }}
              >
                Swipe to explore
              </p>
            </div>

            {/* Tablet/Desktop: curated mosaic — one featured portrait (2×2) beside a tidy
                grid that always fills whole rows (3 cols on tablet, 4 on desktop). The
                last tile shows how many more photos open in the lightbox. */}
            <div className="hidden sm:grid grid-cols-3 gap-3 md:gap-4 lg:grid-cols-4 lg:gap-5">
              {desktopItems.map((item, index) => {
                const featured = index === 0
                const isMoreTile = index === desktopItems.length - 1 && hiddenCount > 0
                return (
                  <button
                    key={item.image + index}
                    type="button"
                    data-perch={isMoreTile ? undefined : true}
                    className={`group relative w-full overflow-hidden rounded-xl text-left transition-transform duration-500 ease-out hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-welcome-gold)] ${featured ? "col-span-2 row-span-2" : ""}`}
                    style={frameStyle}
                    onPointerDown={handleThumbPointerDown}
                    onPointerMove={handleThumbPointerMove}
                    onClick={() => openLightbox(item, index)}
                    aria-label={isMoreTile ? `Open image ${index + 1} — ${hiddenCount} more photos` : `Open image ${index + 1}`}
                  >
                    <div className={`relative overflow-hidden ${featured ? "h-full" : "aspect-[3/4]"}`}>
                      <Image
                        src={item.image}
                        alt={item.text || `Gallery image ${index + 1}`}
                        fill
                        sizes={featured ? "(max-width: 1024px) 66vw, 560px" : "(max-width: 1024px) 33vw, 280px"}
                        className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]"
                      />
                      <div className="pointer-events-none absolute inset-0" style={bottomShade} aria-hidden />
                      {!isMoreTile && (
                        <GhostNumber
                          n={index + 1}
                          size={featured ? "clamp(5rem, 11vw, 9rem)" : "clamp(3rem, 5.5vw, 4.5rem)"}
                        />
                      )}
                      {/* Soft purple wash on hover */}
                      <div
                        className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                        style={{
                          background:
                            "linear-gradient(to top, color-mix(in srgb, var(--color-motif-deep) 65%, transparent), transparent 55%)",
                        }}
                      />
                      {/* Gold hairline frame that draws in on hover */}
                      <div
                        className="pointer-events-none absolute inset-2.5 rounded-lg border opacity-0 transition-all duration-500 group-hover:inset-3 group-hover:opacity-100"
                        style={{ borderColor: "color-mix(in srgb, var(--color-welcome-gold) 70%, transparent)" }}
                        aria-hidden
                      />
                      {isMoreTile && (
                        <div
                          className="absolute inset-0 flex flex-col items-center justify-center gap-1 backdrop-blur-[2px]"
                          style={{ background: "color-mix(in srgb, var(--color-motif-deep) 62%, transparent)" }}
                        >
                          {/* Cinzel, not The Seasons: the demo font swaps "+" for a DEMO glyph */}
                          <span
                            className={`${cinzel.className} text-3xl font-normal leading-none tracking-[0.04em] md:text-4xl`}
                            style={{ color: "#fff", textShadow: textLift }}
                          >
                            +{hiddenCount}
                          </span>
                          <span
                            className={`${cinzel.className} text-[0.5625rem] font-semibold uppercase tracking-[0.26em] md:text-[0.625rem]`}
                            style={{ color: C.eyebrow }}
                          >
                            More photos
                          </span>
                        </div>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>

            <div className="mt-10 flex justify-center sm:mt-12 md:mt-14">
              <Link
                href={gallery.buttonHref}
                className={`${cinzel.className} inline-flex items-center justify-center rounded-full border px-8 py-3 text-[0.625rem] font-semibold uppercase tracking-[0.18em] transition-all duration-300 hover:scale-[1.03] hover:brightness-110 active:scale-[0.98] sm:text-[0.6875rem] sm:tracking-[0.22em]`}
                style={{
                  background: "linear-gradient(180deg, var(--color-motif-accent) 0%, var(--color-motif-deep) 100%)",
                  borderColor: "color-mix(in srgb, var(--color-welcome-gold) 70%, transparent)",
                  color: "#fff",
                  boxShadow: "0 12px 26px -10px color-mix(in srgb, var(--color-coastal-deep) 70%, transparent)",
                }}
              >
                {gallery.buttonText}
              </Link>
            </div>

            <p
              className={`font-goudy-italic mx-auto mt-6 max-w-lg px-2 text-center leading-relaxed sm:mt-8 ${sectionType.textRelaxed}`}
              style={{ color: C.soft, textShadow: textLift }}
            >
              {gallery.footnote}
            </p>
          </>
      </div>
      </Section>

      {isMounted && selectedImage && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-3 backdrop-blur-sm animate-in fade-in duration-200 sm:p-6"
          style={{ background: "color-mix(in srgb, var(--color-welcome-navy) 35%, black 65%)" }}
          role="dialog"
          aria-modal="true"
          aria-label="Gallery lightbox"
          onClick={() => {
            if (swipeConsumed.current) {
              swipeConsumed.current = false
              return
            }
            closeLightbox()
          }}
        >
          <div
            className="relative flex h-full w-full items-center justify-center"
            onTouchStart={(e) => {
              if (e.touches.length === 1) {
                const now = Date.now()
                if (now - lastTap < 300) {
                  e.preventDefault()
                  setZoomScale((s) => (s > 1 ? 1 : 2))
                  setPan({ x: 0, y: 0 })
                }
                setLastTap(now)
                const t = e.touches[0]
                setTouchStartX(t.clientX)
                setTouchDeltaX(0)
                if (zoomScale > 1) {
                  setPanStart({ x: t.clientX, y: t.clientY, panX: pan.x, panY: pan.y })
                }
              }
              if (e.touches.length === 2) {
                const dx = e.touches[0].clientX - e.touches[1].clientX
                const dy = e.touches[0].clientY - e.touches[1].clientY
                setPinchStartDist(Math.hypot(dx, dy))
                setPinchStartScale(zoomScale)
              }
            }}
            onTouchMove={(e) => {
              if (e.touches.length === 2 && pinchStartDist) {
                e.preventDefault()
                const dx = e.touches[0].clientX - e.touches[1].clientX
                const dy = e.touches[0].clientY - e.touches[1].clientY
                const dist = Math.hypot(dx, dy)
                setZoomScale(clamp((dist / pinchStartDist) * pinchStartScale, 1, 3))
              } else if (e.touches.length === 1) {
                const t = e.touches[0]
                if (zoomScale > 1 && panStart) {
                  e.preventDefault()
                  setPan({ x: panStart.panX + (t.clientX - panStart.x), y: panStart.panY + (t.clientY - panStart.y) })
                } else if (touchStartX !== null) {
                  setTouchDeltaX(t.clientX - touchStartX)
                }
              }
            }}
            onTouchEnd={() => {
              setPinchStartDist(null)
              setPanStart(null)
              if (zoomScale === 1 && Math.abs(touchDeltaX) > 50) {
                swipeConsumed.current = true
                navigateImage(touchDeltaX > 0 ? "prev" : "next")
              }
              setTouchStartX(null)
              setTouchDeltaX(0)
            }}
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between p-4 sm:p-6">
              <div
                className="pointer-events-auto rounded-full border px-4 py-2 backdrop-blur-md"
                style={{
                  backgroundColor: "color-mix(in srgb, var(--color-motif-deep) 55%, transparent)",
                  borderColor: "color-mix(in srgb, var(--color-motif-silver) 50%, transparent)",
                }}
              >
                <span className="text-sm font-medium sm:text-base" style={{ color: C.light }}>
                  {currentIndex + 1} / {galleryItems.length}
                </span>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  closeLightbox()
                }}
                className="pointer-events-auto rounded-full border border-white/20 bg-black/40 p-2 backdrop-blur-md transition-all duration-200 hover:border-white/40 hover:bg-black/60 sm:p-3"
                aria-label="Close lightbox"
              >
                <X size={20} className="text-white sm:h-6 sm:w-6" />
              </button>
            </div>

            {galleryItems.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    navigateImage("prev")
                  }}
                  className="absolute left-2 top-1/2 z-20 -translate-y-1/2 rounded-full border border-white/20 bg-black/40 p-3 backdrop-blur-md transition-all duration-200 hover:border-white/40 hover:bg-black/60 sm:left-4 sm:p-4"
                  aria-label="Previous image"
                >
                  <ChevronLeft size={24} className="text-white sm:h-7 sm:w-7" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    navigateImage("next")
                  }}
                  className="absolute right-2 top-1/2 z-20 -translate-y-1/2 rounded-full border border-white/20 bg-black/40 p-3 backdrop-blur-md transition-all duration-200 hover:border-white/40 hover:bg-black/60 sm:right-4 sm:p-4"
                  aria-label="Next image"
                >
                  <ChevronRight size={24} className="text-white sm:h-7 sm:w-7" />
                </button>
              </>
            )}

            <div
              className="relative flex max-h-[82dvh] max-w-[92vw] items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={selectedImage.image}
                alt={selectedImage.text.trim() || `Gallery image ${currentIndex + 1}`}
                width={1600}
                height={2000}
                sizes="100vw"
                priority
                style={{
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoomScale})`,
                  transition: pinchStartDist ? "none" : "transform 200ms ease-out",
                }}
                className="h-auto max-h-[82dvh] w-auto max-w-[92vw] rounded-lg object-contain shadow-2xl will-change-transform"
              />
              {zoomScale > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    resetZoom()
                  }}
                  className="absolute bottom-3 right-3 rounded-full border border-white/20 bg-black/60 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md transition-all duration-200 hover:bg-black/80"
                >
                  Reset Zoom
                </button>
              )}
            </div>

            {galleryItems.length > 1 && (
              <div className="pointer-events-none absolute bottom-3 left-1/2 z-20 -translate-x-1/2 sm:hidden">
                <p className="rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-xs text-white/70 backdrop-blur-sm">
                  Swipe to navigate
                </p>
              </div>
            )}
          </div>
        </div>,
        document.body,
      )}
    </div>
  )
}