"use client"

import { celebrantName } from "@/lib/celebrant"
import React, { useMemo, useRef } from "react"
import localFont from "next/font/local"
import { motion, useReducedMotion, useScroll } from "motion/react"
import { StorySection } from "@/components/StorySection"
import { layeredSectionTitleSize, sectionType } from "@/lib/section-typography"
import { useSiteConfig } from "@/hooks/use-site-config"
import { siteConfig as defaultSiteConfig } from "@/content/site"
import { LoveStoryMotifBackground } from "./love-story-motif"
import "./love-story-red.css"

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

const revealEase = [0.22, 1, 0.36, 1] as const

// Section base color; the motif layers (gold pattern behind, butterflies above) sit on top
const sectionBg =
  "linear-gradient(180deg, var(--color-motif-deep) 0%, color-mix(in srgb, var(--color-motif-deep) 62%, var(--color-coastal-deep)) 100%)"

// Soft dark lift so light text stays crisp on the purple
const onBgGlow =
  "0 1px 2px color-mix(in srgb, var(--color-coastal-deep) 60%, transparent), 0 2px 14px color-mix(in srgb, var(--color-coastal-deep) 45%, transparent)"
const WHITE = "#fff"
const GOLD = "var(--color-welcome-gold)"

function formatStoryParagraph(paragraph: string, celebrant: string): string {
  return paragraph.split("{celebrant}").join(celebrant)
}

function LoveStoryTitle({
  title,
  subtitle,
}: {
  title: string
  subtitle: string
}) {
  return (
    <h1
      className="welcome-title-lockup relative mx-auto mt-6 w-full max-w-full text-center sm:mt-8 md:mt-10"
      style={
        {
          "--title-size": layeredSectionTitleSize.main,
          "--script-size": layeredSectionTitleSize.script,
        } as React.CSSProperties
      }
    >
      <span
        className={`${theSeasons.className} block pb-1 uppercase leading-[0.78] tracking-[0.08em] min-[400px]:tracking-[0.11em] sm:tracking-[0.13em] md:tracking-[0.14em]`}
        style={{
          fontSize: "var(--title-size)",
          color: WHITE,
          textShadow: onBgGlow,
        }}
      >
        {title}
      </span>
      <span
        aria-hidden
        className={`${aboveTheBeyond.className} mx-auto mt-2 block w-fit max-w-full px-1 leading-[0.88] sm:mt-2.5 sm:leading-[0.9] md:mt-3`}
        style={{
          fontSize: "var(--script-size)",
          color: GOLD,
          textShadow: onBgGlow,
        }}
      >
        {subtitle}
      </span>
      <span className="sr-only">{subtitle}</span>
    </h1>
  )
}

function chapterTextFromParagraphs(paragraphs: readonly string[], celebrant: string) {
  return (
    <>
      {paragraphs.map((paragraph, index) => (
        <p
          key={index}
          className={
            paragraphs.length > 1 && index < paragraphs.length - 1 ? "mb-4" : undefined
          }
        >
          {formatStoryParagraph(paragraph, celebrant)}
        </p>
      ))}
    </>
  )
}

export function LoveStory() {
  const siteConfig = useSiteConfig()
  const loading = siteConfig.loadingScreen ?? defaultSiteConfig.loadingScreen
  const loveStory = siteConfig.loveStory ?? defaultSiteConfig.loveStory
  const isPlain = loading.display === "plain"
  const reduceMotion = useReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  // 0 when the section's top hits the bottom of the screen, 1 when its end leaves the top
  const { scrollYProgress } = useScroll({ target: rootRef, offset: ["start end", "end start"] })

  const celebrant = celebrantName(siteConfig)

  const chapters = useMemo(
    () => loveStory.chapters ?? defaultSiteConfig.loveStory.chapters,
    [loveStory.chapters],
  )

  return (
    <div
      id="love-story"
      ref={rootRef}
      className={`love-story-root ${theSeasons.variable} ${aboveTheBeyond.variable} relative min-h-screen w-full overflow-x-clip`}
      style={{ background: sectionBg }}
    >
      <LoveStoryMotifBackground progress={scrollYProgress} animate={!reduceMotion} rootRef={rootRef} />

      <header
        className="relative z-20 px-4 pb-6 pt-8 text-center sm:px-6 sm:pb-4 sm:pt-10 md:px-8 md:pt-12"
      >
        <motion.div
          className="relative mx-auto max-w-5xl @container/love-story"
          initial={reduceMotion ? false : { opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.75, ease: revealEase }}
        >
          <LoveStoryTitle title={loveStory.title} subtitle={loveStory.subtitle} />
        </motion.div>
      </header>

      {chapters.map((chapter, index) => (
        <StorySection
          key={`${chapter.image}-${index}`}
          title={chapter.title}
          theme={chapter.theme}
          layout={chapter.layout}
          imageSrc={chapter.image}
          text={chapterTextFromParagraphs(chapter.paragraphs, celebrant)}
          plain={isPlain}
          chapterIndex={index}
          isFirst={index === 0}
          isLast={index === chapters.length - 1}
          chapterLabelText={loveStory.chapterLabel}
          surface={isPlain ? "solid" : "pattern"}
        />
      ))}

      <footer
        className="relative z-20 px-4 pb-16 pt-8 text-center sm:px-6 sm:pb-20 sm:pt-10 md:pb-24 md:px-8 md:pt-12"
      >
        <motion.div
          className="relative mx-auto max-w-xl px-2"
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.75, delay: 0.08, ease: revealEase }}
        >
          <blockquote>
            <p
              className={`font-goudy-italic ${sectionType.textRelaxed} italic leading-relaxed`}
              style={{ color: WHITE, textShadow: onBgGlow }}
            >
              &ldquo;{loveStory.closingQuote}&rdquo;
            </p>
            <footer
              className={`font-goudy-italic mt-2 sm:mt-3 ${sectionType.label} not-italic tracking-wide`}
              style={{ color: GOLD, textShadow: onBgGlow }}
            >
              — {loveStory.closingCitation}
            </footer>
          </blockquote>
        </motion.div>
      </footer>
    </div>
  )
}
