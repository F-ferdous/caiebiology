// Everything on the public homepage that the admin can edit.
//
// DEFAULT_HOME_CONTENT is the built-in copy: it is what gets statically
// exported, and what any section falls back to until the admin saves it.
// HOME_SECTIONS describes the same data as form fields — the admin editor is
// generated from it, and stored data is validated against it on read.
//
// To add an editable field: add it to both, then use it in the component.

/** An uploaded picture. `null` everywhere means "use the built-in illustration". */
export type SiteImage = { url: string; path: string };

const noImage = null as SiteImage | null;

export const DEFAULT_HOME_CONTENT = {
  hero: {
    eyebrowLead: "Learn. Practice.",
    eyebrowAccent: "Excel.",
    headline: "Master Biology.",
    headlineSmall: "Powered by",
    headlineAccent: "Knowledge and AI.",
    sub: "Biology education built for CAIE — resources, live classes & AI tutoring in one place.",
    primaryCta: "Join a Batch",
    secondaryCta: "See Features",
    pills: ["Biology · EdTech", "Teacher + Student", "AI-Powered", "CAIE Aligned"],
    image: noImage,
  },
  features: {
    label: "What's Inside",
    title: "Four tools.",
    titleAccent: "One platform.",
    items: [
      { title: "Resources", text: "CAIE-aligned notes & past papers", image: noImage },
      { title: "Live Classes", text: "Join & teach in real time", image: noImage },
      { title: "AI Tutor", text: "Ask anything, anytime", image: noImage },
      { title: "Analytics", text: "Track every student's progress", image: noImage },
    ],
  },
  instructor: {
    label: "Your Instructor",
    title: "Learn from an",
    titleAccent: "expert examiner",
    image: noImage,
    badge: "Available for Q&A",
    name: "Abul Hayat Bin Azad (Mr. Tulan)",
    role: "Senior A Level Biology Faculty — Scholastica Limited, Mirpur",
    stats: [
      { value: "15+", label: "Years Teaching" },
      { value: "4000+", label: "Students Taught" },
      { value: "World", label: "Highest in Biology" },
    ],
    credentials: [
      { icon: "ti-award", text: "BSc, MS in Microbiology" },
      { icon: "ti-calendar", text: "15 years teaching O and A Level Biology" },
      { icon: "ti-certificate", text: "Cambridge trained and certified" },
      { icon: "ti-school", text: "Senior A Level Biology Faculty, Scholastica Limited, Mirpur" },
      { icon: "ti-trophy", text: "Several country and world highest in Biology" },
    ],
    quote:
      "Biology isn't memorisation. It's understanding the story of life — and I'm here to help you tell it in every exam.",
    cta: "Join a Batch",
  },
  batches: {
    label: "Enrol Now",
    title: "Current",
    titleAccent: "Batches",
    sub: "Small groups. Real results.",
    emptyText:
      "No batches are open right now — new batches are announced here first. Check back soon.",
  },
  ai: {
    label: "AI-Powered",
    title: "Your 24/7",
    titleAccent: "biology tutor",
    sub: "CAIE-aligned AI that speaks exam language.",
    pills: ["Q&A on any topic", "Lecture summaries", "Quiz generator", "Smart search"],
    cta: "Try Free",
    image: noImage,
    chatQuestion: "Explain ATP synthase in oxidative phosphorylation",
    chatAnswer:
      "ATP synthase (Complex V) uses the **proton gradient** from the electron transport chain to synthesise ATP via chemiosmosis.",
    chatTag: "CAIE A-Level · Unit 7",
    chatFollowUp: "Generate a quiz on this?",
  },
  parents: {
    label: "For Parents",
    title: "Always in the",
    titleAccent: "loop.",
    sub: "Full visibility into your child's biology journey — from your phone.",
    items: [
      {
        icon: "ti-chart-line",
        title: "Live Progress Reports",
        text: "Weekly grade snapshots & attendance — at a glance.",
      },
      {
        icon: "ti-message-circle",
        title: "Direct Messaging",
        text: "Reach the instructor anytime through the parent portal.",
      },
      {
        icon: "ti-bell",
        title: "Instant Alerts",
        text: "Missed class, low score, or assignment due — you're notified first.",
      },
      {
        icon: "ti-lock",
        title: "Safe & Private",
        text: "GDPR compliant. No third-party data sharing. Ever.",
      },
    ],
    image: noImage,
  },
  international: {
    label: "Global Access",
    title: "Study from",
    titleAccent: "anywhere",
    titleEnd: "in the world.",
    perks: [
      { icon: "ti-video", text: "Live + recorded sessions for all timezones" },
      { icon: "ti-translate", text: "Multilingual support coming soon" },
      { icon: "ti-file-certificate", text: "CAIE curriculum — globally recognised" },
      { icon: "ti-device-laptop", text: "Study from any device, anywhere" },
    ],
    regions: [
      { flag: "🇬🇧", name: "UK", timezone: "GMT / BST" },
      { flag: "🇦🇪", name: "UAE", timezone: "GST +4" },
      { flag: "🇧🇩", name: "Bangladesh", timezone: "BST +6" },
      { flag: "🇳🇬", name: "Nigeria", timezone: "WAT +1" },
      { flag: "🇲🇾", name: "Malaysia", timezone: "MYT +8" },
      { flag: "🇵🇰", name: "Pakistan", timezone: "PKT +5" },
    ],
    cta: "Join from Anywhere",
    image: noImage,
  },
  app: {
    label: "Mobile app",
    title: "Keep class in your pocket —",
    titleAccent: "never miss a notice.",
    sub: "Install CAIE-BIOLOGY straight to your phone's home screen and turn on notifications. The instant your teacher posts an announcement for your class or batch, it lands on your device — even when the app is closed.",
    perks: [
      {
        icon: "ti-device-mobile-down",
        title: "Install like a real app",
        text: "Add CAIE-BIOLOGY to your home screen — full-screen, fast, no App Store needed.",
      },
      {
        icon: "ti-bell-ringing",
        title: "Instant notifications",
        text: "Get alerted the moment your teacher posts a notice for your class or batch.",
      },
      {
        icon: "ti-bolt",
        title: "Always up to date",
        text: "Classes, resources, payments, and notices — all in your pocket, in sync.",
      },
    ],
    primaryCta: "Get the app",
    secondaryCta: "I already have an account",
    image: noImage,
  },
  cta: {
    label: "Start today",
    title: "Biology excellence",
    titleAccent: "starts here.",
    cta: "Join as Student",
    footnote: "Free to start · No credit card",
    stats: [
      { value: "98%", label: "Pass Rate" },
      { value: "2,400+", label: "Students" },
      { value: "4.9/5", label: "Rating" },
    ],
  },
  footer: {
    tagline:
      "CAIE-BIOLOGY is a dedicated biology learning platform for Cambridge (CAIE) students — IGCSE, AS & A Level. Join live batches taught in small groups, access curated notes and past-paper resources, and get instant help from an AI tutor trained on the CAIE syllabus.",
    social: [
      { icon: "ti-brand-twitter", label: "Twitter", href: "#" },
      { icon: "ti-brand-instagram", label: "Instagram", href: "#" },
      { icon: "ti-brand-youtube", label: "YouTube", href: "#" },
    ],
    companyLinks: [
      { label: "About", href: "#" },
      { label: "Blog", href: "#" },
      { label: "Privacy", href: "#" },
      { label: "Terms", href: "#" },
    ],
    badges: ["CAIE Aligned", "GDPR Compliant"],
  },
};

