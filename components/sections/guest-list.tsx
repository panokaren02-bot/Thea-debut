"use client"

import { celebrantName } from "@/lib/celebrant"
import { useState, useEffect, useMemo, useRef, type CSSProperties } from "react"
import { createPortal } from "react-dom"
import {
  CheckCircle,
  XCircle,
  AlertCircle,
  User,
  MessageSquare,
  RefreshCw,
  X,
  Heart,
  Sparkles,
  Phone,
  ShieldCheck,
  Users,
  ChevronRight,
  ChevronLeft,
  Check,
} from "lucide-react"
import { Cinzel } from "next/font/google"
import localFont from "next/font/local"
import { useSiteConfig } from "@/hooks/use-site-config"
import { modalTitleSize, sectionType, welcomeTitleSize } from "@/lib/section-typography"

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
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

// Red velvet vibe (same as the sections around it): the RSVP card and its modals are
// ivory paper with wine headings, gold accents and crimson → wine buttons. The area
// around the card is left without a background or corner decorations.
// TEAL keeps its name from the template but is now the wine ink used on ivory.
const TEAL = "var(--color-motif-deep)"
const BUTTON = "var(--color-motif-accent)"
const IVORY = "var(--color-motif-soft)"
const PAPER =
  "radial-gradient(120% 50% at 50% 0%, color-mix(in srgb, white 70%, transparent) 0%, transparent 60%), linear-gradient(180deg, var(--color-motif-soft) 0%, var(--color-motif-cream) 100%)"
const DEEP_GRADIENT = "linear-gradient(180deg, var(--color-motif-accent) 0%, var(--color-motif-deep) 100%)"
const GOLD_INK = "color-mix(in srgb, var(--color-welcome-gold) 78%, var(--color-motif-deep))"
const HAIRLINE = "color-mix(in srgb, var(--color-welcome-gold) 45%, transparent)"
const TEAL_SOFT = "color-mix(in srgb, var(--color-motif-deep) 65%, transparent)"
// Wine-tinted veil behind modals
const LIGHT_OVERLAY = "color-mix(in srgb, color-mix(in srgb, var(--color-motif-deep) 50%, var(--color-coastal-deep)) 45%, transparent)"
const DARK_OVERLAY = "color-mix(in srgb, color-mix(in srgb, var(--color-motif-deep) 40%, var(--color-coastal-deep)) 65%, transparent)"

const palette = {
  body: "color-mix(in srgb, var(--color-welcome-text) 85%, var(--color-motif-deep))",
  heading: TEAL,
  label: GOLD_INK,
  accent: GOLD_INK,
} as const

const modalCardStyle = {
  background: PAPER,
  boxShadow:
    "0 30px 60px -24px color-mix(in srgb, var(--color-coastal-deep) 80%, transparent), inset 0 0 0 1px color-mix(in srgb, var(--color-welcome-gold) 40%, transparent)",
} as const

const innerSurfaceStyle = {
  background: "color-mix(in srgb, var(--color-motif-blush) 18%, var(--color-motif-soft))",
  borderColor: HAIRLINE,
} as const

const modalInputClass = `w-full rounded-lg border bg-[var(--color-motif-soft)] px-2.5 py-1.5 font-goudy-italic ${sectionType.text} transition-all duration-300 outline-none focus:border-[var(--color-welcome-gold)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--color-welcome-gold)_28%,transparent)] placeholder:text-[color-mix(in_srgb,var(--color-motif-deep)_55%,transparent)] sm:px-3 sm:py-2`

const modalInputStyle = {
  borderColor: HAIRLINE,
  color: palette.heading,
} as const

const modalLabelClass = `font-goudy-italic mb-1.5 flex flex-wrap items-center gap-1.5 ${sectionType.text} font-semibold sm:mb-2 sm:gap-2`

const dividerLineStyle = {
  background: "linear-gradient(to right, transparent, var(--color-welcome-gold), transparent)",
} as const

const primaryButtonStyle = {
  background: DEEP_GRADIENT,
  borderColor: "color-mix(in srgb, var(--color-welcome-gold) 65%, transparent)",
  color: "#fff",
  boxShadow: "0 12px 24px -10px color-mix(in srgb, var(--color-coastal-deep) 65%, transparent)",
} as const

const noticeStyle = {
  background: "color-mix(in srgb, var(--color-motif-deep) 10%, var(--color-motif-soft))",
  borderColor: "color-mix(in srgb, var(--color-motif-deep) 40%, transparent)",
  color: TEAL,
} as const

// "Hello {name}" → string with values, or React nodes when a value is a node
function fillText(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{([a-zA-Z]+)\}/g, (m, k) => (k in values ? String(values[k]) : m))
}

interface Guest {
  id: string | number
  Name: string
  Email: string
  Phone: string
  RSVP: string
  Guest: string
  Message: string
  Status: string
  AllowedGuests: number
  Companions?: Array<{ name: string; relationship: string }>
}

