import {
  proposalRoleDefinitions,
  proposalRoleIdAliases,
} from "@/content/proposal-roles"

export type TimelineIconName =
  | "arrival"
  | "rings"
  | "departure"
  | "cocktail"
  | "fireworks"
  | "dance"
  // Debut program icons
  | "sun"
  | "moon"
  | "crown"
  | "rose"
  | "gift"
  | "toast"
  | "candle"
  | "music"
  | "video"
  | "dinner"

export type AttireGroupId = "sponsors" | "entourage" | "guests"
// A palette color: "#9CAF88" or { name: "Sage", hex: "#9CAF88" }
export type AttireColor = string | { name: string; hex: string }

/* ============================================================================
   SOP — CREATING / UPDATING A DEBUT INVITATION
   ----------------------------------------------------------------------------
   This file is the single source of truth for the celebrant's content. Pages,
   metadata (link previews), robots.txt, sitemap.xml, QR codes, the table
   finder and proposal pages all read from here. Avoid hard-coding the
   celebrant's name, dates, URLs or image paths in components — add them here.

   Colors live in app/globals.css (→ "MOTIF COLORS — DEBUT"), not here.

   NEW INVITATION — work top to bottom:
     1. CELEBRANT       name + nickname + age ({celebrant} in any text → nickname)
     2. DATE & TIMES    debut date, day, guest arrival / program / end times
     3. VENUE           name, address, Google Maps link, photos;
                        VENUE_CARDS = labels on the Event Details venue card
     4. RSVP            deadline, coordinator, phone; HASHTAGS
     5. WEBSITE         SITE_URL = the live domain (keep the trailing "/").
                        LINK_PREVIEW_IMAGE = 1200×630 JPG for Facebook/Messenger.
                        NEXT_PUBLIC_SITE_URL (env, e.g. on Vercel) overrides SITE_URL.
     6. LOOK & FEEL     DISPLAY_MODE "plain" or "photos"
     7. SHARED IMAGES   monogram, name lettering, wax seal, theme song, CELEBRANT_PHOTOS
     8. googleAPI       new Apps Script / Form URLs for THIS celebrant's sheet —
                        never reuse a previous client's (guests would mix).
     9. SECTIONS        program flow, attire, reminders, FAQ, gift guide,
                        theme song, snap & share, socials.
    10. Search for "⚠ check" and replace anything still left over.

   BEFORE GOING LIVE:
     • Put every referenced file in /public (paths are case-sensitive on Vercel).
     • Run `npm run build` to catch typos.
     • Paste the live URL in https://developers.facebook.com/tools/debug/ and
       click "Scrape Again" so Facebook picks up the new title + preview image.
     • Test RSVP search, a test RSVP submission, messages and /table on mobile.

   CONVENTIONS:
     • Image paths start with "/" and are relative to /public.
     • "" on a decoration/image hides it; show: false hides a card/account/link.
     • Placeholders like {celebrant}, {name}, {deadline} are filled automatically —
       keep the braces when editing text.
     • ⚠ marks values that still need the client's confirmation.
   ============================================================================ */

/* ============================================================================
   QUICK SETUP — edit these first.
   Every section below reads from here, so one change updates the whole site
   (loader, envelope, hero, details, program, RSVP, FAQ, footer, …).
   ============================================================================ */

// ── The celebrant ───────────────────────────────────────────────────────────
const CELEBRANT = {
  fullName: "Althea Marie L. Sison",
  nickname: "Thea", // used everywhere as {celebrant}
  age: "18",
  ageWords: "Eighteen",
  title: "Debutante", // "The Debutante"
}

// ── Event details (from the client brief) ───────────────────────────────────
const EVENT = {
  type: "Debut",
  theme: "Tangled",
  motif: "Floating lanterns, a golden sun, wildflowers", // ⚠ check
  colors: "Pastels, Lavender & Gold",
  themeSong: { title: "Goth", artist: "Sidewalks and Skeletons" },
}

// ── Date & times ────────────────────────────────────────────────────────────
const EVENT_DATE = "December 13, 2026" // e.g. "June 5, 2027"
const EVENT_DAY = "Sunday"
const TIMES = {
  guestArrival: "4:30 PM", // ingress of guests (Event Details + reminders) ⚠ check
  program: "5:00 PM", // program proper — the countdown counts down to this
  end: "10:30 PM", // ⚠ check — not in the brief
}

// ── Venue ───────────────────────────────────────────────────────────────────
// The debut has one venue. RECEPTION_VENUE mirrors it so shared components keep working.
const VENUE = {
  name: "Aquamarine Recreational Center",
  address: "President Jose P. Laurel Hwy, Lipa City, Batangas",
  map: "https://maps.app.goo.gl/LA7Y7co2YzDkaoWs8",
  // Venue photos for the Event Details card ([] shows the black-velvet monogram panel)
  photos: ["/Details/recep (1).jpg", "/Details/recep (2).jpg", "/Details/recep (3).jpg"] as string[],
}
const CEREMONY_VENUE = VENUE
const RECEPTION_VENUE = VENUE

// ── Venue card (Event Details section) ──────────────────────────────────────
// layout:
//   "combined" = ONE card (use this for a debut — single venue)
//   "separate" = two cards (CEREMONY_VENUE + RECEPTION_VENUE)
// badge        = small pill on the photo
// sectionLabel = label above the venue name
// showDate     = show the big Month / Day / Year
// showArrival  = show "Arrival: <guest arrival time>" (otherwise "At <time>")
const VENUE_CARDS = {
  layout: "combined" as "separate" | "combined",
  combined: {
    badge: "The Debut",
    sectionLabel: "Venue",
    showDate: true,
    showArrival: true,
    // Time rows on the card, e.g. "Doors 7:00 PM | Program 7:30 PM"
    ceremonyLabel: "Program",
    receptionLabel: "Until",
    // true = also show the end time on the card
    showReceptionTime: true,
  },
  ceremony: {
    show: true,
    badge: "Program",
    sectionLabel: "Venue",
    showDate: true,
    showArrival: true,
  },
  reception: {
    show: false,
    badge: "After Glow",
    sectionLabel: "Venue",
    showDate: false,
    showArrival: false,
  },
}

// ── RSVP & contact ──────────────────────────────────────────────────────────
const RSVP = {
  deadline: "December 6, 2026", // ⚠ check — not in the brief
  coordinator: "{celebrant}'s family", // {celebrant} → nickname
  phone: "to be announced",
}
const HASHTAGS = ["#TheaTurns18", "#TheaTangledAtEighteen"] // ⚠ check

// ── Attire guide (Event Details → Attire Guidelines) ────────────────────────
// SHOW = which cards to display AND their order, top to bottom. Examples:
//   ["guests"]                            guests only
//   ["entourage", "guests"]               entourage (18 Roses etc.) + guests
//   []                                    hide the whole attire guide
// Each card: fill in only what you need — anything left "" or [] is hidden.
//   image:     illustration path in /public ("" = no image)
//   palette:   colors for this card — "#9CAF88" or { name: "Sage", hex: "#9CAF88" }
//   ladies / gentlemen:
//     label:     e.g. "Ladies", "Gentlemen" — leave "" to hide the heading (good for one inclusive blurb)
//     details:   the dress code text ("" hides this half of the card)
//     highlight: phrase inside details shown bold + underlined ("" for none)
// Brief: Tangled theme for the debutante; pastel colors for the guests
// Guest palette (matches /public/Details/attire.png)
const DRESS_CODE_PALETTE: AttireColor[] = [
  { name: "Soft White", hex: "#FFF8F2" },
  { name: "Pale Yellow", hex: "#FCE8C8" },
  { name: "Muted Pink", hex: "#EFCFCE" },
  { name: "Sage Green", hex: "#BEC6AF" },
  { name: "Pastel Blue", hex: "#D1D9E1" },
]

const ATTIRE = {
  show: ["guests"] as AttireGroupId[],

  sponsors: {
    title: "Family",
    image: "",
    palette: [] as AttireColor[],
    ladies: {
      label: "Ladies",
      details: "Formal gowns or cocktail dresses in soft pastel shades.",
      highlight: "Formal Gowns",
    },
    gentlemen: {
      label: "Gentlemen",
      details: "Barong or suit with a pastel accent.",
      highlight: "Barong or suit",
    },
  },

  entourage: {
    title: "18 Roses · Treasures · Cheers",
    image: "",
    palette: [] as AttireColor[],
    ladies: {
      label: "Ladies",
      details: "Formal dresses in pastel colors — short length is welcome.",
      highlight: "Formal Dresses",
    },
    gentlemen: {
      label: "Gentlemen",
      details: "Suit or long-sleeved dress shirt in a pastel tone with tailored slacks.",
      highlight: "Suit",
    },
  },

  guests: {
    title: "Guests",
    image: "/Details/attire.png", // guest attire guide: gowns + suits in the palette colors
    palette: DRESS_CODE_PALETTE,
    ladies: {
      label: "",
      details:
        "Please dress in soft pastel colors. Formal gowns and dresses for the ladies; suits or a dress shirt with slacks for the gentlemen.\n\nChoose from soft white, pale yellow, muted pink, sage green, or pastel blue — the gentle colors of a garden in bloom.",
      highlight: "pastel colors",
    },
    gentlemen: {
      label: "",
      details: "",
      highlight: "",
    },
  },
}

