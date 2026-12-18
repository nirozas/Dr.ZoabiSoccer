import { useLayoutEffect } from "react";
import { useAdminAuth } from "@/context/AdminAuthContext";

const CONSOLE_METHODS = [
  "log",
  "info",
  "warn",
  "error",
  "debug",
  "table",
  "dir",
  "dirxml",
  "trace",
  "group",
  "groupCollapsed",
  "groupEnd",
  "assert",
  "count",
  "countReset",
  "time",
  "timeLog",
  "timeEnd",
  "profile",
  "profileEnd",
  "clear",
] as const;

type ConsoleMethodName = (typeof CONSOLE_METHODS)[number];
type ConsoleFn = (...args: unknown[]) => void;

const DEVTOOLS_SHIFT_KEYS = new Set(["i", "j", "c", "k", "e"]);
const MAC_DEVTOOLS_ALT_KEYS = new Set(["i", "j", "c", "k", "u"]);
const NON_ADMIN_CLASS = "non-admin-protected";

const originalConsole: Partial<Record<ConsoleMethodName, ConsoleFn>> = {};
if (typeof window !== "undefined" && typeof window.console === "object") {
  const winConsole = window.console as unknown as Record<string, unknown>;
  for (const method of CONSOLE_METHODS) {
    const fn = winConsole[method];
    if (typeof fn === "function") {
      originalConsole[method] = fn.bind(window.console) as ConsoleFn;
    }
  }
}

const noopConsoleFn: ConsoleFn = () => undefined;

function setConsoleLocked(locked: boolean) {
  if (typeof window === "undefined" || typeof window.console !== "object") return;
  const winConsole = window.console as unknown as Record<string, unknown>;

  if (locked) {
    try {
      originalConsole.clear?.();
    } catch {
      // Ignore console clear errors
    }
  }

  for (const method of CONSOLE_METHODS) {
    const replacement = locked ? noopConsoleFn : originalConsole[method];
    if (!replacement) continue;
    try {
      Object.defineProperty(winConsole, method, {
        value: replacement,
        writable: true,
        configurable: true,
      });
    } catch {
      try {
        winConsole[method] = replacement;
      } catch {
        // Ignore read-only console properties
      }
    }
  }
}

function getEditableMode(target: EventTarget | null): "none" | "select-only" | "full" {
  const element =
    target instanceof Element
      ? target
      : target instanceof Node
        ? target.parentElement
        : null;
  if (!element) return "none";

  const editable = element.closest(
    'input, textarea, select, [contenteditable="true"], [contenteditable=""]',
  );
  if (!editable) return "none";

  if (editable instanceof HTMLInputElement || editable instanceof HTMLTextAreaElement) {
    if (editable.readOnly || editable.disabled) return "none";
    if (editable instanceof HTMLInputElement && editable.type === "password") {
      return "select-only";
    }
    return "full";
  }

  return "full";
}

/**
 * Enforces copy/selection/right-click/shortcut/console restrictions for non-admin visitors.
 * Automatically lifts every restriction when an admin authenticates.
 */
export function ContentProtectionGuard() {
  const { isAuthenticated } = useAdminAuth();

  useLayoutEffect(() => {
    const root = document.documentElement;

    if (isAuthenticated) {
      root.classList.remove(NON_ADMIN_CLASS);
      setConsoleLocked(false);
      return;
    }

    root.classList.add(NON_ADMIN_CLASS);
    setConsoleLocked(true);
    window.getSelection()?.removeAllRanges();

    const handleCopyOrCut = (e: ClipboardEvent) => {
      if (getEditableMode(e.target) === "full") return;
      e.preventDefault();
      e.stopPropagation();
      try {
        e.clipboardData?.setData("text/plain", "");
      } catch {
        // Clipboard write may be restricted by browser
      }
      window.getSelection()?.removeAllRanges();
    };

    const handleSelectStart = (e: Event) => {
      if (getEditableMode(e.target) !== "none") return;
      e.preventDefault();
    };

    const handleDragStart = (e: DragEvent) => {
      e.preventDefault();
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const hasPrimaryMod = e.ctrlKey || e.metaKey;

      const isDevToolsOrExportShortcut =
        e.key === "F12" ||
        e.keyCode === 123 ||
        (hasPrimaryMod && e.shiftKey && DEVTOOLS_SHIFT_KEYS.has(key)) ||
        (e.metaKey && e.altKey && MAC_DEVTOOLS_ALT_KEYS.has(key)) ||
        (hasPrimaryMod && (key === "u" || key === "s" || key === "p"));

      if (isDevToolsOrExportShortcut) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      if (hasPrimaryMod && !e.altKey) {
        const mode = getEditableMode(e.target);
        if ((key === "c" || key === "x") && mode !== "full") {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        if (key === "a" && mode === "none") {
          e.preventDefault();
          e.stopPropagation();
        }
      }
    };

    document.addEventListener("copy", handleCopyOrCut, { capture: true });
    document.addEventListener("cut", handleCopyOrCut, { capture: true });
    document.addEventListener("selectstart", handleSelectStart, { capture: true });
    document.addEventListener("dragstart", handleDragStart, { capture: true });
    document.addEventListener("contextmenu", handleContextMenu, { capture: true });
    window.addEventListener("keydown", handleKeyDown, { capture: true });

    return () => {
      root.classList.remove(NON_ADMIN_CLASS);
      setConsoleLocked(false);
      document.removeEventListener("copy", handleCopyOrCut, { capture: true });
      document.removeEventListener("cut", handleCopyOrCut, { capture: true });
      document.removeEventListener("selectstart", handleSelectStart, { capture: true });
      document.removeEventListener("dragstart", handleDragStart, { capture: true });
      document.removeEventListener("contextmenu", handleContextMenu, { capture: true });
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
    };
  }, [isAuthenticated]);

  return null;
}
