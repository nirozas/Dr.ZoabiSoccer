import player1 from "@/assets/player-1.webp";
import player2 from "@/assets/player-2.webp";
import player3 from "@/assets/player-3.webp";
import player4 from "@/assets/player-4.webp";
import player5 from "@/assets/player-5.webp";
import player6 from "@/assets/player-6.webp";
import player7 from "@/assets/player-7.webp";
import player8 from "@/assets/player-8.webp";
import zoabiPortrait from "@/assets/zoabi-portrait.webp";
import zoabiPortraitNobg from "@/assets/zoabi-portrait-nobg.webp";
import rawDefaultContent from "./defaultContent.json";

export interface NavLinkItem {
  id: string;
  name: string;
  href: string;
}

export interface AchievementItem {
  id: string;
  icon: string;
  label: string;
}

export interface PlayerCardItem {
  id: string;
  name: string;
  image: string;
  alt: string;
}

export interface ServiceItem {
  id: string;
  icon: string;
  title: string;
  description: string;
  benefits: string[];
  included: boolean;
  includedLabel: string;
  ctaLabel: string;
}

export interface GalleryItem {
  id: string;
  src: string;
  fullSrc: string;
  alt: string;
  category: string;
}

export type AnalysisCardType = "image" | "video" | "statement";

export interface AnalysisCardItem {
  id: string;
  type: AnalysisCardType;
  title: string;
  mediaUrl?: string;
  statement?: string;
  notes: string;
  tag?: string;
}

export interface AnalysisFeatureItem {
  id: string;
  icon: string;
  title: string;
  description: string;
  cards: AnalysisCardItem[];
}

export interface TestimonialItem {
  id: string;
  quote: string;
  name: string;
  role: string;
}

export interface SocialLinkItem {
  id: string;
  icon: string;
  href: string;
  label: string;
}

export interface TrainingTypeOption {
  id: string;
  value: string;
  label: string;
}

export type CustomSectionType = "text" | "imageText" | "cards" | "video" | "banner";

export interface CustomSectionItem {
  id: string;
  image: string;
  title: string;
  text: string;
  href: string;
}

export interface CustomSection {
  id: string;
  type: CustomSectionType;
  eyebrow: string;
  title: string;
  body: string;
  image: string;
  videoUrl: string;
  ctaLabel: string;
  ctaHref: string;
  imageSide: "left" | "right";
  background: "default" | "card";
  items: CustomSectionItem[];
}

export interface LayoutContent {
  /** Section ids in display order. Built-ins + `custom-*` ids. */
  order: string[];
  /** Section ids hidden from the public site. */
  hidden: string[];
}

export const BUILTIN_SECTION_IDS = [
  "hero",
  "about",
  "services",
  "analysis",
  "gallery",
  "testimonials",
  "contact",
] as const;

export const BUILTIN_SECTION_LABELS: Record<string, string> = {
  hero: "Hero / Home",
  about: "About the Coach",
  services: "Services",
  analysis: "Analysis",
  gallery: "Gallery",
  testimonials: "Testimonials",
  contact: "Contact",
};

/** Keeps order valid: every built-in + existing custom section appears exactly once. */
export function normalizeLayout(
  layout: Partial<LayoutContent> | undefined,
  customSections: CustomSection[],
): LayoutContent {
  const valid = new Set<string>([
    ...BUILTIN_SECTION_IDS,
    ...customSections.map((s) => s.id),
  ]);
  const seen = new Set<string>();
  const order: string[] = [];
  for (const id of layout?.order ?? []) {
    if (valid.has(id) && !seen.has(id)) {
      seen.add(id);
      order.push(id);
    }
  }
  for (const id of valid) {
    if (!seen.has(id)) order.push(id);
  }
  const hidden = (layout?.hidden ?? []).filter((id) => valid.has(id));
  return { order, hidden };
}