// ── Website address (used for QR codes, link previews, table finder) ────────
// NEXT_PUBLIC_SITE_URL (env) overrides this when set.
const SITE_URL = "https://thea-debut.weddinginvitationrsvp.com/" // ⚠ check — set the live domain
// Image shown when the link is shared (Facebook, Messenger, Viber, X, …) — 1200×630 JPG in /public
const LINK_PREVIEW_IMAGE = "/Details/LinkPreview.png" // ⚠ check — replace with a debut preview image

// Site address with env override applied and no trailing slash — no need to edit
export const canonicalSiteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? SITE_URL).replace(/\/$/, "")

// ── Look & feel ─────────────────────────────────────────────────────────────
// "plain"  = no photos anywhere: pearl pattern backgrounds, gold ornaments,
//            hides photo-only blocks (best until the debut photos arrive)
// "photos" = celebrant photos on the loader, envelope, hero, messages,
//            reminders, snap & share and the closing section
const DISPLAY_MODE = "photos" as "photos" | "plain"

// ── Shared images ───────────────────────────────────────────────────────────
const BRAND = {
  monogram: "/monogram/monogram.png", // baroque sun + moon "Y" (tinted per section)
  // Name lettering image (loader, envelope, proposals). "" = name in script text
  nameImage: "",
  seal: "/monogram/sealnew.png", // envelope wax seal
  // Theme song — drop the MP3 into /public/background_music with this exact name
  backgroundMusic: "/background_music/Sidewalks and Skeletons - GOTH (Lyrics) (1).mp3", // ⚠ check — file not added yet
}

// Celebrant photos used in "photos" mode (loader, envelope, hero, reminders,
// snap & share, closing) — Thea's debut shoot in /public/mobile-background.
// The /gallery page reads every file in /public/mobile-background and /public/desktop-background.
const CELEBRANT_PHOTOS = Array.from(
  { length: 22 },
  (_, i) => `/mobile-background/debut (${i + 1}).webp`,
)
// Favorites picked for specific spots (index = file number − 1)
const PHOTO = (n: number) => CELEBRANT_PHOTOS[n - 1]
// Sliding marquee background (loader + envelope) — every photo actually in /public/mobile-background
const MOBILE_BACKGROUND_NUMBERS = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22,
  23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34,
]
const MARQUEE_PHOTOS = MOBILE_BACKGROUND_NUMBERS.map((n) => `/mobile-background/debut (${n}).webp`)
// Curated set for My Story + the Gallery section (photo 12 was removed)
const FEATURED_PHOTO_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18]
const FEATURED_PHOTOS = FEATURED_PHOTO_NUMBERS.map((n) => `/mobile-background/debut (${n}).webp`)

// ── Decorations ─────────────────────────────────────────────────────────────
// The botanical PNGs are tinted antique gold by --deco-filter in app/globals.css.
// Change a path here to swap it on every section at once.
// To change ONE section only, override it there, e.g. decos: { ...SECTION_DECOS, footerVine: "" }
const DECOR = {
  cornerTopLeft: "/deco/top-left-deco.png",
  cornerTopRight: "/deco/top-right-deco.png",
  cornerBottomLeft: "/deco/bottom-left-deco.png",
  cornerBottomRight: "/deco/bottom-right-deco.png",
  headerOrnament: "/deco/lovestorydeco/Elegant-Eucalyptus-centerdot.png", // small sprig above titles
  footerVine: "/deco/lovestorydeco/Elegant-Eucalyptus-bottom.png", // long vine at section ends
  sideLeft: "/deco/lovestorydeco/Elegant-Eucalyptus-Left.png", // side sprigs
  sideRight: "/deco/lovestorydeco/Elegant-Eucalyptus-Right.png",
}

// The four corners as one set
const CORNER_DECOS = {
  topLeft: DECOR.cornerTopLeft,
  topRight: DECOR.cornerTopRight,
  bottomLeft: DECOR.cornerBottomLeft,
  bottomRight: DECOR.cornerBottomRight,
}

// Default decoration set used by most sections (corners + ornament + vine)
const SECTION_DECOS = {
  ...CORNER_DECOS,
  headerOrnament: DECOR.headerOrnament,
  footerVine: DECOR.footerVine,
}

/* ============================================================================
   SECTIONS — wording and per-section options. Values above are referenced here.
   ============================================================================ */

// Principal sponsors Google Apps Script — used by the main page and /inviteone
// ⚠ check — every googleAPI URL below still points to the template's sheets.
const SPONSORS_API = "https://script.google.com/macros/s/AKfycbz0Ndy92Ddr9oFPKABEOYsvsO6KUXl4kk-JaPhewoYgMpmW_wGIrel0P7-Vx6elbcs/exec"

