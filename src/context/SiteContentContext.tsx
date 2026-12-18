import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from "react";
import {
  defaultSiteContent,
  dehydrateSiteContent,
  mergeWithDefaults,
  type SectionKey,
  type SiteContent,
} from "@/data/siteContent";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const PUBLISHED_CACHE_KEY = "drzoabi_published_cache_v2";
const DRAFT_KEY = "drzoabi_draft_v2";

interface SiteContentContextValue {
  content: SiteContent;
  /** False only on the very first visit while content is loading from Cloudflare. */
  ready: boolean;
  isDirty: boolean;
  isSaving: boolean;
  lastSavedAt: string | null;
  updateSection: <K extends SectionKey>(section: K, value: SiteContent[K]) => void;
  /** Replace the whole document (import / restore). */
  replaceContent: (next: SiteContent, options?: { markSaved?: boolean }) => void;
  save: () => Promise<boolean>;
  discard: () => void;
  resetSection: (section: SectionKey) => void;
  resetAll: () => void;
  exportJson: () => string;
  importJson: (raw: string) => { ok: boolean; error?: string };
}

const SiteContentContext = createContext<SiteContentContextValue | null>(null);

function serialize(content: SiteContent): string {
  return JSON.stringify(dehydrateSiteContent(content));
}

function readCache(): SiteContent | null {
  try {
    const raw = localStorage.getItem(PUBLISHED_CACHE_KEY);
    return raw ? mergeWithDefaults(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export const SiteContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { toast } = useToast();
  const { isAuthenticated, checking } = useAdminAuth();

  const cached = useMemo(readCache, []);
  const [content, setContent] = useState<SiteContent>(cached ?? defaultSiteContent);
  const [ready, setReady] = useState<boolean>(Boolean(cached));
  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  // Serialized snapshot of what is currently live on Cloudflare.
  const savedSnapshot = useRef<string>(serialize(cached ?? defaultSiteContent));
  const [snapshotVersion, setSnapshotVersion] = useState(0);
  const loadedRemote = useRef(false);

  const isDirty = useMemo(
    () => serialize(content) !== savedSnapshot.current,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [content, snapshotVersion],
  );

  const markSaved = useCallback((next: SiteContent) => {
    savedSnapshot.current = serialize(next);
    setSnapshotVersion((v) => v + 1);
    try {
      localStorage.setItem(PUBLISHED_CACHE_KEY, savedSnapshot.current);
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // Ignore storage failures
    }
  }, []);

  // Load the live content from Cloudflare R2 via the Worker.
  useEffect(() => {
    let cancelled = false;
    api<{ content: unknown; updatedAt?: string }>("/api/content")
      .then((res) => {
        if (cancelled) return;
        const remote = res.content ? mergeWithDefaults(res.content) : defaultSiteContent;
        loadedRemote.current = true;
        savedSnapshot.current = serialize(remote);
        setContent(remote);
        setLastSavedAt(res.updatedAt ?? null);
        try {
          localStorage.setItem(PUBLISHED_CACHE_KEY, savedSnapshot.current);
        } catch {
          // Ignore storage failures
        }
        setSnapshotVersion((v) => v + 1);
      })
      .catch(() => {
        // Offline or no Worker (plain vite dev): keep cached / bundled content.
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Restore an unsaved draft for the admin once we know they're signed in.
  const draftRestored = useRef(false);
  useEffect(() => {
    if (checking || !isAuthenticated || draftRestored.current || !ready) return;
    draftRestored.current = true;
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw || raw === savedSnapshot.current) return;
      setContent(mergeWithDefaults(JSON.parse(raw)));
      toast({
        title: "Unsaved draft restored",
        description: "Your earlier edits were not saved yet. Click Save to publish them.",
      });
    } catch {
      // Ignore malformed drafts
    }
  }, [checking, isAuthenticated, ready, toast]);

  // Autosave the draft locally while there are unsaved changes (admin only).
  useEffect(() => {
    if (!isAuthenticated || !draftRestored.current) return;
    try {
      if (isDirty) localStorage.setItem(DRAFT_KEY, serialize(content));
      else localStorage.removeItem(DRAFT_KEY);
    } catch {
      // Draft is best-effort
    }
  }, [content, isDirty, isAuthenticated]);

  useEffect(() => {
    if (!isDirty || !isAuthenticated) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty, isAuthenticated]);

  useEffect(() => {
    if (content.seo.title) document.title = content.seo.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && content.seo.description) {
      metaDesc.setAttribute("content", content.seo.description);
    }
  }, [content.seo]);

  const updateSection = useCallback(
    <K extends SectionKey>(section: K, value: SiteContent[K]) => {
      setContent((prev) => ({ ...prev, [section]: value }));
    },
    [],
  );

  const replaceContent = useCallback(
    (next: SiteContent, options: { markSaved?: boolean } = {}) => {
      setContent(next);
      if (options.markSaved) markSaved(next);
    },
    [markSaved],
  );

  const save = useCallback(async (): Promise<boolean> => {
    setIsSaving(true);
    try {
      const payload = dehydrateSiteContent(content);
      const text = JSON.stringify(payload);
      if (text.includes("data:image/") || text.includes("data:video/")) {
        throw new Error(
          "Some media is still embedded as raw data. Re-upload those images so they are stored in Cloudflare R2.",
        );
      }
      const res = await api<{ ok: boolean; savedAt: string }>("/api/content", {
        method: "PUT",
        json: payload,
      });
      markSaved(content);
      setLastSavedAt(res.savedAt);
      toast({ title: "Saved & live", description: "Changes are published on Cloudflare." });
      return true;
    } catch (err) {
      toast({
        title: "Save failed",
        description: err instanceof Error ? err.message : "Could not save.",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsSaving(false);
    }
  }, [content, markSaved, toast]);

  const discard = useCallback(() => {
    try {
      const raw = localStorage.getItem(PUBLISHED_CACHE_KEY);
      setContent(raw ? mergeWithDefaults(JSON.parse(raw)) : defaultSiteContent);
    } catch {
      setContent(defaultSiteContent);
    }
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // Ignore storage failures
    }
  }, []);

  const resetSection = useCallback((section: SectionKey) => {
    setContent((prev) => ({ ...prev, [section]: defaultSiteContent[section] }));
  }, []);

  const resetAll = useCallback(() => setContent(defaultSiteContent), []);

  const exportJson = useCallback(
    () => JSON.stringify(dehydrateSiteContent(content), null, 2),
    [content],
  );

  const importJson = useCallback((raw: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return { ok: false, error: "Invalid JSON structure: expected an object." };
      }
      setContent(mergeWithDefaults(parsed));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : "Could not parse JSON." };
    }
  }, []);

  return (
    <SiteContentContext.Provider
      value={{
        content,
        ready,
        isDirty,
        isSaving,
        lastSavedAt,
        updateSection,
        replaceContent,
        save,
        discard,
        resetSection,
        resetAll,
        exportJson,
        importJson,
      }}
    >
      {children}
    </SiteContentContext.Provider>
  );
};

export function useSiteContent(): SiteContentContextValue {
  const ctx = useContext(SiteContentContext);
  if (!ctx) {
    throw new Error("useSiteContent must be used inside SiteContentProvider");
  }
  return ctx;
}