export interface SiteContent {
  layout: LayoutContent;
  customSections: CustomSection[];
  seo: {
    title: string;
    description: string;
  };
  header: {
    brandName: string;
    navLinks: NavLinkItem[];
    ctaLabel: string;
    ctaHref: string;
  };
  hero: {
    desktopLeftText: string;
    desktopRightText: string;
    mobileTopText: string;
    mobileBottomText: string;
    particleColor: { r: number; g: number; b: number };
    subheadingLine1: string;
    subheadingLine2: string;
    primaryCtaLabel: string;
    primaryCtaHref: string;
    secondaryCtaLabel: string;
    secondaryCtaHref: string;
    scrollIndicatorText: string;
    posterUrl: string;
    videoUrl: string;
  };
  about: {
    eyebrow: string;
    title: string;
    paragraphs: string[];
    achievements: AchievementItem[];
  };
  coachCard: {
    frontName: string;
    frontRole: string;
    footerText: string;
    hintText: string;
    frontImage: string;
    cutoutImage: string;
  };
  players: {
    items: PlayerCardItem[];
    scrollSpeed: number;
  };
  services: {
    eyebrow: string;
    title: string;
    items: ServiceItem[];
  };
  gallery: {
    eyebrow: string;
    title: string;
    description: string;
    items: GalleryItem[];
  };
  analysis: {
    eyebrow: string;
    title: string;
    description: string;
    features: AnalysisFeatureItem[];
    statLabel: string;
    statValue: string;
  };
  testimonials: {
    eyebrow: string;
    title: string;
    description: string;
    items: TestimonialItem[];
  };
  contact: {
    eyebrow: string;
    title: string;
    description: string;
    email: string;
    phone: string;
    location: string;
    socialHeading: string;
    socialLinks: SocialLinkItem[];
    trainingTypes: TrainingTypeOption[];
    submitButtonLabel: string;
  };
  footer: {
    brandName: string;
    copyrightText: string;
    tagline: string;
  };
}

export type SectionKey = keyof SiteContent;

const BUNDLED_ASSETS: Record<string, string> = {
  "asset:player-1": player1,
  "asset:player-2": player2,
  "asset:player-3": player3,
  "asset:player-4": player4,
  "asset:player-5": player5,
  "asset:player-6": player6,
  "asset:player-7": player7,
  "asset:player-8": player8,
  "asset:zoabi-portrait": zoabiPortrait,
  "asset:zoabi-portrait-nobg": zoabiPortraitNobg,
};

const REVERSE_BUNDLED_ASSETS: Record<string, string> = Object.fromEntries(
  Object.entries(BUNDLED_ASSETS).map(([token, resolvedUrl]) => [resolvedUrl, token]),
);

export function resolveMediaUrl(value: string): string {
  return BUNDLED_ASSETS[value] ?? value;
}

export function dehydrateMediaUrl(value: string): string {
  return REVERSE_BUNDLED_ASSETS[value] ?? value;
}

function mapAnalysisFeatures(
  features: AnalysisFeatureItem[],
  transformUrl: (url: string) => string,
): AnalysisFeatureItem[] {
  return features.map((feature) => ({
    ...feature,
    cards: Array.isArray(feature.cards)
      ? feature.cards.map((card) => ({
          ...card,
          mediaUrl: card.mediaUrl ? transformUrl(card.mediaUrl) : card.mediaUrl,
        }))
      : [],
  }));
}

export function hydrateSiteContent(raw: SiteContent): SiteContent {
  return {
    ...raw,
    hero: {
      ...raw.hero,
      posterUrl: resolveMediaUrl(raw.hero.posterUrl),
    },
    coachCard: {
      ...raw.coachCard,
      frontImage: resolveMediaUrl(raw.coachCard.frontImage),
      cutoutImage: resolveMediaUrl(raw.coachCard.cutoutImage),
    },
    players: {
      ...raw.players,
      items: raw.players.items.map((p) => ({
        ...p,
        image: resolveMediaUrl(p.image),
      })),
    },
    gallery: {
      ...raw.gallery,
      items: raw.gallery.items.map((g) => ({
        ...g,
        src: resolveMediaUrl(g.src),
        fullSrc: resolveMediaUrl(g.fullSrc),
      })),
    },
    analysis: {
      ...raw.analysis,
      features: mapAnalysisFeatures(raw.analysis.features, resolveMediaUrl),
    },
  };
}

export function dehydrateSiteContent(content: SiteContent): SiteContent {
  return {
    ...content,
    hero: {
      ...content.hero,
      posterUrl: dehydrateMediaUrl(content.hero.posterUrl),
    },
    coachCard: {
      ...content.coachCard,
      frontImage: dehydrateMediaUrl(content.coachCard.frontImage),
      cutoutImage: dehydrateMediaUrl(content.coachCard.cutoutImage),
    },
    players: {
      ...content.players,
      items: content.players.items.map((p) => ({
        ...p,
        image: dehydrateMediaUrl(p.image),
      })),
    },
    gallery: {
      ...content.gallery,
      items: content.gallery.items.map((g) => ({
        ...g,
        src: dehydrateMediaUrl(g.src),
        fullSrc: dehydrateMediaUrl(g.fullSrc),
      })),
    },
    analysis: {
      ...content.analysis,
      features: mapAnalysisFeatures(content.analysis.features, dehydrateMediaUrl),
    },
  };
}