export const siteConfig = {
  siteUrl: SITE_URL,
  linkPreviewImage: LINK_PREVIEW_IMAGE,
  // The celebrant — read by every section. {celebrant} in any text → nickname.
  celebrant: {
    ...CELEBRANT,
    monogram: BRAND.monogram,
  },
  event: EVENT,
  // Navbar links (components/navbar.tsx) — same order as the sections on the page.
  // wideOnly: shown in the desktop bar only on extra-wide screens (always in the phone menu).
  nav: {
    links: [
      { href: "#home", label: "Home" },
      { href: "#welcome", label: "Welcome", wideOnly: true },
      { href: "#love-story", label: "My Note" },
      { href: "#countdown", label: "Countdown", wideOnly: true },
      { href: "#gallery", label: "Gallery" },
      { href: "#messages", label: "Messages" },
      { href: "#details", label: "Details" },
      { href: "#wedding-timeline", label: "Program" },
      { href: "#entourage", label: "Entourage" },
      { href: "#guest-list", label: "RSVP" },
      { href: "#guests", label: "Guests" },
      { href: "#faq", label: "FAQ" },
      { href: "#registry", label: "Gifts" },
      { href: "#playlist", label: "Theme Song" },
      { href: "#snap-share", label: "Snap & Share" },
      { href: "#see-you-there", label: "See You There", wideOnly: true },
    ] as { href: string; label: string; wideOnly?: boolean }[],
  },
  // Legacy shape kept for the dashboard / Google Sheet merge — mirrors the celebrant.
  couple: {
    bride: CELEBRANT.fullName,
    brideNickname: CELEBRANT.nickname,
    groom: "",
    groomNickname: "",
    monogram: BRAND.monogram,
    backgroundMusic: BRAND.backgroundMusic,
  },
  googleAPI:{
    messageForm: "https://docs.google.com/forms/d/e/1FAIpQLSeiWYHZH0Cikyw56VpmboL81080FtEM2qTA5wk37GRde7MEMQ/formResponse", // ⚠ check
    message: "https://script.google.com/macros/s/AKfycbwJopsjlONOJgczhBqj-NT89Vxo5RiBCN5OIxVd5ZNJeb5h4oDAZCLZO9d66C56NR81HA/exec", // ⚠ check
    guestList: "https://script.google.com/macros/s/AKfycbyAql9Jraj7bDw0tOa17fRPXzZafjPqCrNSkBXyZi1iBSf2cPE5vH6CCqbzx1Qwx_j9wg/exec", // ⚠ check
    guestRequest: "https://script.google.com/macros/s/AKfycbx8v7bDxuk45mf_HLYhpE4T_jjJH8tVuJTDwq6vf3UDXOv0hnSMfZ3Wv2X2eFUs7EIehA/exec", // ⚠ check
    entourage: "https://script.google.com/macros/s/AKfycbwmtA5nr4Qd-r_4GUzDl-FN139c9YHZ7Ji5ckyDemdN7NfRtXtZ3kzlSmwqMR0zlwPm2w/exec", // ⚠ check
    sponsors: SPONSORS_API,
    // Principal sponsors shown on /inviteone and /invitetwo (entourage section)
    sponsorsInviteOne: SPONSORS_API,
    sponsorsInviteTwo: "https://script.google.com/macros/s/AKfycbz0Ndy92Ddr9oFPKABEOYsvsO6KUXl4kk-JaPhewoYgMpmW_wGIrel0P7-Vx6elbcs/exec",
    googleShare: "https://docs.google.com/spreadsheets/d/1uNdninGTgugmzspWeI0UdSXtSNWIUprPsLVjHMl-inM/edit?usp=sharing", // ⚠ check
    videoMessageForm:
      "https://docs.google.com/forms/d/e/1FAIpQLSfeGlEl4CMXWefdvCw6AOPHFS1ROku_rs-Gbofa2LkVJ0sLGQ/viewform",
  },
  wedding: {
    date: EVENT_DATE,
    time: TIMES.program,
    venue: VENUE.name,
    tagline: `is turning ${CELEBRANT.age}`,
    theme: EVENT.theme,
    motif: EVENT.colors,
  },
  // Top hero on the main page (components/sections/hero.tsx)
  hero: {
    srTitle: "Tangled: {celebrant} XVIII — you're invited to {celebrant}'s debut",
    titleMain: "Tangled", // big serif line
    titleScript: "{celebrant} XVIII", // script line overlapping it
    eyebrow: "A night of floating lanterns & wildflowers",
    countdownHeading: "Until the eighteenth chapter begins",
    countdownLabels: { days: "Days", hours: "Hours", minutes: "Minutes", seconds: "Seconds" },
  },
  // Welcome letter (components/sections/welcome.tsx)
  welcome: {
    title: "Welcome",
    script: "to my eighteenth",
    paragraphs: [
      "Dear family and friends — eighteen years ago, my story began in your arms. Tonight, under a sky of floating lanterns, I step into a brand-new chapter, and there is no one I would rather have beside me than you.",
      "Inside this invitation you will find everything for the evening: the program, the venue, the dress code, and a few gentle reminders. Come in soft pastels — dressed in whatever makes you feel like yourself — and bring your warmest smile for a night of lanterns, flowers, and music.",
      "Thank you for every lesson, every laugh, and every prayer that carried me here. Sharing this night with the people who shaped me is the most beautiful gift I could ask for.",
    ],
    signOff: "With all my love and gratitude,",
    signature: "{celebrant}",
  },
  // Opening "Save the Date" loading screen (components/loader/LoadingScreen.tsx).
  // Styled like a royal-purple soirée poster: celebrant name as the big serif title,
  // pearls + gold details, a two-column "highlights" row and a three-column details row.
  loadingScreen: {
    // "photos" = sliding photo background + photo date cards
    // "plain"  = no photos: purple velvet backdrop with pearls + engraved date
    display: DISPLAY_MODE,
    // Colors used when display is "plain"
    plainTheme: {
      background: "var(--color-welcome-bg)",
      text: "var(--color-welcome-text)",
      accent: "var(--color-welcome-gold)",
    },
    // Sliding background photos (display: "photos"); files live in /public
    backgroundPhotos: MARQUEE_PHOTOS,
    // Poster corners: small caps at the very top (left sits beside the monogram). "" hides one.
    topLeft: "The Debut · XVIII",
    topRight: "Aquamarine · Lipa City",
    headline: "Save the Date",
    // {days} is replaced with the number of days left before the debut
    countdownText: "{days} nights until the lanterns rise",
    countdownOneDayText: "One night until the lanterns rise",
    countdownTodayText: "Tonight, the lanterns rise for {celebrant}",
    countdownPastText: "Thank you for celebrating her eighteenth",
    coupleNameImage: BRAND.nameImage,
    // Shown in the three date cards (Month / Day / Year), left to right (display: "photos")
    photos: ["/box/box (1).png", "/box/box (2).png", "/box/box (3).png"],
    dateLabels: ["Month", "Day", "Year"],
    // Wording around the celebrant's name (both modes; "" to hide a line)
    plainInvite: {
      ornament: DECOR.headerOrnament, // sprig on the envelope letter ("" = none)
      lineAbove: "Like lanterns lighting up the sky, you are invited to celebrate the debut of",
      lineBelow: "",
    },
    // Two numbered highlights, like a poster's "01 / 02" offers ([] hides the row)
    highlights: [
      { label: "Dress Code", text: "Soft pastels — come in bloom" },
      { label: "The Evening", text: "An enchanted garden of lanterns" },
    ],
    // Bottom details row — {guestsTime}, {programTime}, {endTime}, {venue} are filled in
    showCeremonyDetails: true,
    details: [
      { label: "Doors", value: "{guestsTime}" },
      { label: "Venue", value: "{venue}" },
      { label: "Until", value: "{endTime}" },
    ],
    // Used by the envelope (components/loader/Hero.tsx)
    eyebrow: "You are invited",
    message: "An enchanted evening of lanterns & blooms",
    // Rotates under the progress bar while the invitation loads
    statusMessages: [
      "Weaving flowers into her braid",
      "Gathering the garden blooms",
      "Polishing the golden lanterns",
      "Letting the lanterns rise",
    ],
    durationMs: 10000,
    // Invitation envelope (components/loader/Hero.tsx) — shares display + photos with loader above
    hintText: "Break the seal & let the lanterns rise",
    enterButtonText: "Step Into the Evening",
    sealImage: BRAND.seal,
    // Letter(s) on the code-drawn wax seal, used only when sealImage is "" ("" = celebrant's initial)
    sealMonogram: "T",
    cornerDecos: { ...CORNER_DECOS },
  },
  // Letters section (components/sections/love-story.tsx + StorySection)
  // Plain mode shows each note as a card; photos mode adds the chapter image.
  loveStory: {
    title: "My Story",
    subtitle: "eighteen years in the making",
    // Word before each card's number, e.g. "Chapter 01"
    chapterLabel: "Chapter",
    closingQuote:
      "For I know the plans I have for you, plans to give you hope and a future.",
    closingCitation: "Jeremiah 29:11",
    eucalyptusDecos: {
      topLeft: DECOR.sideLeft,
      bottomRight: DECOR.sideRight,
      timelineTop: DECOR.headerOrnament,
      sectionBottom: DECOR.footerVine,
    },
    // One chapter per photo — public/mobile-background/debut (n).webp (photo 12 is not used)
    chapters: [
      {
        // 1
        title: "Once Upon a Time",
        theme: "light" as const,
        layout: "image-left" as const,
        image: PHOTO(1),
        paragraphs: [
          "Every story begins somewhere. Mine began eighteen years ago, wrapped in love and surrounded by people who believed in me before I could even say their names.",
        ],
      },
      {
        // 2
        title: "Roses for My Family",
        theme: "dark" as const,
        layout: "image-right" as const,
        image: PHOTO(2),
        paragraphs: [
          "To my family, these blooms are for you. Every good thing in me started with your patience, your sacrifices, and the way you never stopped believing in me.",
        ],
      },
      {
        // 3
        title: "Pages I Keep Close",
        theme: "light" as const,
        layout: "image-left" as const,
        image: PHOTO(3),
        paragraphs: [
          "Some memories I hold like a favorite book: bedtime stories, warm kitchen talks, and lessons I didn't understand until much later. I reread them often, and they still make me smile.",
        ],
      },
      {
        // 4
        title: "Gathering Little Joys",
        theme: "dark" as const,
        layout: "image-right" as const,
        image: PHOTO(4),
        paragraphs: [
          "I learned early that happiness is collected in small handfuls: a shared snack, an inside joke, a sunny afternoon with nowhere to be. I've been filling my basket ever since.",
        ],
      },
      {
        // 5
        title: "A Heart That Kept Growing",
        theme: "light" as const,
        layout: "image-left" as const,
        image: PHOTO(5),
        paragraphs: [
          "With every birthday, my world got a little bigger and my heart learned to make room: for new friends, new places, and new dreams.",
        ],
      },
      {
        // 6
        title: "Learning to Twirl",
        theme: "dark" as const,
        layout: "image-right" as const,
        image: PHOTO(6),
        paragraphs: [
          "Somewhere between scraped knees and school recitals, I learned to stop worrying about falling and simply enjoy the dance.",
        ],
      },
      {
        // 7
        title: "Lessons by Lantern Light",
        theme: "light" as const,
        layout: "image-left" as const,
        image: PHOTO(7),
        paragraphs: [
          "School taught me more than lessons. Late-night studying, group projects, and teachers who pushed me showed me that hard work lights the way forward.",
        ],
      },
      {
        // 8
        title: "Friends Who Feel Like Home",
        theme: "dark" as const,
        layout: "image-right" as const,
        image: PHOTO(8),
        paragraphs: [
          "To the friends who laughed until we cried and stayed when things got hard, you turned ordinary days into my favorite memories.",
        ],
      },
      {
        // 9
        title: "The Quiet Seasons",
        theme: "light" as const,
        layout: "image-left" as const,
        image: PHOTO(9),
        paragraphs: [
          "Not every chapter was easy. Some days were heavy, but each one taught me that I'm stronger than I thought, and that it's okay to ask for help.",
        ],
      },
      {
        // 10
        title: "Held by Grace",
        theme: "dark" as const,
        layout: "image-right" as const,
        image: PHOTO(10),
        paragraphs: [
          "Through every season, God has been faithful. I've felt His love in answered prayers and in every person He placed beside me.",
        ],
      },
      {
        // 11
        title: "Reaching a Little Higher",
        theme: "light" as const,
        layout: "image-left" as const,
        image: PHOTO(11),
        paragraphs: [
          "I'm learning to dream out loud and reach for things that once felt too far away. Thank you for lifting me up every time I stretched.",
        ],
      },
      {
        // 12
        title: "Finding My Own Light",
        theme: "dark" as const,
        layout: "image-right" as const,
        image: PHOTO(13),
        paragraphs: [
          "Little by little, I'm discovering who I am: what I love, what I stand for, and the voice that's truly mine.",
        ],
      },
      {
        // 13
        title: "Standing Tall",
        theme: "light" as const,
        layout: "image-left" as const,
        image: PHOTO(14),
        paragraphs: [
          "I'm still the same girl who loved stories and flowers, just a little braver now, and ready to take on whatever comes next.",
        ],
      },
      {
        // 14
        title: "Packed with Love",
        theme: "dark" as const,
        layout: "image-right" as const,
        image: PHOTO(15),
        paragraphs: [
          "Wherever life takes me, I'll carry what you've given me: your advice, your prayers, and the memories we've made together.",
        ],
      },
      {
        // 15
        title: "Blooming in My Own Time",
        theme: "light" as const,
        layout: "image-left" as const,
        image: PHOTO(16),
        paragraphs: [
          "I've learned not to rush my story. Like every flower in this garden, I'm growing at my own pace, and I'm grateful for every season.",
        ],
      },
      {
        // 16
        title: "With a Grateful Heart",
        theme: "dark" as const,
        layout: "image-right" as const,
        image: PHOTO(17),
        paragraphs: [
          "Every hug, every lesson, and every prayer brought me here. If you're reading this, you are part of my story, and I'm so thankful you are.",
        ],
      },
      {
        // 17
        title: "Tonight, a New Chapter",
        theme: "light" as const,
        layout: "image-left" as const,
        image: PHOTO(18),
        paragraphs: [
          "Tonight I turn eighteen and begin a brand-new chapter. There's no one I'd rather celebrate with than you. Come dance, raise a glass, and make this memory with me.",
          "With love and gratitude, {celebrant}",
        ],
      },
    ],
  },
  // Gallery section (components/sections/gallery.tsx — not on the main page by default)
  gallery: {
    eyebrow: "My Moments",
    title: "Gallery",
    subtitle: "eighteen years of memories",
    description:
      "From my very first steps to this new chapter — every photo holds a memory I treasure.",
    footnote:
      "More pictures will be added after the debut. Please check back — this gallery is still growing.",
    buttonText: "View Full Gallery",
    buttonHref: "/gallery",
    decos: { ...SECTION_DECOS },
    images: FEATURED_PHOTOS.map((image) => ({ image, text: "" })),
  },
  // Countdown section (components/sections/countdown.tsx)
  countdown: {
    title: "Counting Down",
    script: "to my eighteenth",
  },
  // Event details section (components/sections/details.tsx)
  // Venue name, address, date, times, map and photos come from VENUE above.
  // In reminder text, {guestsTime}, {ceremonyTime} and {endTime} are filled in.
  eventDetails: {
    eyebrow: "The Celebration",
    title: "Event Details",
    subtitle: "the night of my debut",
    description: "Everything you need to know for an unforgettable night.",
    decos: { ...SECTION_DECOS },
    venues: VENUE_CARDS,
    labels: {
      arrival: "Arrival",
      at: "At",
      scanForDirections: "Scan for directions",
      getDirections: "Get Directions",
      copyAddress: "Copy Address",
      copied: "Copied!",
    },
    attire: {
      title: "Attire Guidelines",
      description:
        "Soft pastels, in whatever silhouette feels like you — dresses, pants, suits, and separates are all welcome.",
      paletteTitle: "Dress Code Palette",
      paletteSubtitle: "Pastel Colors",
      colorGuideTitle: "Color Guide",
      colorGuideNote:
        "Our theme is Tangled. Guests, please wear pastel colors — how dressy you go is entirely up to you.",
      // Order and visibility come from ATTIRE.show (skips blanks, typos and repeats)
      groups: ATTIRE.show
        .filter((id, i, list) => ["sponsors", "entourage", "guests"].includes(id) && list.indexOf(id) === i)
        .map((id) => ({ id, ...ATTIRE[id] })),
      palette: DRESS_CODE_PALETTE,
    },
    reminders: {
      title: "Gentle Reminders",
      description: "A few thoughtful notes so everyone can enjoy the night.",
      // 5 photos: the 1st sits in the center of the deck, two fan out on each side
      images: [29, 30, 31, 32, 33].map((n) => `/mobile-background/debut (${n}).webp`),
      // showPalette: shows the dress code palette after the first paragraph
      items: [
        {
          title: "Dress Code",
          variant: "accent" as "accent" | "soft",
          showPalette: true,
          paragraphs: [
            "Please wear pastel colors. Dresses, gowns, suits, slacks, or separates are all welcome — pants or a dress, your choice. Short lengths are welcome.",
          ],
        },
        {
          title: "Arrival",
          variant: "soft" as "accent" | "soft",
          showPalette: false,
          paragraphs: [
            "Doors open at {guestsTime}. Please arrive on time so you can find your seat and settle in before the program begins at {ceremonyTime}.",
          ],
        },
        {
          title: "Capture the Night",
          variant: "accent" as "accent" | "soft",
          showPalette: false,
          paragraphs: [
            "Photos are welcome! Please give way to the official photographers during the entrance, the 18 Roses and the candle blowing so every moment is captured beautifully.",
          ],
        },
        {
          title: "After Glow",
          variant: "soft" as "accent" | "soft",
          showPalette: false,
          paragraphs: [
            "Stay for the after glow from 10:00 PM until midnight — the night ends at {endTime}.",
          ],
        },
      ],
    },
  },
  // Program flow (components/sections/wedding-timeline.tsx) — from the client brief
  weddingTimeline: {
    kicker: "December 13 · 4:30 PM until 10:30 PM",
    title: "Program",
    subtitle: "the night unfolds",
    description:
      "From the first welcome to the final farewell, here is how we will spend this magical night together.",
    quote: "She is clothed in strength and dignity, and she laughs without fear of the future.",
    quoteCitation: "Proverbs 31:25",
    // Optional corner decorations — leave "" to hide
    decos: {
      topLeft: "",
      topRight: "",
      bottomLeft: "",
      bottomRight: "",
    },
    // Each event — shown top to bottom in this order (move a block to reorder):
    //   show:     false = hide it (kept here to edit later)
    //   location: text under the title; {ceremony} / {reception} → venue name ("" to hide)
    //   image:    line-art illustration in /public/debut-timeline (black on transparent,
    //             shown pearl-white); "" uses the icon instead
    //   icon:     "sun" | "moon" | "crown" | "rose" | "gift" | "toast" | "candle" |
    //             "music" | "video" | "dinner" | "arrival" | "dance" | "departure" | …
    //   description: optional extra line ("" to hide)
    events: [
      {
        show: true,
        time: "4:30 – 5:00 PM",
        title: "Ingress of Guests",
        description: "",
        location: "",
        image: "/debut-timeline/message.png",
        icon: "arrival" as TimelineIconName,
      },
      {
        show: true,
        time: "5:00 – 5:30 PM",
        title: "Welcoming & Introduction of the Debutante",
        description: "",
        location: "",
        image: "/debut-timeline/welcome-remarks.png",
        icon: "sun" as TimelineIconName,
      },
      {
        show: true,
        time: "5:30 – 5:45 PM",
        title: "Performance",
        description: "",
        location: "",
        image: "/debut-timeline/debutant-speech.png",
        icon: "music" as TimelineIconName,
      },
      {
        show: true,
        time: "5:45 – 5:55 PM",
        title: "Pre-Debut Video",
        description: "",
        location: "",
        image: "/debut-timeline/Processional.png",
        icon: "video" as TimelineIconName,
      },
      {
        show: true,
        time: "5:55 – 6:00 PM",
        title: "Entrance of the Debutante",
        description: "",
        location: "",
        image: "/debut-timeline/assembly.png",
        icon: "crown" as TimelineIconName,
      },
      {
        show: true,
        time: "6:00 – 6:30 PM",
        title: "18 Roses · 18 Cheers",
        description: "",
        location: "",
        image: "/debut-timeline/18roses-candle-lighting.png",
        icon: "rose" as TimelineIconName,
      },
      {
        show: true,
        time: "6:30 – 6:40 PM",
        title: "Blowing of Candle & Toast",
        description: "",
        location: "",
        image: "/debut-timeline/Invocation.png",
        icon: "candle" as TimelineIconName,
      },
      {
        show: true,
        time: "6:40 – 7:30 PM",
        title: "Food & Socializing",
        description: "",
        location: "",
        image: "/debut-timeline/dinner.png",
        icon: "dinner" as TimelineIconName,
      },
      {
        show: true,
        time: "7:30 – 9:30 PM",
        title: "After Glow",
        description: "",
        location: "",
        image: "/debut-timeline/dance-party.png",
        icon: "dance" as TimelineIconName,
      },
      {
        show: true,
        time: "9:30 – 10:30 PM",
        title: "Egress",
        description: "",
        location: "",
        image: "/debut-timeline/end-program.png",
        icon: "moon" as TimelineIconName,
      },
    ],
  },
  // Debut entourage (components/sections/entourage.tsx)
  // Names and roles come from the Google Sheet (googleAPI.entourage) — use the
  // RoleCategory values listed in categoryOrder below.
  entourage: {
    // ⚠ Shown on request while googleAPI.entourage still points to the template's
    // sheet — it lists a previous client's wedding party (Parents of the Groom/Bride,
    // Best Man, …). Swap in Thea's own sheet before sharing the invitation.
    show: true,
    eyebrow: "My Eighteen",
    title: "The Entourage",
    subtitle: "roses, treasures & cheers",
    description: "Honoring the people who shaped my first eighteen years",
    coupleKicker: "The Debutante",
    coupleLine: "Eighteen years of grace",
    coupleHeading: "The Celebrant",
    celebrantRole: "Debutante",
    // Kept for the template — not shown on a debut
    groomRole: "",
    brideRole: "Debutante",
    loadingText: "Loading the entourage...",
    retryingText: "Still gathering the entourage. Trying again...",
    errorText: "Unable to load the entourage",
    retryText: "Try again",
    // Sheet RoleCategory values shown in this order (anything else shows after them)
    categoryOrder: [
      "Parents of the Debutante",
      "Escort",
      "18 Roses",
      "One of My 18 Roses",
      "18 Candles",
      "One of My 18 Candles",
      "18 Treasures",
      "One of My 18 Treasures",
      "18 Cheers",
      "One of My 18 Cheers",
      "Cotillion",
      "Cotillion Dancer",
    ],
    // Leave any path "" to hide that decoration
    decos: { ...SECTION_DECOS },
    // Rename any heading shown in the entourage card: "Heading as shown": "Your text"
    headingLabels: {
      "Parents of the Debutante": "Parents of the Debutante",
      Escort: "Escort",
      "18 Roses": "18 Roses",
      "18 Candles": "18 Candles",
      "18 Treasures": "18 Treasures",
      "18 Cheers": "18 Cheers",
      Cotillion: "Cotillion Dancers",
      // Category names as written in the entourage sheet
      "One of My 18 Roses": "18 Roses",
      "One of My 18 Candles": "18 Candles",
      "One of My 18 Treasures": "18 Treasures",
      "One of My 18 Cheers": "18 Cheers",
      "Cotillion Dancer": "Cotillion Dancers",
    } as Record<string, string>,
  },
  // RSVP / guest list (components/sections/guest-list.tsx) — card, search, RSVP form and all modals.
  // Placeholders: {name}, {count}, {n}, {celebrant}. The deadline comes from details.rsvp.deadline.
  rsvp: {
    headerOrnament: DECOR.headerOrnament, // "" to hide
    title: "RSVP",
    script: "Will you be there",
    intro: "Kindly confirm your attendance so a seat can be saved for you on this magical night.",
    deadlineLabel: "RSVP Deadline",
    openButton: "Tap here to respond",
    search: {
      title: "RSVP",
      script: "Find your Name",
      placeholder: "Begin with your first name",
      loading: "Preparing the guest list. We'll keep trying until names appear.",
      refine: "Keep typing to refine results",
      notFoundTitle: "Not finding your name?",
      notFoundText: "I'd love to have you there. Send a request to join the celebration.",
      requestButton: "Request to Join",
    },
    invite: {
      title: "You are Invited",
      scriptFallback: "to my debut",
      greeting: "Hello {name}, you are invited to {celebrant}'s debut!",
      seats: "We've reserved {count} for you.",
      seatSingular: "seat",
      seatPlural: "seats",
    },
    responded: {
      title: "Thank You for Responding!",
      text: "Your RSVP is in — I can't wait to celebrate with you!",
      attending: "You're Attending!",
      declined: "Unable to Attend",
      guestCountLabel: "Number of Guests",
      closeButton: "Close",
    },
    form: {
      attendLabel: "Can you attend? *",
      yes: "Yes!",
      no: "Sorry, No",
      companionsLabel: "Who's Coming With You?",
      companionsHint: "Please provide names and relationships for your {count} additional {guests}",
      guestSingular: "guest",
      guestPlural: "guests",
      companionTitle: "Guest {n}",
      companionNameLabel: "Full Name",
      companionNamePlaceholder: "Name of guest {n}",
      relationshipLabel: "Relationship with {name}",
      relationshipFallbackName: "Primary Guest",
      relationshipPlaceholder: "e.g., Spouse, Friend, Child, Parent",
      relationshipOptions: ["Spouse", "Partner", "Child", "Parent", "Sibling", "Friend"],
      companionProgress: "Guest {n} of {total}",
      companionsAdded: "{done} of {total} added",
      prevButton: "Back",
      nextButton: "Next guest",
      phoneLabel: "Phone Number *",
      phonePlaceholder: "09XX XXX XXXX",
      phoneNote: "For debut updates only. Your number stays private and will never be shown to other guests.",
      submitting: "Submitting...",
      submit: "Submit RSVP",
    },
    phoneAlert: {
      title: "A phone number is needed",
      paragraphs: [
        "We ask for your number so we can reach you with important updates — seating, timing, or anything you may need on the night.",
        "Your number will not appear on this invitation and will not be shared with other guests. It is kept private and used only by the family and coordinators.",
      ],
      button: "Add my number",
    },
    success: {
      title: "RSVP Confirmed",
      attending: "I'm so happy you'll be there — your seat is saved!",
      declined: "You'll be missed, but thank you for letting me know.",
      neutral: "Thank you for your response!",
      messagePrompt:
        "Before you go, leave a message for {celebrant} — your words will be a keepsake from her eighteenth.",
      messageButton: "Leave a Message",
      laterButton: "Maybe later — close",
    },
    request: {
      title: "Request",
      script: "to join",
      greetingNamed: "Hi {name} — want to celebrate with us? Send a request!",
      greeting: "Want to celebrate with us? Send a request!",
      optional: "(Optional)",
      nameLabel: "Full Name *",
      namePlaceholder: "Enter your full name",
      emailLabel: "Email Address",
      emailPlaceholder: "your.email@example.com",
      phoneLabel: "Phone Number",
      phonePlaceholder: "+63 912 345 6789",
      guestsLabel: "Number of Guests *",
      guestsPlaceholder: "How many guests?",
      messageLabel: "Message",
      messagePlaceholder: "Share why you'd like to join...",
      submitting: "Submitting...",
      submit: "Send Request",
      sentTitle: "Request Sent!",
      sentText: "Your request has been received",
      sentSubtext: "The family will review it and get back to you soon",
      autoClose: "This will close automatically",
    },
    messages: {
      thankYou: "Thank you for your response!",
      requestSubmitted: "Request submitted! The family will review and get back to you.",
      loadFailed: "Failed to load guest list",
      selectAttendance: "Please select if you can attend",
      nameRequired: "Name is required",
      requestFailed: "Failed to submit request. Please try again.",
      submitFailed: "We couldn't save your RSVP. Please check your connection and try again.",
    },
  },
  // Messages section (components/sections/messages.tsx)
  messages: {
    title: "Love Notes",
    script: "for the debutante",
    description: "Share a note, a wish, or a prayer for {celebrant}. Every message becomes a keepsake from her eighteenth.",
    formTitle: "Share Your Wishes",
    formSubtitle: "Leave a note for {celebrant} to read and keep.",
    messagePlaceholder: "Write your wishes, prayer, or kind words for {celebrant}...",
    wallTitle: "Messages from Loved Ones",
    wallSubtitle: "Warm words from family and friends",
  },
  // Messages wall (components/sections/message-wall-display.tsx)
  // Small decorations on each message card — leave "" to hide
  messageWall: {
    emptyText: "Be the first to leave a note for the debutante.",
    cardDecos: {
      topRight: DECOR.cornerTopRight,
      bottomLeft: "",
    },
  },
  // Book of guests (components/sections/book-of-guests.tsx) — confirmed guests come from the guest list API.
  bookOfGuests: {
    title: "Book of Guests",
    subtitle: "celebrating with me",
    description:
      "Meet the cherished people joining the celebration — your presence makes this night truly special.",
    statsEyebrow: "The Celebration",
    guestSingular: "Guest",
    guestPlural: "Guests",
    statsCaption: "Celebrating With Me",
    rsvpSingular: "RSVP",
    rsvpPlural: "RSVPs",
    partySingular: "Party",
    partyPlural: "Parties",
    thankYou: "Thank you for confirming your RSVP — your presence means the world to me.",
    updatedLabel: "Updated",
    refreshLabel: "Refresh guest counts",
    listEyebrow: "Joining Us",
    listDescription: "A glimpse of the wonderful guests celebrating with me",
    vipLabel: "VIP",
    noTable: "No Table Yet",
    companionsLabel: "With Them",
    companionsMore: "+{count} more",
    companionsLess: "Show less",
    confirmedLabel: "Confirmed",
    emptyTitle: "Guest list updating",
    emptyText: "Confirmed guests will appear here as RSVPs come in.",
    cardsPerView: 4,
    decos: { ...SECTION_DECOS },
  },
  // FAQ (components/sections/faq.tsx)
  // In answers you can use:
  //   {deadline}    → details.rsvp.deadline
  //   {coordinator} → details.rsvp.coordinator
  //   {contact}     → " at <phone>" when details.rsvp.phone is set (empty while "to be announced")
  //   {celebrant}   → celebrant nickname
  //   [link text](#section-id) → a link that smoothly scrolls to that section
  //   A blank line (\n\n) starts a new paragraph; lines starting with "• " show as a bulleted list
  faq: {
    eyebrow: "Before the Night",
    title: "Frequently Asked Questions",
    subtitle: "everything you need to know",
    description:
      "Everything you need to know before the night, so all that's left is to arrive, celebrate, and make memories with me.",
    decos: { ...SECTION_DECOS },
    // In answers: {deadline}, {coordinator}, {contact}, {celebrant}, {guestsTime},
    // {programTime}, {endTime}, {venueName}, {venueAddress} are filled in, and
    // [label](#section-id) becomes a link that scrolls to that section.
    items: [
      {
        question: "How do I RSVP?",
        answer:
          "Open the [RSVP](#guest-list) card on this invitation, search for your name, and let us know if you can make it.\n\nKindly reply by {deadline} so we can save your seat. Questions? Reach out to {coordinator}{contact}.",
      },
      {
        question: "What if my plans change?",
        answer:
          "Just let us know as soon as you can — even after you've replied — so your seat can be offered to someone else.",
      },
      {
        question: "May I bring a plus one?",
        answer:
          "The celebration is by invitation only and seating is limited. Kindly RSVP only for the seats reserved under your name.",
      },
      {
        question: "What should I wear?",
        answer:
          "Soft pastels from our palette — see the [Attire Guide](#details) for photos:\n\n• Soft white, pale yellow, muted pink, sage green, or pastel blue\n• Ladies: formal gowns or dresses\n• Gentlemen: a suit, or a dress shirt with slacks",
      },
      {
        question: "What time should I arrive?",
        answer:
          "Doors open at {guestsTime} and the program starts at {programTime}. Please come a little early so you can settle in and catch the grand entrance.",
      },
      {
        question: "Where is the celebration?",
        answer:
          "{venueName}, {venueAddress}. The map, directions, and a QR code are in [Event Details](#details).",
      },
      {
        question: "Is parking available?",
        answer:
          "Yes — Aquamarine Recreational Center has parking for guests. Allow a few extra minutes to park and walk in.",
      },
      {
        question: "How long will the celebration last?",
        answer:
          "The program starts at {programTime}, followed by dinner, the traditions, and dancing. The night winds down at {endTime}.",
      },
      {
        question: "May I take photos and videos?",
        answer:
          "Please do! Share them with the hashtags in [Snap & Share](#snap-share) — I'd love to see the night through your eyes.\n\nDuring the grand entrance, the 18 Roses, and the candle lighting, kindly stay seated and leave the aisle to the official photographers.",
      },
      {
        question: "I have dietary restrictions or allergies.",
        answer:
          "Mention them when you RSVP, or let {coordinator} know, so we can make sure there's something special for you.",
      },
      {
        question: "Do you have a gift preference?",
        answer:
          "Your presence is the best gift. If you'd still like to give something, the [Gift Guide](#registry) has a few ideas.",
      },
    ],
  },
  // Gift guide (components/sections/registry.tsx).
  registry: {
    eyebrow: "A Token of Love",
    title: "Gift Guide",
    subtitle: "with gratitude",
    description: "Your presence on my eighteenth is the best gift I could ask for.",
    paragraphs: [
      "Having you with me on my debut is already a precious blessing. If you wish to give a gift, a monetary gift toward my studies and dreams would be deeply appreciated — but your love, prayers, and presence mean the most.",
    ],
    thankYou: "", // "" hides the line
    signOff: "With a grateful heart,",
    signature: "", // "" falls back to the celebrant's nickname
    // Colors — any CSS color or a palette token from app/globals.css (e.g. "var(--color-motif-accent)")
    colors: {
      title: "var(--color-motif-deep)",                                       // account names / numbers: royal purple
      script: "color-mix(in srgb, var(--color-welcome-gold) 78%, var(--color-motif-deep))", // drop cap, signature: gold
      eyebrow: "color-mix(in srgb, var(--color-welcome-gold) 78%, var(--color-motif-deep))", // small caps labels, heart
      body: "color-mix(in srgb, var(--color-welcome-text) 85%, var(--color-motif-deep))",  // paragraphs: warm ink
      soft: "color-mix(in srgb, var(--color-motif-deep) 70%, transparent)",   // "With love," and secondary text
      card: "var(--color-motif-soft)",                                        // letter card (top)
      cardEdge: "var(--color-motif-cream)",                                   // letter card (bottom of the paper gradient)
      accountCard: "color-mix(in srgb, var(--color-motif-blush) 22%, var(--color-motif-soft))", // e-gift account cards
      button: "var(--color-motif-accent)",                                    // tab shadow tint (seal + selected tab use an orchid → royal purple gradient)
      line: "color-mix(in srgb, var(--color-welcome-gold) 45%, transparent)", // card edge + seal ring
      glow: "color-mix(in srgb, var(--color-welcome-gold) 22%, transparent)", // tab track / letter badge
      background: "transparent",                                              // section has no background
    },
    // E-gift accounts — optional, as many as you like.
    //   showAccounts: false hides the whole block
    //   show:  false hides one account
    //   qr:    "/QR/BPI.png" to show a QR image, or "" when you have no QR
    showAccounts: true,
    accountsTitle: "For e-gifts",
    accounts: [
      { show: false, label: "BDO", accountName: "", accountNumber: "", qr: "" },
      { show: false, label: "GCash", accountName: "", accountNumber: "", qr: "" },
    ] as { show: boolean; label: string; accountName: string; accountNumber: string; qr: string }[],
    // Leave any path "" to hide that decoration
    decos: { ...SECTION_DECOS },
  },
  // Table finder page (/table — components/table-finder.tsx)
  tableFinder: {
    decos: { ...CORNER_DECOS },
    // "Find Your Table" QR card on the dashboard (components/table-finder-qr-card.tsx)
    // {celebrant} → nickname. "" hides a line or image.
    qrCard: {
      coupleNameImage: BRAND.nameImage, // name lettering; "" shows the name as text
      coupleImage: "/Details/debutant.png", // illustration beside the text
      eyebrow: "The debut of",
      title: "Find Your Table",
      script: "please be seated",
      description:
        "Place this code at the entrance. Guests scan it, search their name, and go straight to their table.",
      scanLabel: "Scan to find your table",
      buttonText: "Download QR",
      downloadNote: "Saves a print-ready PNG for signs and table cards.",
      previewText: "Preview seating page",
    },
  },
  // Entourage proposal pages (components/proposal-page.tsx)
  // Roles live in content/proposal-roles.ts (18 Roses, 18 Treasures, 18 Cheers, …).
  // Text placeholders: {name} = invitee, {role} = role title, {celebrant} = nickname.
  // Each invitation type has its own wording:
  //   party      → every debut role (18 Roses, Treasures, Cheers, Candles, Escort, Cotillion)
  //   sponsor    → Principal Sponsors (only if you add sponsor roles)
  //   bearer     → kept from the template (unused)
  //   flowerGirl → kept from the template (unused)
  // A list ([...]) shows one paragraph per line; "" or [] hides that part.
  proposal: {
    decos: { topLeft: "", topRight: "", bottomLeft: "", bottomRight: "" }, // corners off
    // Image at the top center of the invitation card ("" to hide)
    topImage: "/Details/attire.png",
    coupleNameImage: BRAND.nameImage, // name lettering at the top of the card; "" shows the name as text
    coupleImage: "", // illustration above the question ("" to hide)
    ornament: "", // small sprig at the top of the card ("" to hide)
    // Sprigs on either side of the name ("" to hide)
    nameDecos: { left: "", right: "" },
    showDate: true, // big date under the couple name (Month / Day / Day-number / Time / Year)
    // Use "Maid of Honor" for unmarried, "Matron of Honor" for married
    honorAttendant: "Matron of Honor" as "Matron of Honor" | "Maid of Honor",
    roles: proposalRoleDefinitions,
    roleIdAliases: proposalRoleIdAliases,
    // Shared labels used on every invitation
    labels: {
      headerEyebrow: "A Personal Invitation",
      headerScript: "from my heart to yours",
      saveTheDate: "Save the Date",
      roleOffered: "Role offered",
      preparedFor: "Prepared for",
      // "my" is added automatically for roles that don't start with "One of" / "My"
      askQuestion: "Will you be",
      registeredName: "Registered name",
      returnButton: "Return to the Invitation",
      saving: "Saving...",
      sending: "Sending...",
      sendButton: "Send Response",
      goBack: "Go Back",
      saveError: "We couldn't save your response. Please try again.",
      // Shown when the invite link has no name and the guest says yes
      nameForm: {
        title: "You Said Yes",
        script: "I'm so happy",
        subheader: "One quick detail",
        body: "Thank you for saying yes! Please type your name the way you'd like it to appear in the program and entourage list.",
        label: "Your Preferred Name",
        placeholder: "e.g. Tita Maria Santos",
        required: "Please type your name so I can add you to the program.",
        submit: "Submit Response",
        cancel: "Cancel",
      },
    },
    copy: {
      party: {
        greeting: "Dear",
        intro: ["I'm turning eighteen, and I'd love for you to be part of my debut."],
        body: [] as string[],
        askLead: "",
        askNote: "It would mean the world to me.",
        yesButton: "Yes, I'd Love To!",
        noButton: "I Can't, But With Love",
        signOff: "With love,",
        yes: {
          title: "You Said Yes",
          script: "thank you",
          subheader: "You just made my day",
          roleLine: "As {role}",
          body: ["I can't wait to celebrate with you on my eighteenth!"],
          signOff: "With love,",
        },
        no: {
          title: "Thank You",
          script: "for letting me know",
          subheader: "I completely understand",
          body: ["No hard feelings at all — I hope to celebrate with you in whatever way you can."],
        },
        sent: {
          title: "Response Sent",
          script: "thank you",
          subheader: "Your message has reached me",
          body: ["Your love and warm wishes mean the world to me."],
          signOff: "With love and gratitude,",
        },
      },
      sponsor: {
        greeting: "Dear",
        intro: ["I'm turning eighteen, and I'd be honored to have your guidance and blessing at my debut."],
        body: [] as string[],
        askLead: "",
        askNote: "It would make my debut even more meaningful.",
        yesButton: "Yes, I'd Be Honored 🤍",
        noButton: "I Can't, But With Love",
        signOff: "With love and respect,",
        yes: {
          title: "You Said Yes",
          script: "thank you",
          subheader: "I'm truly honored",
          roleLine: "My {role}",
          body: ["Thank you for being part of my story. See you on my eighteenth!"],
          signOff: "With love and gratitude,",
        },
        no: {
          title: "Thank You",
          script: "for letting me know",
          subheader: "I completely understand",
          body: ["No hard feelings at all — I'm grateful to have you in my life."],
        },
        sent: {
          title: "Response Sent",
          script: "thank you",
          subheader: "Your message has reached me",
          body: ["Your love and warm wishes mean the world to me."],
          signOff: "With love and warm wishes,",
        },
      },
      bearer: {
        greeting: "Hi",
        intro: ["I'm turning eighteen, and I have a special job just for you! 🤍"],
        body: [] as string[],
        askLead: "",
        askNote: "",
        yesButton: "Yes, I'd Love To! 🤍",
        noButton: "Maybe Next Time 🤍",
        signOff: "With lots of love,",
        yes: {
          title: "Yay!",
          script: "you said yes!",
          subheader: "I'm so excited to have you!",
          roleLine: "My {role}",
          body: ["See you at my debut — have lots of fun! 🤍"],
          signOff: "With lots of love,",
        },
        no: {
          title: "That's Okay!",
          script: "I understand",
          subheader: "No worries at all 😊",
          body: ["You're still very special to me!"],
        },
        sent: {
          title: "Response Sent",
          script: "thank you",
          subheader: "Thank you for letting me know",
          body: ["I can't wait to celebrate with you."],
          signOff: "With lots of love,",
        },
      },
      flowerGirl: {
        greeting: "Hi",
        intro: ["I'm turning eighteen, and I have a very special role just for you! 🌸"],
        body: [] as string[],
        askLead: "",
        askNote: "",
        yesButton: "Yes, I'd Love To! 🌸",
        noButton: "Maybe Next Time 🤍",
        signOff: "With lots of love,",
        yes: {
          title: "Yay!",
          script: "you said yes!",
          subheader: "I'm so happy to have you!",
          roleLine: "My {role}",
          body: ["See you at my debut — smile big and have fun! 🤍"],
          signOff: "With lots of love,",
        },
        no: {
          title: "That's Okay!",
          script: "I understand",
          subheader: "No worries at all 😊",
          body: ["You're still very special to me!"],
        },
        sent: {
          title: "Response Sent",
          script: "thank you",
          subheader: "Thank you for letting me know",
          body: ["I can't wait to celebrate with you."],
          signOff: "With lots of love,",
        },
      },
    },
  },
  details: {
    rsvp: { ...RSVP },
  },
  contact: {
    bridePhone: "to be announced",
    groomPhone: "to be announced",
    email: "to be announced",
  },
  giftRegistry: {
    // QR_1:{
    // id: "BPI",
    // src: "/QR/BPI.png",
    // label: "BPI",
    // accountNumber: "KAMS : ***********569",
    // },
    // QR_2:{
    // id: "MariBank",
    // src: "/QR/MariBank.png",
    // label: "MariBank",
    // accountNumber: "****7672",
    // }
    // ,
    // QR_3:{
    // id: "Gcash",
    // src: "/QR/pleaseProvideQR.png",
    // label: "Gcash",
    // accountNumber: "to be announced",
    // }
  },
  // Built from QUICK SETUP — edit the values at the top of the file
  // The program ("ceremony") and the end of the night ("reception") at the one venue —
  // names kept from the template so every section keeps working.
  ceremony: {
    location: CEREMONY_VENUE.name,
    venue: CEREMONY_VENUE.address,
    map: CEREMONY_VENUE.map,
    date: EVENT_DATE,
    day: EVENT_DAY,
    time: TIMES.program,
    entourageTime: TIMES.guestArrival,
    guestsTime: TIMES.guestArrival,
    image: CEREMONY_VENUE.photos,
  },
  reception: {
    location: RECEPTION_VENUE.name,
    venue: RECEPTION_VENUE.address,
    map: RECEPTION_VENUE.map,
    date: EVENT_DATE,
    day: EVENT_DAY,
    time: TIMES.end,
    image: RECEPTION_VENUE.photos,
  },
  // Legacy blocks (not shown on the main page) — kept so older components compile.
  dressCode: {
    theme: EVENT.theme,
    sponsors: {
      title: "Family",
      ninang: { label: "Ladies", description: "Formal gown in a soft pastel shade.", image: "", palette: ["#F6C9D0", "#D9C8EE", "#C6DDF2"] },
      ninong: { label: "Gentlemen", description: "Barong or suit with a pastel accent.", image: "", palette: ["#C6DDF2", "#C9E8D6"] },
    },
    entourage: {
      title: "Entourage",
      bridesmaid: { label: "18 Candles", description: "Formal dress in pastel colors.", image: "", palette: ["#F6C9D0", "#D9C8EE"] },
      groomsmen: { label: "18 Roses", description: "Suit or barong with a pastel accent.", image: "", palette: ["#C6DDF2", "#F8E8A8"] },
    },
    guests: {
      title: "Guests",
      label: "Guests",
      description: "Pastel colors — any style; short lengths welcome.",
      image: "",
      palette: ["#F6C9D0", "#D9C8EE", "#C6DDF2", "#C9E8D6", "#F8E8A8", "#F9D3BC"],
    },
    paletteNote: `Our theme is ${EVENT.theme}: ${EVENT.colors}. Guests: pastel colors (short length welcome).`,
    closing: "Thank you for helping bring this magical night to life. I can't wait to celebrate with you!",
    note: "Kindly dress in pastel colors.",
  },
  narratives: {
    ourStory: "",
    groom: "",
    bride: "",
  },
  colors: {
    primary: "#5A2387",
    secondary: "#D2A850",
  },
  // Theme song (components/sections/wedding-playlist.tsx). {celebrant} → nickname.
  playlist: {
    eyebrow: "Now Playing",
    title: "My Theme Song",
    script: "the soundtrack to eighteen",
    subtitle: "Every story has a song. This is the one I chose to carry me into eighteen — press play and let it set the mood.",
    // Shown on the player card: small label (artist), big title (song), then the note
    cardEyebrow: `Theme song · ${EVENT.themeSong.artist}`,
    playlistName: EVENT.themeSong.title,
    cardNote:
      "Dreamy, a little dark, and impossible to forget — just like the night I've been dreaming of. Play it on your way to the party and you'll arrive already in the mood.",
    buttonText: "Play on Spotify",
    // Photo printed on the spinning CD label
    discImage: PHOTO(2),
    // Leave any path "" to hide that decoration
    decos: { ...CORNER_DECOS, headerOrnament: DECOR.headerOrnament },
    // ⚠ check — Spotify link for "Goth" by Sidewalks and Skeletons (track, playlist or album links all work)
    embedUrl: "https://open.spotify.com/embed/playlist/5jpPj8DOVgyjOj5pLEQ9Ru?utm_source=generator&si=4b8ed92ba5d64ebb",
    spotifyUrl: "https://open.spotify.com/playlist/5jpPj8DOVgyjOj5pLEQ9Ru",
  },
  // Closing "See you there!" section (components/sections/see-you-there.tsx).
  //   photos mode (loadingScreen.display "photos") → full-screen celebrant photo
  //   plain mode  (loadingScreen.display "plain")  → ornamental card, no photo
  // {celebrant} → nickname.
  seeYouThere: {
    titleLine1: "See you",
    titleLine2: "there!",
    // Shown with the title in both modes ("" hides a line); {celebrant} → nickname
    eyebrow: `${EVENT_DAY} · ${EVENT_DATE}`,
    script: "save me a dance",
    message:
      "The lights are set, the music is ready, and there's a seat with your name on it. I can't wait to celebrate my eighteenth with you.",
    signature: "with love, {celebrant}",
    // Photos mode — full-screen background that slowly crossfades between the photos.
    // Phones (portrait) use "mobile", tablets / desktops (landscape crop) use "desktop".
    photos: {
      mobile: [PHOTO(18), PHOTO(2)],
      desktop: [PHOTO(1), PHOTO(6)],
    },
    photoAlt: "{celebrant} in her debut gown",
    // Plain mode
    plain: {
      decos: { ...CORNER_DECOS, footerVine: DECOR.footerVine },
    },
  },
  // Footer (components/sections/footer.tsx).
  // {celebrant} → nickname, {year} → current year. Date comes from ceremony, deadline from details.rsvp.
  footer: {
    showMonogram: true, // celebrant.monogram, tinted to the motif
    // Small line under the name, e.g. "turns eighteen" ("" to hide)
    nameLine: `turns ${CELEBRANT.ageWords.toLowerCase()}`,
    dateLabel: "Save the Date",
    // Program & end of night at a glance (times and places come from ceremony / reception)
    summary: {
      show: true,
      ceremonyLabel: "Program",
      receptionLabel: "Until",
    },
    noteTitle: "A Note From Me",
    // Typed out one after another
    quotes: [
      "She is clothed in strength and dignity, and she laughs without fear of the future. — Proverbs 31:25",
      "Eighteen years of love, lessons, and grace led me here, and I'm so grateful to share this night with you.",
      "Thank you for every prayer, every hug, and every bit of love along the way. See you on the thirteenth!",
    ],
    rsvp: {
      show: true,
      title: "RSVP",
      label: "Kindly reply by",
      note: "So we can save a seat just for you.",
      button: "RSVP Now",
      href: "#guest-list",
    },
    // Social links — replace each href with your own profile link.
    //   show: false hides one; platforms: facebook | instagram | tiktok | youtube | twitter | threads | messenger | email
    //   email: use "mailto:you@example.com"; messenger: use "https://m.me/yourpage"
    followTitle: "Follow Along",
    followNote: `Tag your photos with ${HASHTAGS[0]} so I can find every one.`,
    socials: [
      { show: true, platform: "facebook", href: "https://www.facebook.com" },
      { show: true, platform: "instagram", href: "https://www.instagram.com/" },
      { show: true, platform: "tiktok", href: "https://www.tiktok.com/" },
      { show: true, platform: "youtube", href: "https://www.youtube.com" },
      { show: true, platform: "twitter", href: "https://x.com/" },
      { show: false, platform: "threads", href: "https://www.threads.net/" },
      { show: false, platform: "messenger", href: "https://m.me/" },
      { show: false, platform: "email", href: "mailto:" },
    ] as {
      show: boolean
      platform: "facebook" | "instagram" | "tiktok" | "youtube" | "twitter" | "threads" | "messenger" | "email"
      href: string
    }[],
    quickLinksTitle: "Quick Links",
    links: [
      { label: "Home", href: "#home" },
      { label: "My Story", href: "#love-story" },
      { label: "Event Details", href: "#details" },
      { label: "Program", href: "#wedding-timeline" },
      { label: "RSVP", href: "#guest-list" },
      { label: "Gallery", href: "#gallery" },
      { label: "Messages", href: "#messages" },
      { label: "FAQ", href: "#faq" },
    ],
    copyright: "© {year} {celebrant}'s Debut · Made with love and gratitude.",
    tagline: "Thank you for being part of my story.",
    credit: {
      show: true,
      developedBy: "Developed by",
      developerName: "Lance Valle",
      developerUrl: "https://lance28-beep.github.io/portfolio-website/",
      promoText: "Want a website like this? Visit",
      promoName: "Wedding Invitation Naga",
      promoUrl: "https://www.facebook.com/WeddingInvitationNaga",
    },
    // Leave any path "" to hide that decoration
    decos: { ...CORNER_DECOS, headerOrnament: DECOR.headerOrnament },
  },
  // Snap & Share (components/sections/snap-share.tsx). {celebrant} → nickname.
  snapShare: {
    // ⚠ check — Google Drive upload folder + its QR are still from the template
    googleDriveLink:
      "https://drive.google.com/drive/folders/1gtJslPNpyWQUtmd9wBvunbTxdYrO1kzT?usp=sharing",
    albumQR: "/QR/AlbumQR.png",
    hashtag: HASHTAGS,
    instructions: "After the party, scan this code or tap Upload Photos to add your pictures and videos to our shared album. I'd love to see the night through your eyes!",
    title: "Snap and Share",
    subtitle: "capture the magic",
    description:
      "Every smile, every dance, every candid laugh — you'll catch moments I'll miss. Snap them, share them, and help me remember my eighteenth exactly as it felt.",
    // "Favorite Moments" photo card — always hidden when loadingScreen.display is "plain"
    moments: {
      show: true,
      title: "Favorite Moments",
      caption: "A few favorites from my debut shoot. Share yours from the night — they might just end up in the keepsake gallery.",
      // 4 gallery photos in a 2 × 2 grid of portrait (3:4) frames
      images: [PHOTO(3), PHOTO(7), PHOTO(10), PHOTO(15)],
    },
    website: {
      show: true,
      title: "Share the Invitation",
      description:
        "Know someone who'll be celebrating with us? Share this QR code so they can find every detail in one place.",
      downloadButton: "Download QR",
      note: "Scan with any phone camera to open the invitation.",
    },
    hashtags: {
      show: true,
      title: "Debut Hashtags",
      copy: "Copy",
      copied: "Copied",
      copyAll: "Copy All",
      allCopied: "All Copied!",
    },
    social: {
      show: true,
      title: "Share on Social Media",
      description: "Post your photos and tag them with the hashtags above so I can find every single one.",
      // Remove any you don't want: "instagram" | "facebook" | "tiktok" | "twitter"
      platforms: ["instagram", "facebook", "tiktok", "twitter"] as ("instagram" | "facebook" | "tiktok" | "twitter")[],
      shareText: "Celebrating {celebrant}'s eighteenth! See the invitation and share your favorite moments:",
    },
    // Shown only when googleDriveLink is set
    upload: {
      badge: "Upload Your Photos and Videos",
      scanNote: "Scan with your camera app",
      copyLink: "Copy Link",
      copied: "Copied!",
      downloadQr: "Download QR",
      uploadButton: "Upload Photos",
    },
    closing:
      "Thank you for helping me capture my eighteenth. Every photo you share becomes a memory I'll keep for a lifetime.",
    closingTag: "With love and gratitude",
  },
  // Accommodation (components/sections/accommodation.tsx — not on the main page)
  accommodation: {
    coordinator: {
      name: RSVP.coordinator,
      phone: RSVP.phone,
    },
    hotels: [] as { name: string; discount?: string; phone?: string; facebook?: string }[],
    carRentals: [] as { name: string; facebook?: string }[],
  },
}