export type HomeContent = typeof DEFAULT_HOME_CONTENT;
export type HomeSectionKey = keyof HomeContent;

/* ---------------------------------------------------------------- schema -- */

type TextField = {
  kind: "text" | "textarea" | "url";
  key: string;
  label: string;
  max: number;
  hint?: string;
  /** Optional fields may be left blank, which hides them on the homepage. */
  optional?: boolean;
};
type IconField = { kind: "icon"; key: string; label: string };
type ImageField = { kind: "image"; key: string; label: string; hint?: string };

/** Fields allowed inside a list row. */
export type LeafField = TextField | IconField | ImageField;

type StringsField = {
  kind: "strings";
  key: string;
  label: string;
  itemLabel: string;
  max: number;
  maxItems: number;
};
type ListField = {
  kind: "list";
  key: string;
  label: string;
  itemLabel: string;
  maxItems: number;
  /** The design needs exactly the default number of rows — edit only. */
  fixed?: boolean;
  hint?: string;
  fields: LeafField[];
};

export type Field = LeafField | StringsField | ListField;

export type HomeSection = {
  key: HomeSectionKey;
  label: string;
  icon: string;
  description: string;
  /** Where "View on homepage" lands. */
  anchor: string;
  fields: Field[];
};

const text = (key: string, label: string, max = 60, extra: Partial<TextField> = {}): TextField => ({
  kind: "text", key, label, max, ...extra,
});
const area = (key: string, label: string, max = 300, extra: Partial<TextField> = {}): TextField => ({
  kind: "textarea", key, label, max, ...extra,
});
const icon: IconField = { kind: "icon", key: "icon", label: "Icon" };
const image = (label: string, hint?: string): ImageField => ({ kind: "image", key: "image", label, hint });

