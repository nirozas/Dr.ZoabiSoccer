import { useCallback } from "react";
import { useSiteContent } from "@/context/SiteContentContext";
import {
  BUILTIN_SECTION_IDS,
  BUILTIN_SECTION_LABELS,
  blankCustomSection,
  normalizeLayout,
  type CustomSectionType,
} from "@/data/siteContent";
import { uid } from "@/components/admin/editors/FieldHelpers";

export const SECTION_TYPE_OPTIONS: Array<{
  type: CustomSectionType;
  label: string;
  description: string;
}> = [
  { type: "text", label: "Text block", description: "Heading + paragraph with an optional button." },
  { type: "imageText", label: "Image + text", description: "Photo beside a headline, text and button." },
  { type: "cards", label: "Card grid", description: "A grid of cards with image, title and text." },
  { type: "video", label: "Video", description: "YouTube, Vimeo or an uploaded video." },
  { type: "banner", label: "Call-to-action banner", description: "Bold banner with background image." },
];

export function useLayoutActions() {
  const { content, updateSection } = useSiteContent();
  const { layout, customSections } = content;

  const labelFor = useCallback(
    (id: string): string => {
      if (BUILTIN_SECTION_LABELS[id]) return BUILTIN_SECTION_LABELS[id];
      const custom = customSections.find((s) => s.id === id);
      return custom ? `${custom.title || "Custom section"}` : id;
    },
    [customSections],
  );

  const isBuiltin = useCallback(
    (id: string) => (BUILTIN_SECTION_IDS as readonly string[]).includes(id),
    [],
  );

  const setOrder = (order: string[]) =>
    updateSection("layout", normalizeLayout({ ...layout, order }, customSections));

  const moveSection = (id: string, direction: -1 | 1) => {
    const i = layout.order.indexOf(id);
    const j = i + direction;
    if (i < 0 || j < 0 || j >= layout.order.length) return;
    const next = [...layout.order];
    [next[i], next[j]] = [next[j], next[i]];
    setOrder(next);
  };

  const toggleHidden = (id: string) => {
    const hidden = layout.hidden.includes(id)
      ? layout.hidden.filter((h) => h !== id)
      : [...layout.hidden, id];
    updateSection("layout", { ...layout, hidden });
  };

  const deleteCustom = (id: string) => {
    const nextCustom = customSections.filter((s) => s.id !== id);
    updateSection("customSections", nextCustom);
    updateSection("layout", normalizeLayout(
      { order: layout.order.filter((o) => o !== id), hidden: layout.hidden.filter((h) => h !== id) },
      nextCustom,
    ));
    updateSection("header", {
      ...content.header,
      navLinks: content.header.navLinks.filter((l) => l.href !== `#${id}`),
    });
  };

  const addCustom = (
    type: CustomSectionType,
    options: { afterId?: string | null; navLabel?: string } = {},
  ): string => {
    const id = uid("custom");
    const section = blankCustomSection(type, id);
    const nextCustom = [...customSections, section];
    const order = [...layout.order];
    const at = options.afterId ? order.indexOf(options.afterId) : -1;
    if (at >= 0) order.splice(at + 1, 0, id);
    else order.push(id);
    updateSection("customSections", nextCustom);
    updateSection("layout", normalizeLayout({ ...layout, order }, nextCustom));
    const navLabel = options.navLabel?.trim();
    if (navLabel) {
      updateSection("header", {
        ...content.header,
        navLinks: [...content.header.navLinks, { id: uid("nav"), name: navLabel, href: `#${id}` }],
      });
    }
    return id;
  };

  return { layout, labelFor, isBuiltin, moveSection, toggleHidden, deleteCustom, addCustom };
}
