import { api, ApiError, UNAUTHORIZED_EVENT } from "@/lib/api";

export interface ProcessedMediaResult {
  url: string;
  destination: "cloudflare-r2";
  byteSize: number;
}

export interface MediaItem {
  key: string;
  url: string;
  size: number;
  type: string;
  uploaded: string;
}

const MAX_SVG_BYTES = 256 * 1024;
const MAX_GIF_BYTES = 25 * 1024 * 1024;
const MAX_VIDEO_BYTES = 90 * 1024 * 1024;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not decode the selected image."));
    img.src = src;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/** Streams a file/blob to the Worker, which stores it in the R2 bucket. */
export async function uploadMedia(
  body: Blob,
  fileName: string,
  contentType = body.type,
): Promise<ProcessedMediaResult> {
  let res: Response;
  try {
    res = await fetch(`/api/media?name=${encodeURIComponent(fileName)}`, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": contentType, "X-DZ-Admin": "1" },
      body,
    });
  } catch {
    throw new Error("Could not reach the server. Check your connection.");
  }
  const data = (await res.json().catch(() => null)) as
    | { ok?: boolean; url?: string; size?: number; error?: string }
    | null;
  if (res.status === 401) {
    window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    throw new Error("Your admin session expired. Please sign in again.");
  }
  if (!res.ok || !data?.ok || !data.url) {
    throw new Error(data?.error || `Upload failed (${res.status}).`);
  }
  return { url: data.url, destination: "cloudflare-r2", byteSize: data.size ?? body.size };
}

export async function listMedia(cursor?: string | null) {
  const qs = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
  return api<{ items: MediaItem[]; cursor: string | null }>(`/api/media${qs}`);
}

export async function deleteMedia(key: string) {
  try {
    await api(`/api/media?key=${encodeURIComponent(key)}`, { method: "DELETE" });
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new Error("Could not delete file.");
  }
}

/**
 * Resize and compress static images to WebP (animated GIFs and SVGs are kept intact),
 * then store them in Cloudflare R2.
 */
export async function processUploadedImage(
  file: File,
  options: { maxDimension?: number; quality?: number } = {},
): Promise<ProcessedMediaResult> {
  const { maxDimension = 1600, quality = 0.84 } = options;

  if (!file.type.startsWith("image/")) {
    throw new Error("Please select an image or GIF file (PNG, JPG, WebP, GIF, or SVG).");
  }

  if (file.type === "image/svg+xml") {
    if (file.size > MAX_SVG_BYTES) throw new Error("SVG files must be 256 KB or smaller.");
    return uploadMedia(file, file.name);
  }

  if (file.type === "image/gif") {
    if (file.size > MAX_GIF_BYTES) throw new Error("GIF files must be 25 MB or smaller.");
    return uploadMedia(file, file.name);
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl);
    let w = img.naturalWidth || img.width;
    let h = img.naturalHeight || img.height;
    if (w > maxDimension || h > maxDimension) {
      const scale = maxDimension / Math.max(w, h);
      w = Math.max(1, Math.round(w * scale));
      h = Math.max(1, Math.round(h * scale));
    }
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context is not available.");
    ctx.drawImage(img, 0, 0, w, h);

    let blob = await canvasToBlob(canvas, "image/webp", quality);
    let name = file.name.replace(/\.[^.]+$/, "") + ".webp";
    if (!blob || blob.type !== "image/webp") {
      blob = await canvasToBlob(canvas, "image/jpeg", quality);
      name = file.name.replace(/\.[^.]+$/, "") + ".jpg";
    }
    if (!blob) throw new Error("Could not compress the image.");
    return uploadMedia(blob, name, blob.type);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/** Upload video files (.mp4, .webm, .mov) to Cloudflare R2. */
export async function processUploadedVideo(file: File): Promise<ProcessedMediaResult> {
  if (!file.type.startsWith("video/")) {
    throw new Error("Please select a video file (MP4, WebM, or MOV).");
  }
  if (file.size > MAX_VIDEO_BYTES) {
    throw new Error(
      "Videos must be under 90 MB. Compress the clip or paste a YouTube / Vimeo URL instead.",
    );
  }
  return uploadMedia(file, file.name);
}

export interface ParsedVideoSource {
  kind: "youtube" | "vimeo" | "video";
  src: string;
}

export function parseVideoSource(rawUrl?: string): ParsedVideoSource | null {
  const url = (rawUrl || "").trim();
  if (!url) return null;

  const ytMatch =
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/.exec(url);
  if (ytMatch) {
    return { kind: "youtube", src: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}` };
  }

  const vimeoMatch = /vimeo\.com\/(?:video\/)?(\d+)/.exec(url);
  if (vimeoMatch) {
    return { kind: "vimeo", src: `https://player.vimeo.com/video/${vimeoMatch[1]}` };
  }

  return { kind: "video", src: url };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