export const HOME_SECTIONS: HomeSection[] = [
  {
    key: "hero",
    label: "Hero",
    icon: "ti-home",
    description: "The first thing visitors see: headline, intro and main buttons.",
    anchor: "home",
    fields: [
      image("Hero picture", "Replaces the animated biology illustration."),
      text("eyebrowLead", "Small tag, first part", 40),
      text("eyebrowAccent", "Small tag, highlighted part", 30, { optional: true }),
      text("headline", "Headline", 40),
      text("headlineSmall", "Headline, small words", 30, { optional: true }),
      text("headlineAccent", "Headline, highlighted part", 40),
      area("sub", "Intro text"),
      text("primaryCta", "Main button text", 30),
      text("secondaryCta", "Second button text", 30),
      { kind: "strings", key: "pills", label: "Tags under the buttons", itemLabel: "Tag", max: 30, maxItems: 8 },
    ],
  },
  {
    key: "features",
    label: "Features",
    icon: "ti-layout-grid",
    description: "The four feature cards. Also shown on the Features page.",
    anchor: "features",
    fields: [
      text("label", "Section label", 40),
      text("title", "Title"),
      text("titleAccent", "Title, highlighted part"),
      {
        kind: "list", key: "items", label: "Feature cards", itemLabel: "Card", maxItems: 4, fixed: true,
        fields: [
          text("title", "Title", 40),
          text("text", "Description", 100),
          image("Card picture", "Replaces the card's built-in icon."),
        ],
      },
    ],
  },
  {
    key: "instructor",
    label: "Instructor",
    icon: "ti-school",
    description: "Teacher photo, name, numbers, credentials and quote.",
    anchor: "instructor",
    fields: [
      image("Instructor photo", "Shown in a circle — a square photo with the face centred works best."),
      text("name", "Name", 80),
      text("role", "Role", 120),
      text("badge", "Badge on the photo", 30, { optional: true }),
      {
        kind: "list", key: "stats", label: "Numbers", itemLabel: "Number", maxItems: 4,
        fields: [text("value", "Value", 12), text("label", "Label", 30)],
      },
      text("label", "Section label", 40),
      text("title", "Title"),
      text("titleAccent", "Title, highlighted part"),
      {
        kind: "list", key: "credentials", label: "Credentials", itemLabel: "Credential", maxItems: 10,
        fields: [icon, text("text", "Text", 140)],
      },
      area("quote", "Quote", 400, { optional: true }),
      text("cta", "Button text", 30),
    ],
  },
  {
    key: "batches",
    label: "Batches",
    icon: "ti-stack-2",
    description: "Headings only. The batch cards come from the Batches section of this dashboard.",
    anchor: "batches",
    fields: [
      text("label", "Section label", 40),
      text("title", "Title"),
      text("titleAccent", "Title, highlighted part"),
      text("sub", "Side text", 100, { optional: true }),
      area("emptyText", "Message when no batch is open"),
    ],
  },
  {
    key: "ai",
    label: "AI Tutor",
    icon: "ti-sparkles",
    description: "AI tutor promo and the sample chat. Also shown on the Features page.",
    anchor: "ai",
    fields: [
      image("Section picture", "Replaces the whole sample chat."),
      text("label", "Section label", 40),
      text("title", "Title"),
      text("titleAccent", "Title, highlighted part"),
      area("sub", "Intro text"),
      { kind: "strings", key: "pills", label: "Highlights", itemLabel: "Highlight", max: 40, maxItems: 8 },
      text("cta", "Button text", 30),
      text("chatQuestion", "Sample chat: student question", 140),
      area("chatAnswer", "Sample chat: AI answer", 400, { hint: "Put **two stars** around words to highlight them." }),
      text("chatTag", "Sample chat: tag under the answer", 60, { optional: true }),
      text("chatFollowUp", "Sample chat: follow-up question", 140),
    ],
  },
  {
    key: "parents",
    label: "Parents",
    icon: "ti-users",
    description: "What parents get from the parent portal.",
    anchor: "parents",
    fields: [
      image("Section picture", "Replaces the phone illustration."),
      text("label", "Section label", 40),
      text("title", "Title"),
      text("titleAccent", "Title, highlighted part"),
      area("sub", "Intro text"),
      {
        kind: "list", key: "items", label: "Benefit cards", itemLabel: "Card", maxItems: 8,
        fields: [icon, text("title", "Title", 50), text("text", "Description", 160)],
      },
    ],
  },
  {
    key: "international",
    label: "International",
    icon: "ti-world",
    description: "Global access, countries and timezones.",
    anchor: "international",
    fields: [
      image("Section picture", "Replaces the globe and the country labels on it."),
      text("label", "Section label", 40),
      text("title", "Title, first line"),
      text("titleAccent", "Title, highlighted line"),
      text("titleEnd", "Title, last line", 60, { optional: true }),
      {
        kind: "list", key: "perks", label: "Benefits", itemLabel: "Benefit", maxItems: 8,
        fields: [icon, text("text", "Text", 140)],
      },
      {
        kind: "list", key: "regions", label: "Countries", itemLabel: "Country", maxItems: 12,
        hint: "The first six appear on the globe; all of them appear in the flag row.",
        fields: [
          text("flag", "Flag emoji", 16),
          text("name", "Country", 30),
          text("timezone", "Timezone", 20, { optional: true }),
        ],
      },
      text("cta", "Button text", 30),
    ],
  },
  {
    key: "app",
    label: "Mobile App",
    icon: "ti-device-mobile",
    description: "Invitation to install the app and turn on notifications.",
    anchor: "app",
    fields: [
      image("Section picture", "Replaces the phone illustration."),
      text("label", "Section label", 40),
      text("title", "Title"),
      text("titleAccent", "Title, highlighted part"),
      area("sub", "Intro text", 500),
      {
        kind: "list", key: "perks", label: "Benefits", itemLabel: "Benefit", maxItems: 6,
        fields: [icon, text("title", "Title", 50), text("text", "Description", 160)],
      },
      text("primaryCta", "Main button text", 30),
      text("secondaryCta", "Second button text", 40),
    ],
  },
  {
    key: "cta",
    label: "Final Call",
    icon: "ti-rocket",
    description: "Closing banner with three numbers. Also shown on the Features page.",
    anchor: "start",
    fields: [
      text("label", "Section label", 40),
      text("title", "Title"),
      text("titleAccent", "Title, highlighted part"),
      text("cta", "Button text", 30),
      text("footnote", "Small note under the button", 80, { optional: true }),
      {
        kind: "list", key: "stats", label: "Number cards", itemLabel: "Card", maxItems: 3, fixed: true,
        fields: [text("value", "Value", 12), text("label", "Label", 30)],
      },
    ],
  },
  {
    key: "footer",
    label: "Footer",
    icon: "ti-layout-bottombar",
    description: "About text and links at the bottom of every public page.",
    anchor: "footer",
    fields: [
      area("tagline", "About text", 500),
      {
        kind: "list", key: "social", label: "Social links", itemLabel: "Link", maxItems: 8,
        fields: [icon, text("label", "Name", 30), { kind: "url", key: "href", label: "Link", max: 300 }],
      },
      {
        kind: "list", key: "companyLinks", label: "Company links", itemLabel: "Link", maxItems: 8,
        fields: [text("label", "Name", 30), { kind: "url", key: "href", label: "Link", max: 300 }],
      },
      { kind: "strings", key: "badges", label: "Badges", itemLabel: "Badge", max: 30, maxItems: 4 },
    ],
  },
];