export function GuestList() {
  const siteConfig = useSiteConfig()
  // {celebrant} anywhere in the RSVP wording → the celebrant's nickname
  const copy = useMemo(() => {
    const name = JSON.stringify(celebrantName(siteConfig)).slice(1, -1)
    return JSON.parse(JSON.stringify(siteConfig.rsvp).split("{celebrant}").join(name)) as typeof siteConfig.rsvp
  }, [siteConfig])
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [hasResponded, setHasResponded] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    Name: "",
    Email: "",
    Phone: "",
    RSVP: "",
    Guest: "1",
    Message: "",
    Status: "pending",
  })

  // Companion state
  const [companions, setCompanions] = useState<Array<{ name: string; relationship: string }>>([])

  const phoneInputRef = useRef<HTMLInputElement>(null)
  const [isMounted, setIsMounted] = useState(false)
  const [showPhoneAlert, setShowPhoneAlert] = useState(false)
  const [companionStep, setCompanionStep] = useState(0)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Update companions array based on allowedGuests when a guest is selected
  useEffect(() => {
    if (selectedGuest && formData.RSVP === "Yes") {
      const maxGuests = selectedGuest.AllowedGuests || 1
      const chosen = Math.min(maxGuests, Math.max(1, parseInt(formData.Guest) || 1))
      const companionCount = Math.max(0, chosen - 1) // Main guest + companions
      
      setCompanions((prev) => {
        // If we have existing companions from the selected guest, use them as base
        const existingCompanions = selectedGuest.Companions && selectedGuest.Companions.length > 0 
          ? [...selectedGuest.Companions] 
          : [...prev]
        
        const newCompanions = [...existingCompanions]
        if (newCompanions.length < companionCount) {
          // Add empty slots
          for (let i = newCompanions.length; i < companionCount; i++) {
            newCompanions.push({ name: '', relationship: '' })
          }
        } else if (newCompanions.length > companionCount) {
          // Remove excess slots
          newCompanions.splice(companionCount)
        }
        return newCompanions
      })
    } else {
      // Clear companions if not attending or no guest selected
      setCompanions([])
    }
  }, [selectedGuest, formData.RSVP, formData.Guest])

  // Open a blank RSVP form — anyone can respond, no guest-list lookup
  const maxGuests = Math.max(1, copy.form.maxGuests || 1)
  const openRsvp = () => {
    setSelectedGuest({
      id: "",
      Name: "",
      Email: "",
      Phone: "",
      RSVP: "",
      Guest: "1",
      Message: "",
      Status: "pending",
      AllowedGuests: maxGuests,
      Companions: [],
    })
    setFormData({ Name: "", Email: "", Phone: "", RSVP: "", Guest: "1", Message: "", Status: "pending" })
    setCompanions([])
    setCompanionStep(0)
    setHasResponded(false)
    setError(null)
    setShowModal(true)
  }

  const handleFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmitRSVP = async () => {
    if (!selectedGuest) return

    if (!formData.Name.trim()) {
      setError(copy.messages.nameRequired)
      setTimeout(() => setError(null), 5000)
      return
    }

    if (!formData.RSVP) {
      setError(copy.messages.selectAttendance)
      setTimeout(() => setError(null), 5000)
      return
    }

    const phoneDigits = formData.Phone.replace(/\D/g, "")
    if (!formData.Phone.trim() || phoneDigits.length < 7) {
      setShowPhoneAlert(true)
      return
    }

    setIsLoading(true)
    setError(null)
    setSuccess(null)

    const maxGuests = selectedGuest.AllowedGuests || 1
    const guestCount =
      formData.RSVP === "Yes"
        ? String(Math.min(maxGuests, Math.max(1, parseInt(formData.Guest) || 1)))
        : "0"
    const status = formData.RSVP === "Yes" ? "confirmed" : formData.RSVP === "No" ? "declined" : "pending"

    try {
      const response = await fetch("/api/guests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(30_000),
        body: JSON.stringify({
          name: formData.Name.trim(),
          email: formData.Email.trim(),
          contact: formData.Phone.trim(),
          status: status,
          allowedGuests: parseInt(guestCount) || 1,
          message: formData.Message.trim(),
          companions: companions.filter((c) => c.name.trim() !== ""),
        }),
      })

      if (!response.ok) {
        const payload = await response.json().catch(() => null)
        const apiError =
          payload && typeof payload === "object" && "error" in payload
            ? String((payload as { error?: unknown }).error || "").trim()
            : ""
        // Don't show "thank you" when the sheet didn't save — let the guest try again
        console.warn("RSVP update response was not OK:", response.status, apiError)
        setError(copy.messages.submitFailed)
        setIsLoading(false)
        return
      }
    } catch (error) {
      console.error("Error submitting RSVP:", error)
      setError(copy.messages.submitFailed)
      setIsLoading(false)
      return
    }

    setError(null)
    setSuccess(copy.messages.thankYou)
    setHasResponded(true)
    setSelectedGuest((prev) =>
      prev
        ? {
            ...prev,
            Name: formData.Name.trim(),
            AllowedGuests: formData.RSVP === "Yes" ? parseInt(guestCount) : prev.AllowedGuests,
            Email: formData.Email,
            Phone: formData.Phone.trim(),
            RSVP: formData.RSVP,
            Message: formData.Message.trim(),
            Status: status,
            Companions: companions,
          }
        : prev,
    )
    window.dispatchEvent(new Event("rsvpUpdated"))
    setIsLoading(false)
  }

  // With companions to enter, tighten the RSVP modal so everything fits on a phone screen
  const isCompactRsvp = !hasResponded && formData.RSVP === "Yes" && companions.length > 0

  const handleCloseModal = () => {
    setShowModal(false)
    setSelectedGuest(null)
    setFormData({ Name: "", Email: "", Phone: "", RSVP: "", Guest: "1", Message: "", Status: "pending" })
    setCompanions([])
    setCompanionStep(0)
    setHasResponded(false)
    setError(null)
    setShowPhoneAlert(false)
  }

  const handleClosePhoneAlert = () => {
    setShowPhoneAlert(false)
    requestAnimationFrame(() => phoneInputRef.current?.focus())
  }

  useEffect(() => {
    if (!showPhoneAlert) return

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation()
        handleClosePhoneAlert()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [showPhoneAlert])

  return (
    <div
      className={`${theSeasons.variable} ${aboveTheBeyond.variable} relative w-full overflow-visible`}
    >
    <section
      id="guest-list"
      className="relative z-30 scroll-mt-16 overflow-visible px-5 pb-10 pt-12 sm:scroll-mt-20 sm:px-8 sm:pb-12 sm:pt-14 md:scroll-mt-24"
    >
      <fieldset
        className="relative mx-auto w-full max-w-[22.5rem] overflow-visible rounded-[1.85rem] px-5 pb-8 pt-6 text-center @container/rsvp sm:max-w-[24rem] sm:px-7 sm:pb-9 sm:pt-7"
        style={modalCardStyle}
      >
        {/* Inner frame line */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-2 rounded-[1.5rem] border sm:inset-2.5"
          style={{ borderColor: HAIRLINE }}
        />
        {copy.headerOrnament ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={copy.headerOrnament}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="relative mx-auto mb-3 block h-auto w-24 select-none sm:w-28"
          />
        ) : null}
        <h2
          className="welcome-title-lockup relative mx-auto w-full max-w-full text-center"
          style={
            {
              "--welcome-size": welcomeTitleSize.main,
              "--script-size": welcomeTitleSize.script,
            } as React.CSSProperties
          }
        >
          <span className="sr-only">{copy.title}. {copy.script}?</span>
          <span
            aria-hidden
            className={`${theSeasons.className} block uppercase leading-[0.9] tracking-[0.08em] min-[400px]:tracking-[0.11em] sm:tracking-[0.13em] md:tracking-[0.14em]`}
            style={{
              fontSize: "var(--welcome-size)",
              color: TEAL,
            }}
          >
            {copy.title}
          </span>
          <span
            aria-hidden
            className={`${aboveTheBeyond.className} relative z-10 mx-auto mt-1.5 block w-fit max-w-full px-1 leading-[0.88] sm:mt-2 sm:leading-[0.9]`}
            style={{
              fontSize: "var(--script-size)",
              color: GOLD_INK,
              textShadow: "0 1px 0 var(--color-motif-soft)",
            }}
          >
            {copy.script}
            <span className={`${cinzel.className} relative -top-[0.06em] ml-[0.04em] inline-block font-normal`}>
              ?
            </span>
          </span>
        </h2>

        <p
          className={`font-goudy-italic mx-auto mt-3 max-w-[17.5rem] ${sectionType.textSnug} sm:mt-4`}
          style={{ color: palette.body }}
        >
          {copy.intro}
        </p>

        {siteConfig.details.rsvp.deadline ? (
          <p
            className={`${cinzel.className} ${sectionType.label} mx-auto mt-4 font-semibold uppercase tracking-[0.16em] sm:mt-5 sm:tracking-[0.18em]`}
            style={{ color: palette.accent }}
          >
            {copy.deadlineLabel}
            <span
              className={`${theSeasons.className} mt-2 block text-[1.45rem] font-normal normal-case leading-tight tracking-[0.04em] sm:text-[1.75rem] md:text-[1.95rem]`}
              style={{ color: TEAL }}
            >
              {siteConfig.details.rsvp.deadline.replace(/\.\s*$/, "")}
            </span>
          </p>
        ) : null}

        <button
          type="button"
          onClick={openRsvp}
          className={`${cinzel.className} ${sectionType.label} mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-full px-6 py-2.5 font-semibold uppercase tracking-[0.12em] relative border transition-all duration-200 hover:scale-[1.03] hover:brightness-110 active:scale-[0.98] sm:mt-6 sm:tracking-[0.14em]`}
          style={primaryButtonStyle}
        >
          {copy.openButton}
        </button>
      </fieldset>
    </section>

      {/* RSVP Modal — portaled to escape motion/filter stacking context */}
      {isMounted && showModal && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden p-3 backdrop-blur-sm animate-in fade-in sm:p-4"
          style={{ background: LIGHT_OVERLAY }}
          onClick={handleCloseModal}
        >
          <div
            className="relative mx-1 flex max-h-[calc(100dvh-1.5rem)] w-full max-w-md flex-col overflow-hidden rounded-2xl animate-in zoom-in-95 duration-300 @container/guest-modal sm:mx-2 sm:max-h-[calc(100dvh-2rem)] sm:max-w-lg md:mx-4"
            style={modalCardStyle}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-5 top-0 z-10 h-px sm:inset-x-8"
              style={{
                background:
                  "linear-gradient(to right, transparent, var(--color-welcome-gold), transparent)",
              }}
            />

            {/* Modal Header */}
            <div
              className={`relative flex-shrink-0 px-4 text-center sm:px-6 ${
                isCompactRsvp ? "pb-2.5 pt-4" : "pb-4 pt-5 sm:pb-5 sm:pt-6"
              }`}
            >
              {!hasResponded && (
                <button
                  onClick={handleCloseModal}
                  className="absolute right-2 top-2 rounded-full p-1 transition-colors hover:bg-[color-mix(in_srgb,var(--color-motif-deep)_10%,transparent)] sm:right-3 sm:top-3 sm:p-1.5"
                  style={{ color: palette.heading }}
                  aria-label="Close"
                >
                  <X className="h-4 w-4 sm:h-5 sm:w-5" />
                </button>
              )}

              {!isCompactRsvp && (
                <div className="mx-auto mb-4 flex items-center justify-center gap-1.5 sm:mb-5">
                  <span className="h-px w-6 sm:w-10" style={dividerLineStyle} />
                  <Heart className="h-3 w-3 sm:h-3.5 sm:w-3.5" style={{ color: palette.accent }} aria-hidden />
                  <span className="h-px w-6 sm:w-10" style={dividerLineStyle} />
                </div>
              )}

              <h3
                className="welcome-title-lockup relative mx-auto w-full max-w-full text-center"
                style={
                  {
                    "--title-size": isCompactRsvp ? "clamp(1.1rem, 5.5vw, 1.6rem)" : modalTitleSize.main,
                    "--script-size": isCompactRsvp ? "clamp(0.95rem, 4.6vw, 1.35rem)" : modalTitleSize.script,
                  } as CSSProperties
                }
              >
                <span
                  className={`${theSeasons.className} block uppercase leading-[0.78] tracking-[0.08em] min-[400px]:tracking-[0.11em] sm:tracking-[0.13em] pb-1 sm:pb-1.5`}
                  style={{ fontSize: "var(--title-size)", color: palette.heading }}
                >
                  {copy.invite.title}
                </span>
                <span
                  aria-hidden
                  className={`${aboveTheBeyond.className} mx-auto block w-fit max-w-full px-1 leading-[0.88] sm:leading-[0.9] ${
                    isCompactRsvp ? "mt-1" : "mt-2 sm:mt-2.5 md:mt-3"
                  }`}
                  style={{
                    fontSize: "var(--script-size)",
                    color: BUTTON,
                  }}
                >
                  {copy.invite.scriptFallback}
                </span>
              </h3>

              {!isCompactRsvp && (
                <p
                  className={`font-goudy-italic mx-auto mt-4 max-w-md sm:mt-5 ${sectionType.textSnug}`}
                  style={{ color: palette.body }}
                >
                  {copy.invite.greeting}
                </p>
              )}
            </div>

            {/* Modal Content */}
            <div className="flex min-h-0 flex-1 flex-col">
                {hasResponded ? (
                  <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 py-3 text-center sm:px-6 sm:py-4 md:px-7 md:py-6">
                    <div
                      className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full sm:mb-4 sm:h-14 sm:w-14 md:h-16 md:w-16"
                      style={{ background: DEEP_GRADIENT }}
                    >
                      <CheckCircle className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8" style={{ color: IVORY }} />
                    </div>
                    <h4
                      className={`${theSeasons.className} mb-2 uppercase tracking-[0.12em] sm:text-lg md:text-xl ${sectionType.subheader}`}
                      style={{ color: palette.heading }}
                    >
                      {copy.responded.title}
                    </h4>
                    <p
                      className={`font-goudy-italic mb-4 px-2 ${sectionType.text}`}
                      style={{ color: palette.body }}
                    >
                      {copy.responded.text}
                    </p>
                    <div
                      className="space-y-2.5 rounded-lg border p-3 sm:space-y-3 sm:p-4"
                      style={innerSurfaceStyle}
                    >
                      <div className="mb-1.5 flex items-center justify-center gap-2 sm:mb-2">
                        {selectedGuest?.RSVP === "Yes" && (
                          <>
                            <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5" style={{ color: TEAL }} />
                            <span className="font-goudy-italic text-xs font-semibold sm:text-sm" style={{ color: TEAL }}>
                              {copy.responded.attending}
                            </span>
                          </>
                        )}
                        {selectedGuest?.RSVP === "No" && (
                          <>
                            <XCircle className="h-4 w-4 sm:h-5 sm:w-5" style={{ color: TEAL_SOFT }} />
                            <span className="font-goudy-italic text-xs font-semibold sm:text-sm" style={{ color: palette.body }}>
                              {copy.responded.declined}
                            </span>
                          </>
                        )}
                      </div>
                      {selectedGuest?.RSVP === "Yes" && (
                        <div className="rounded-lg border p-2.5 sm:p-3" style={innerSurfaceStyle}>
                          <div className="text-center">
                            <p
                              className={`font-goudy-italic mb-1 ${sectionType.label} font-medium`}
                              style={{ color: palette.label }}
                            >
                              {copy.responded.guestCountLabel}
                            </p>
                            <p
                              className={`${theSeasons.className} text-lg sm:text-xl md:text-2xl`}
                              style={{ color: palette.heading }}
                            >
                              {selectedGuest.AllowedGuests || 1}
                            </p>
                          </div>
                        </div>
                      )}
                      {selectedGuest && selectedGuest.Message && selectedGuest.Message.trim() !== "" && (
                        <div className="border-t pt-2" style={{ borderColor: innerSurfaceStyle.borderColor }}>
                          <p
                            className={`font-goudy-italic px-1 ${sectionType.label} italic`}
                            style={{ color: palette.body }}
                          >
                            &ldquo;{selectedGuest.Message}&rdquo;
                          </p>
                        </div>
                      )}
                    </div>
                    <button
                      onClick={handleCloseModal}
                      className={`${cinzel.className} mt-4 rounded-full border px-8 py-2.5 ${sectionType.label} font-semibold uppercase tracking-[0.2em] transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110 sm:mt-5 sm:px-10 sm:py-3 md:mt-6`}
                      style={primaryButtonStyle}
                    >
                      {copy.responded.closeButton}
                    </button>
                  </div>
                ) : (
                  // RSVP Form for guests who haven't responded
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      handleSubmitRSVP()
                    }}
                    className="flex min-h-0 flex-1 flex-col"
                  >
                  {/* Body — fits on screen; scrolls only as a last resort on very short screens */}
                  <div className={`min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6 md:px-7 ${isCompactRsvp ? "space-y-2.5" : "space-y-2.5 sm:space-y-3 md:space-y-4"}`}>
                    <div>
                      <label className={modalLabelClass} htmlFor="rsvp-name" style={{ color: palette.heading }}>
                        <User className="h-3.5 w-3.5 flex-shrink-0 sm:h-4 sm:w-4" style={{ color: palette.accent }} />
                        <span>{copy.form.nameLabel}</span>
                      </label>
                      <input
                        id="rsvp-name"
                        type="text"
                        name="Name"
                        value={formData.Name}
                        onChange={handleFormChange}
                        autoComplete="name"
                        aria-required="true"
                        maxLength={120}
                        placeholder={copy.form.namePlaceholder}
                        className={modalInputClass}
                        style={modalInputStyle}
                      />
                    </div>

                    <div>
                      <label className={modalLabelClass} style={{ color: palette.heading }}>
                        <Sparkles className="h-3.5 w-3.5 flex-shrink-0 sm:h-4 sm:w-4" style={{ color: palette.accent }} />
                        <span>{copy.form.attendLabel}</span>
                      </label>
                      <div className="grid grid-cols-2 gap-1.5 sm:gap-2 md:gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({ ...prev, RSVP: "Yes", Guest: prev.Guest || "1" }))
                          }
                          className={`relative rounded-lg border-2 transition-all duration-300 ${isCompactRsvp ? "p-2" : "p-2 sm:p-2.5 md:p-3 lg:p-4"} ${
                            formData.RSVP === "Yes"
                              ? "scale-[1.02] shadow-md"
                              : "hover:shadow-sm"
                          }`}
                          style={
                            formData.RSVP === "Yes"
                              ? {
                                  borderColor: palette.accent,
                                  backgroundColor: "color-mix(in srgb, var(--color-motif-blush) 30%, var(--color-motif-soft))",
                                }
                              : { borderColor: HAIRLINE, backgroundColor: IVORY }
                          }
                        >
                          <div className="flex items-center justify-center gap-1.5 sm:gap-2">
                            <CheckCircle
                              className="h-4 w-4 flex-shrink-0 sm:h-5 sm:w-5"
                              style={{
                                color:
                                  formData.RSVP === "Yes" ? palette.accent : TEAL_SOFT,
                              }}
                            />
                            <span
                              className="font-goudy-italic text-xs font-semibold sm:text-sm"
                              style={{ color: palette.heading }}
                            >
                              {copy.form.yes}
                            </span>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData((prev) => ({ ...prev, RSVP: "No" }))}
                          className={`relative rounded-lg border-2 transition-all duration-300 ${isCompactRsvp ? "p-2" : "p-2 sm:p-2.5 md:p-3 lg:p-4"} ${
                            formData.RSVP === "No" ? "scale-[1.02] shadow-md" : "hover:shadow-sm"
                          }`}
                          style={
                            formData.RSVP === "No"
                              ? {
                                  borderColor: TEAL_SOFT,
                                  backgroundColor: "color-mix(in srgb, var(--color-motif-deep) 10%, var(--color-motif-soft))",
                                }
                              : { borderColor: HAIRLINE, backgroundColor: IVORY }
                          }
                        >
                          <div className="flex items-center justify-center gap-1.5 sm:gap-2">
                            <XCircle
                              className="h-4 w-4 flex-shrink-0 sm:h-5 sm:w-5"
                              style={{ color: formData.RSVP === "No" ? palette.heading : TEAL_SOFT }}
                            />
                            <span
                              className="font-goudy-italic text-xs font-semibold sm:text-sm"
                              style={{ color: palette.heading }}
                            >
                              {copy.form.no}
                            </span>
                          </div>
                        </button>
                      </div>
                    </div>

                    {formData.RSVP === "Yes" && (selectedGuest?.AllowedGuests || 1) > 1 && (() => {
                      const maxGuests = selectedGuest?.AllowedGuests || 1
                      const chosen = Math.min(maxGuests, Math.max(1, parseInt(formData.Guest) || 1))
                      return (
                        <div>
                          <label className={modalLabelClass} style={{ color: palette.heading }}>
                            <Users className="h-3.5 w-3.5 flex-shrink-0 sm:h-4 sm:w-4" style={{ color: palette.accent }} />
                            <span>{copy.form.guestsLabel}</span>
                            <span className={`${sectionType.label} font-normal`} style={{ color: palette.body }}>
                              {fillText(copy.form.guestsHint, { max: maxGuests })}
                            </span>
                          </label>
                          <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={copy.form.guestsLabel}>
                            {Array.from({ length: maxGuests }, (_, i) => i + 1).map((n) => {
                              const picked = n === chosen
                              return (
                                <button
                                  key={n}
                                  type="button"
                                  role="radio"
                                  aria-checked={picked}
                                  onClick={() => {
                                    setFormData((prev) => ({ ...prev, Guest: String(n) }))
                                    setCompanionStep(0)
                                  }}
                                  className={`${cinzel.className} inline-flex h-9 min-w-9 items-center justify-center rounded-full border px-2 text-sm font-semibold transition-all duration-200`}
                                  style={
                                    picked
                                      ? { background: DEEP_GRADIENT, color: IVORY, borderColor: "transparent" }
                                      : { background: IVORY, color: palette.heading, borderColor: HAIRLINE }
                                  }
                                >
                                  {n}
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      )
                    })()}

                    {formData.RSVP === "Yes" && companions.length > 0 && (() => {
                      const step = Math.min(companionStep, companions.length - 1)
                      const current = companions[step]
                      const doneCount = companions.filter((c) => c.name.trim() !== "").length
                      const updateCompanion = (patch: Partial<{ name: string; relationship: string }>) => {
                        setCompanions((prev) => {
                          const next = [...prev]
                          next[step] = { ...next[step], ...patch }
                          return next
                        })
                      }
                      const pillBase = `${cinzel.className} inline-flex items-center gap-0.5 rounded-full px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.12em]`
                      const outlineButton = {
                        color: palette.heading,
                        borderColor: "color-mix(in srgb, var(--color-welcome-gold) 60%, transparent)",
                        background: IVORY,
                      }
                      return (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <label className={`${modalLabelClass} !mb-0`} style={{ color: palette.heading }}>
                              <Users className="h-3.5 w-3.5 flex-shrink-0" style={{ color: palette.accent }} />
                              <span>{copy.form.companionsLabel}</span>
                            </label>
                            <span
                              className={`${cinzel.className} shrink-0 text-[0.6rem] font-semibold uppercase tracking-[0.12em]`}
                              style={{ color: palette.accent }}
                            >
                              {fillText(copy.form.companionsAdded, { done: doneCount, total: companions.length })}
                            </span>
                          </div>

                          {/* Guest tabs — tap to jump; a check shows once a name is entered */}
                          {companions.length > 1 && (
                            <div className="flex flex-wrap gap-1" role="tablist" aria-label={copy.form.companionsLabel}>
                              {companions.map((c, i) => {
                                const active = i === step
                                const filled = c.name.trim() !== ""
                                return (
                                  <button
                                    key={i}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    onClick={() => setCompanionStep(i)}
                                    className={`${cinzel.className} inline-flex h-7 min-w-7 items-center justify-center rounded-full border px-1.5 text-[0.62rem] font-semibold transition-all duration-200`}
                                    style={
                                      active
                                        ? { background: DEEP_GRADIENT, color: IVORY, borderColor: "transparent" }
                                        : filled
                                          ? {
                                              background: "color-mix(in srgb, var(--color-motif-blush) 30%, var(--color-motif-soft))",
                                              color: palette.heading,
                                              borderColor: "color-mix(in srgb, var(--color-welcome-gold) 55%, transparent)",
                                            }
                                          : { background: IVORY, color: TEAL_SOFT, borderColor: HAIRLINE }
                                    }
                                    aria-label={fillText(copy.form.companionTitle, { n: i + 2 })}
                                  >
                                    {filled && !active ? <Check className="h-3 w-3" aria-hidden /> : i + 2}
                                  </button>
                                )
                              })}
                            </div>
                          )}

                          {/* One companion at a time keeps the modal short */}
                          <div className="space-y-2 rounded-xl border p-2.5" style={innerSurfaceStyle}>
                            <span className="inline-flex items-center gap-1.5">
                              <User className="h-3 w-3" style={{ color: palette.accent }} />
                              <span className={`font-goudy-italic ${sectionType.label} font-semibold`} style={{ color: palette.heading }}>
                                {fillText(copy.form.companionProgress, { n: step + 2, total: companions.length + 1 })}
                              </span>
                            </span>
                            <div className="grid grid-cols-1 gap-1.5 min-[380px]:grid-cols-2">
                              <input
                                type="text"
                                value={current.name}
                                onChange={(e) => updateCompanion({ name: e.target.value })}
                                placeholder={fillText(copy.form.companionNamePlaceholder, { n: step + 2 })}
                                aria-label={copy.form.companionNameLabel}
                                className={modalInputClass}
                                style={modalInputStyle}
                              />
                              <input
                                type="text"
                                value={current.relationship}
                                onChange={(e) => updateCompanion({ relationship: e.target.value })}
                                placeholder={fillText(copy.form.relationshipLabel, {
                                  name: selectedGuest?.Name?.split(" ")[0] || copy.form.relationshipFallbackName,
                                })}
                                aria-label={fillText(copy.form.relationshipLabel, {
                                  name: selectedGuest?.Name || copy.form.relationshipFallbackName,
                                })}
                                className={modalInputClass}
                                style={modalInputStyle}
                              />
                            </div>
                            {copy.form.relationshipOptions.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {copy.form.relationshipOptions.map((option) => {
                                  const picked = current.relationship.trim().toLowerCase() === option.toLowerCase()
                                  return (
                                    <button
                                      key={option}
                                      type="button"
                                      onClick={() => updateCompanion({ relationship: option })}
                                      className="font-goudy-italic rounded-full border px-2 py-0.5 text-[0.72rem] leading-tight transition-colors duration-200"
                                      style={
                                        picked
                                          ? {
                                              background: "color-mix(in srgb, var(--color-motif-blush) 45%, var(--color-motif-soft))",
                                              borderColor: palette.accent,
                                              color: palette.heading,
                                            }
                                          : { background: IVORY, borderColor: HAIRLINE, color: palette.body }
                                      }
                                    >
                                      {option}
                                    </button>
                                  )
                                })}
                              </div>
                            )}
                            {companions.length > 1 && (
                              <div className="flex items-center justify-between gap-2 pt-0.5">
                                <button
                                  type="button"
                                  onClick={() => setCompanionStep(Math.max(0, step - 1))}
                                  disabled={step === 0}
                                  className={`${pillBase} transition-opacity disabled:opacity-30`}
                                  style={{ color: palette.heading }}
                                >
                                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden />
                                  {copy.form.prevButton}
                                </button>
                                {step < companions.length - 1 ? (
                                  <button
                                    type="button"
                                    onClick={() => setCompanionStep(step + 1)}
                                    className={`${pillBase} border transition-all hover:brightness-110`}
                                    style={outlineButton}
                                  >
                                    {copy.form.nextButton}
                                    <ChevronRight className="h-3.5 w-3.5" aria-hidden />
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => phoneInputRef.current?.focus()}
                                    className={`${pillBase} border`}
                                    style={outlineButton}
                                  >
                                    <Phone className="h-3 w-3" aria-hidden />
                                    {copy.form.phoneLabel.replace(/\s*\*$/, "")}
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      )
                    })()}

                    <div>
                      <label className={modalLabelClass} htmlFor="rsvp-phone" style={{ color: palette.heading }}>
                        <Phone className="h-3.5 w-3.5 flex-shrink-0 sm:h-4 sm:w-4" style={{ color: palette.accent }} />
                        <span>{copy.form.phoneLabel}</span>
                      </label>
                      <input
                        ref={phoneInputRef}
                        id="rsvp-phone"
                        type="tel"
                        name="Phone"
                        value={formData.Phone}
                        onChange={handleFormChange}
                        autoComplete="tel"
                        inputMode="tel"
                        aria-required="true"
                        placeholder={copy.form.phonePlaceholder}
                        className={modalInputClass}
                        style={modalInputStyle}
                      />
                      <p
                        className={`font-goudy-italic mt-1.5 items-start gap-1.5 ${sectionType.label} leading-snug ${isCompactRsvp ? "hidden" : "flex"}`}
                        style={{ color: palette.body }}
                      >
                        <ShieldCheck
                          className="mt-0.5 h-3 w-3 flex-shrink-0 sm:h-3.5 sm:w-3.5"
                          style={{ color: palette.accent }}
                          aria-hidden
                        />
                        <span>
                          {copy.form.phoneNote}
                        </span>
                      </p>
                    </div>

                    <div>
                      <label className={modalLabelClass} htmlFor="rsvp-message" style={{ color: palette.heading }}>
                        <MessageSquare className="h-3.5 w-3.5 flex-shrink-0 sm:h-4 sm:w-4" style={{ color: palette.accent }} />
                        <span>{copy.form.messageLabel}</span>
                        <span className={`${sectionType.label} font-normal`} style={{ color: palette.body }}>
                          {copy.form.optional}
                        </span>
                      </label>
                      <textarea
                        id="rsvp-message"
                        name="Message"
                        value={formData.Message}
                        onChange={handleFormChange}
                        rows={isCompactRsvp ? 2 : 3}
                        maxLength={500}
                        placeholder={copy.form.messagePlaceholder}
                        className={`${modalInputClass} resize-none`}
                        style={modalInputStyle}
                      />
                    </div>

                  </div>

                  {/* Sticky footer — Submit is always visible */}
                  <div
                    className="flex-shrink-0 space-y-2 border-t px-4 pb-4 pt-3 sm:px-6 sm:pb-5 md:px-7"
                    style={{ borderColor: HAIRLINE, background: "color-mix(in srgb, var(--color-motif-cream) 92%, transparent)" }}
                  >
                    {error && !success && (
                      <div className="rounded-lg border px-2.5 py-1.5" style={noticeStyle}>
                        <div className="flex items-center gap-1.5">
                          <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" style={{ color: TEAL }} />
                          <span className={`font-goudy-italic font-semibold ${sectionType.label}`}>{error}</span>
                        </div>
                      </div>
                    )}
                    <div>
                      <button
                        type="submit"
                        disabled={isLoading}
                        className={`${cinzel.className} flex w-full items-center justify-center gap-1.5 rounded-full border py-2.5 ${sectionType.label} font-semibold uppercase tracking-[0.2em] transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110 disabled:opacity-70 sm:gap-2 sm:py-3`}
                        style={primaryButtonStyle}
                      >
                        {isLoading ? (
                          <>
                            <RefreshCw className="h-3.5 w-3.5 sm:h-4 sm:w-4 animate-spin" />
                            <span className="text-xs sm:text-sm">{copy.form.submitting}</span>
                          </>
                        ) : (
                          <>
                            <Heart className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                            <span className="text-xs sm:text-sm">{copy.form.submit}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  </form>
                )}
              </div>

            </div>
          </div>,
        document.body
      )}

      {isMounted && showPhoneAlert && createPortal(
        <div
          className="fixed inset-0 z-[10050] flex items-center justify-center p-5 backdrop-blur-md animate-in fade-in duration-200 sm:p-8"
          style={{ background: DARK_OVERLAY }}
          onClick={handleClosePhoneAlert}
          role="presentation"
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="phone-alert-title"
            aria-describedby="phone-alert-copy"
            className="w-full max-w-sm animate-in zoom-in-95 duration-200"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="overflow-hidden rounded-2xl" style={modalCardStyle}>
              <div
                aria-hidden
                className="h-[3px] w-full"
                style={{
                  background: DEEP_GRADIENT,
                }}
              />
              <div className="px-6 pb-6 pt-6 text-center">
                <div
                  className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full"
                  style={{ background: DEEP_GRADIENT }}
                >
                  <Phone className="h-6 w-6" style={{ color: IVORY }} strokeWidth={2} />
                </div>

                <h4
                  id="phone-alert-title"
                  className={`${theSeasons.className} mb-2 text-base uppercase tracking-[0.12em]`}
                  style={{ color: palette.heading }}
                >
                  {copy.phoneAlert.title}
                </h4>

                <div
                  id="phone-alert-copy"
                  className={`font-goudy-italic space-y-2.5 ${sectionType.text} leading-relaxed`}
                  style={{ color: palette.body }}
                >
                  {copy.phoneAlert.paragraphs.map((text, i) => (
                    <p key={i}>{text}</p>
                  ))}
                </div>

                <div className="my-4 flex items-center gap-3">
                  <span className="h-px flex-1" style={dividerLineStyle} />
                  <ShieldCheck className="h-3.5 w-3.5 flex-shrink-0" style={{ color: palette.accent }} />
                  <span className="h-px flex-1" style={dividerLineStyle} />
                </div>

                <button
                  type="button"
                  onClick={handleClosePhoneAlert}
                  className={`${cinzel.className} inline-flex min-h-11 w-full items-center justify-center rounded-full px-6 py-2.5 ${sectionType.label} font-semibold uppercase tracking-[0.16em] border transition-all duration-200 hover:scale-[1.02] hover:brightness-110 active:scale-[0.98]`}
                  style={primaryButtonStyle}
                >
                  {copy.phoneAlert.button}
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

        {/* RSVP Success — rendered outside RSVP modal to escape transform stacking context */}
        {isMounted && success && createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-5 backdrop-blur-md animate-in fade-in duration-200 sm:p-8"
            style={{ background: DARK_OVERLAY }}
          >
            <div className="w-full max-w-sm animate-in zoom-in-95 duration-200">
              <div className="overflow-hidden rounded-2xl" style={modalCardStyle}>
                <div
                  aria-hidden
                  className="h-[3px] w-full"
                  style={{
                    background: DEEP_GRADIENT,
                  }}
                />
                <div className="px-6 pb-6 pt-6 text-center">
                  <div className="relative mb-4 inline-flex items-center justify-center">
                    <div
                      className="absolute h-14 w-14 animate-ping rounded-full"
                      style={{
                        animationDuration: "2.5s",
                        backgroundColor: "color-mix(in srgb, var(--color-welcome-gold) 30%, transparent)",
                      }}
                    />
                    <div
                      className="relative flex h-12 w-12 items-center justify-center rounded-full shadow-md"
                      style={{ background: DEEP_GRADIENT }}
                    >
                      <CheckCircle className="h-6 w-6" style={{ color: IVORY }} strokeWidth={2} />
                    </div>
                  </div>

                  <h4
                    className={`${theSeasons.className} mb-1 text-base uppercase tracking-[0.12em]`}
                    style={{ color: palette.heading }}
                  >
                    {copy.success.title}
                  </h4>

                  {formData.RSVP === "Yes" && (
                    <p className="font-goudy-italic text-sm leading-snug" style={{ color: palette.body }}>
                      {copy.success.attending}
                    </p>
                  )}
                  {formData.RSVP === "No" && (
                    <p className="font-goudy-italic text-sm leading-snug" style={{ color: palette.body }}>
                      {copy.success.declined}
                    </p>
                  )}
                  {!formData.RSVP && (
                    <p className="font-goudy-italic text-sm leading-snug" style={{ color: palette.body }}>
                      {copy.success.neutral}
                    </p>
                  )}

                  <div className="my-4 flex items-center gap-3">
                    <span className="h-px flex-1" style={dividerLineStyle} />
                    <Heart className="h-2.5 w-2.5 flex-shrink-0" style={{ color: palette.accent }} />
                    <span className="h-px flex-1" style={dividerLineStyle} />
                  </div>

                  <p className="font-goudy-italic mb-4 text-sm leading-relaxed" style={{ color: palette.body }}>
                    {copy.success.messagePrompt}
                  </p>

                  <a
                    href="#messages"
                    onClick={() => {
                      setSuccess(null)
                      setShowModal(false)
                                        setSelectedGuest(null)
                      setTimeout(() => {
                        const el = document.getElementById("messages")
                        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" })
                      }, 100)
                    }}
                    className={`${cinzel.className} mb-3 inline-flex w-full items-center justify-center gap-2 rounded-full border py-3 ${sectionType.label} font-semibold uppercase tracking-[0.2em] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.98]`}
                    style={primaryButtonStyle}
                  >
                    <MessageSquare className="h-3 w-3 flex-shrink-0" />
                    {copy.success.messageButton}
                  </a>

                  <button
                    onClick={() => {
                      setSuccess(null)
                      setShowModal(false)
                                        setSelectedGuest(null)
                    }}
                    className={`font-goudy-italic ${sectionType.label} tracking-wide transition-colors duration-200`}
                    style={{ color: palette.body }}
                  >
                    {copy.success.laterButton}
                  </button>
                </div>
              </div>
            </div>
          </div>,
        document.body
      )}


      {/* Floating Status Messages (outside modals) */}
      {success && !showModal && (
        <div className="fixed top-16 sm:top-20 left-1/2 transform -translate-x-1/2 z-50 max-w-md w-full mx-2 sm:mx-4">
          <div
            className="rounded-xl border p-2 shadow-lg animate-in slide-in-from-top sm:p-3 md:p-4"
            style={{ ...modalCardStyle, borderColor: HAIRLINE }}
          >
            <div className="flex items-center gap-1.5 sm:gap-2">
              <CheckCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4 md:h-5 md:w-5" style={{ color: TEAL }} />
              <span className={`font-goudy-italic font-semibold ${sectionType.text}`} style={{ color: palette.heading }}>{success}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}