export const defaultSiteContent: SiteContent = hydrateSiteContent({
  ...(rawDefaultContent as unknown as SiteContent),
  customSections: [],
  layout: normalizeLayout(undefined, []),
});

export function blankCustomSection(type: CustomSectionType, id: string): CustomSection {
  const base: CustomSection = {
    id,
    type,
    eyebrow: "New Section",
    title: "Section Title",
    body: "Write something here. Click the pencil icons to edit.",
    image: "",
    videoUrl: "",
    ctaLabel: "",
    ctaHref: "#contact",
    imageSide: "right",
    background: "default",
    items: [],
  };
  if (type === "cards") {
    base.items = [1, 2, 3].map((n) => ({
      id: `${id}-item-${n}`,
      image: "",
      title: `Card ${n}`,
      text: "Describe this card.",
      href: "",
    }));
  }
  if (type === "banner") {
    base.title = "Ready to take your game further?";
    base.body = "Join the next training block today.";
    base.ctaLabel = "Get in touch";
  }
  if (type === "imageText") base.background = "card";
  return base;
}

export function mergeWithDefaults(partial: unknown): SiteContent {
  if (!partial || typeof partial !== "object") {
    return defaultSiteContent;
  }
  const input = partial as Partial<SiteContent>;

  const defaultFeatureMap = new Map(
    defaultSiteContent.analysis.features.map((f) => [f.id, f]),
  );

  const mergedAnalysisFeatures = Array.isArray(input.analysis?.features)
    ? input.analysis.features.map((f) => ({
        ...f,
        cards: Array.isArray(f.cards)
          ? f.cards
          : defaultFeatureMap.get(f.id)?.cards ?? [],
      }))
    : defaultSiteContent.analysis.features;

  const customSections: CustomSection[] = Array.isArray(input.customSections)
    ? input.customSections
        .filter((s) => s && typeof s.id === "string")
        .map((s) => ({ ...blankCustomSection(s.type ?? "text", s.id), ...s }))
    : [];

  return hydrateSiteContent({
    customSections,
    layout: normalizeLayout(input.layout, customSections),
    seo: { ...defaultSiteContent.seo, ...input.seo },
    header: {
      ...defaultSiteContent.header,
      ...input.header,
      navLinks: Array.isArray(input.header?.navLinks)
        ? input.header.navLinks
        : defaultSiteContent.header.navLinks,
    },
    hero: {
      ...defaultSiteContent.hero,
      ...input.hero,
      particleColor: {
        ...defaultSiteContent.hero.particleColor,
        ...input.hero?.particleColor,
      },
    },
    about: {
      ...defaultSiteContent.about,
      ...input.about,
      paragraphs: Array.isArray(input.about?.paragraphs)
        ? input.about.paragraphs
        : defaultSiteContent.about.paragraphs,
      achievements: Array.isArray(input.about?.achievements)
        ? input.about.achievements
        : defaultSiteContent.about.achievements,
    },
    coachCard: { ...defaultSiteContent.coachCard, ...input.coachCard },
    players: {
      ...defaultSiteContent.players,
      ...input.players,
      items: Array.isArray(input.players?.items)
        ? input.players.items
        : defaultSiteContent.players.items,
    },
    services: {
      ...defaultSiteContent.services,
      ...input.services,
      items: Array.isArray(input.services?.items)
        ? input.services.items
        : defaultSiteContent.services.items,
    },
    gallery: {
      ...defaultSiteContent.gallery,
      ...input.gallery,
      items: Array.isArray(input.gallery?.items)
        ? input.gallery.items
        : defaultSiteContent.gallery.items,
    },
    analysis: {
      ...defaultSiteContent.analysis,
      ...input.analysis,
      features: mergedAnalysisFeatures,
    },
    testimonials: {
      ...defaultSiteContent.testimonials,
      ...input.testimonials,
      items: Array.isArray(input.testimonials?.items)
        ? input.testimonials.items
        : defaultSiteContent.testimonials.items,
    },
    contact: {
      ...defaultSiteContent.contact,
      ...input.contact,
      socialLinks: Array.isArray(input.contact?.socialLinks)
        ? input.contact.socialLinks
        : defaultSiteContent.contact.socialLinks,
      trainingTypes: Array.isArray(input.contact?.trainingTypes)
        ? input.contact.trainingTypes
        : defaultSiteContent.contact.trainingTypes,
    },
    footer: { ...defaultSiteContent.footer, ...input.footer },
  });
}