/** Icons offered in the editor (Tabler webfont classes, already on the page). */
export const ICON_OPTIONS: { value: string; label: string }[] = [
  { value: "ti-award", label: "Award" },
  { value: "ti-trophy", label: "Trophy" },
  { value: "ti-certificate", label: "Certificate" },
  { value: "ti-file-certificate", label: "Certificate (document)" },
  { value: "ti-school", label: "School" },
  { value: "ti-book", label: "Book" },
  { value: "ti-books", label: "Books" },
  { value: "ti-microscope", label: "Microscope" },
  { value: "ti-dna", label: "DNA" },
  { value: "ti-flask", label: "Flask" },
  { value: "ti-calendar", label: "Calendar" },
  { value: "ti-clock", label: "Clock" },
  { value: "ti-chart-line", label: "Chart" },
  { value: "ti-message-circle", label: "Message" },
  { value: "ti-bell", label: "Bell" },
  { value: "ti-bell-ringing", label: "Bell (ringing)" },
  { value: "ti-lock", label: "Lock" },
  { value: "ti-shield-check", label: "Shield" },
  { value: "ti-video", label: "Video" },
  { value: "ti-translate", label: "Translate" },
  { value: "ti-device-laptop", label: "Laptop" },
  { value: "ti-device-mobile", label: "Phone" },
  { value: "ti-device-mobile-down", label: "Phone (install)" },
  { value: "ti-bolt", label: "Lightning" },
  { value: "ti-sparkles", label: "Sparkles" },
  { value: "ti-star", label: "Star" },
  { value: "ti-heart", label: "Heart" },
  { value: "ti-users", label: "People" },
  { value: "ti-world", label: "World" },
  { value: "ti-map-pin", label: "Map pin" },
  { value: "ti-phone", label: "Telephone" },
  { value: "ti-mail", label: "Email" },
  { value: "ti-link", label: "Link" },
  { value: "ti-check", label: "Tick" },
  { value: "ti-brand-facebook", label: "Facebook" },
  { value: "ti-brand-instagram", label: "Instagram" },
  { value: "ti-brand-youtube", label: "YouTube" },
  { value: "ti-brand-twitter", label: "Twitter" },
  { value: "ti-brand-whatsapp", label: "WhatsApp" },
  { value: "ti-brand-linkedin", label: "LinkedIn" },
  { value: "ti-brand-tiktok", label: "TikTok" },
  { value: "ti-brand-telegram", label: "Telegram" },
];

/* ------------------------------------------------------------ validation -- */

/** Web, email, phone, same-site and #anchor links only — never `javascript:`. */
export function isSafeHref(href: string): boolean {
  return /^(https?:\/\/|mailto:|tel:|#|\/(?!\/))/i.test(href);
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

function cleanLeaf(field: LeafField, value: unknown, fallback: unknown): unknown {
  if (field.kind === "image") {
    if (value === null) return null;
    return isRecord(value) && typeof value.url === "string" && typeof value.path === "string"
      ? { url: value.url, path: value.path }
      : fallback ?? null;
  }
  if (typeof value !== "string") return fallback ?? "";
  if (field.kind === "url" && !isSafeHref(value)) return fallback ?? "#";
  return value;
}

/** Stored data → a complete, correctly shaped section. Anything missing or
 *  malformed falls back to the default, so a component can never crash on it. */
export function normalizeSection<K extends HomeSectionKey>(key: K, raw: unknown): HomeContent[K] {
  const defaults = DEFAULT_HOME_CONTENT[key] as Record<string, unknown>;
  if (!isRecord(raw)) return DEFAULT_HOME_CONTENT[key];

  const out: Record<string, unknown> = {};
  for (const field of HOME_SECTIONS.find((s) => s.key === key)!.fields) {
    const value = raw[field.key];
    const fallback = defaults[field.key];
    if (field.kind === "strings") {
      out[field.key] = Array.isArray(value)
        ? value.filter((v): v is string => typeof v === "string").slice(0, field.maxItems)
        : fallback;
    } else if (field.kind === "list") {
      const defaultRows = fallback as Record<string, unknown>[];
      if (!Array.isArray(value) || (field.fixed && value.length !== defaultRows.length)) {
        out[field.key] = fallback;
      } else {
        out[field.key] = value.filter(isRecord).slice(0, field.maxItems).map((row) =>
          Object.fromEntries(field.fields.map((f) => [f.key, cleanLeaf(f, row[f.key], undefined)]))
        );
      }
    } else {
      out[field.key] = cleanLeaf(field, value, fallback);
    }
  }
  return out as HomeContent[K];
}

export function normalizeHomeContent(raw: unknown): HomeContent {
  const data = isRecord(raw) ? raw : {};
  return Object.fromEntries(
    HOME_SECTIONS.map((s) => [s.key, normalizeSection(s.key, data[s.key])])
  ) as HomeContent;
}
