import { useLayoutEffect, useRef, useState, useEffect, useMemo } from "react";
import { ChevronDown } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ParticleTextEffect } from "@/components/ui/particle-text-effect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSiteContent } from "@/context/SiteContentContext";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { InlineEditableText } from "@/components/admin/inline/InlineEditableText";
import { InlinePopoverEditor } from "@/components/admin/inline/InlineItemControls";
import { ImageField, VideoField } from "@/components/admin/editors/FieldHelpers";

gsap.registerPlugin(ScrollTrigger);

const cachedVideoObjectUrls = new Map<string, string>();

function rgbToHex({ r, g, b }: { r: number; g: number; b: number }): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return { r: 57, g: 255, b: 20 };
  return {
    r: parseInt(clean.slice(0, 2), 16) || 0,
    g: parseInt(clean.slice(2, 4), 16) || 0,
    b: parseInt(clean.slice(4, 6), 16) || 0,
  };
}

export const HeroSection = () => {
  const { content, updateSection } = useSiteContent();
  const { isAuthenticated, editMode } = useAdminAuth();
  const hero = content.hero;

  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLElement>(null);
  const [videoSrc, setVideoSrc] = useState<string>("");
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  const scrollToSection = (href: string) => {
    if (href.startsWith("#")) {
      const element = document.querySelector(href);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      window.location.assign(href);
    }
  };

  useEffect(() => {
    const targetVideoUrl = hero.videoUrl || "/hero-vid-optimized.mp4";
    const cachedUrl = cachedVideoObjectUrls.get(targetVideoUrl);
    if (cachedUrl) {
      setVideoSrc(cachedUrl);
      setLoadingProgress(100);
      setIsLoaded(true);
      return;
    }

    const controller = new AbortController();
    let settled = false;
    setIsLoaded(false);
    setLoadingProgress(0);

    const fallbackTimer = window.setTimeout(() => {
      if (!settled) {
        controller.abort();
        setVideoSrc(targetVideoUrl);
        setIsLoaded(true);
      }
    }, 15000);

    const fetchVideo = async () => {
      try {
        const response = await fetch(targetVideoUrl, {
          signal: controller.signal,
        });
        if (!response.ok || !response.body) {
          throw new Error("ReadableStream not supported");
        }

        const contentLength = response.headers.get("Content-Length");
        const total = contentLength ? parseInt(contentLength, 10) : 0;
        let loaded = 0;

        const reader = response.body.getReader();
        const chunks: Uint8Array<ArrayBuffer>[] = [];

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          if (value) {
            chunks.push(value);
            loaded += value.byteLength;

            if (total) {
              setLoadingProgress(Math.round((loaded / total) * 100));
            }
          }
        }

        const blob = new Blob(chunks, { type: "video/mp4" });
        const objectUrl = URL.createObjectURL(blob);
        cachedVideoObjectUrls.set(targetVideoUrl, objectUrl);
        settled = true;
        window.clearTimeout(fallbackTimer);
        setVideoSrc(objectUrl);
        setIsLoaded(true);
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error("Video load failed:", error);
        settled = true;
        window.clearTimeout(fallbackTimer);
        setVideoSrc(targetVideoUrl);
        setIsLoaded(true);
      }
    };

    fetchVideo();

    return () => {
      window.clearTimeout(fallbackTimer);
      controller.abort();
    };
  }, [hero.videoUrl]);

  useLayoutEffect(() => {
    if (!isLoaded || !videoSrc) return;

    const video = videoRef.current;
    const container = containerRef.current;

    if (!video || !container) return;

    const stopAutoplay = () => {
      video.pause();
    };
    video.addEventListener("play", stopAutoplay);
    if (!video.paused) stopAutoplay();

    let st: ScrollTrigger | null = null;
    let targetTime = 0;

    const tick = () => {
      if (!video.duration || !isFinite(video.duration)) return;

      const current = video.currentTime || 0;
      const diff = targetTime - current;

      if (Math.abs(diff) > 0.01) {
        video.currentTime = current + diff * 0.15;
      }
    };

    const setupScrollTrigger = () => {
      if (!video.duration || !isFinite(video.duration)) return;

      if (st) st.kill();
      ScrollTrigger.refresh();

      const VIDEO_SCRUB_END = 0.72;

      st = ScrollTrigger.create({
        trigger: container,
        start: "top top",
        end: "bottom bottom",
        scrub: false,
        onUpdate: (self) => {
          const scrubProgress = Math.min(1, self.progress / VIDEO_SCRUB_END);
          const maxTime = Math.max(0, video.duration - 0.02);
          targetTime = scrubProgress * maxTime;
        },
      });

      try {
        if (targetTime === 0 && video.currentTime === 0) {
          video.currentTime = 0.0001;
        }
      } catch {
        // Ignore initial seek decode hint errors
      }

      gsap.ticker.add(tick);

      const contentElements = [
        ".hero-particle-effect",
        ".hero-subheading",
        ".hero-cta",
      ];

      gsap.to(contentElements, {
        opacity: 1,
        y: 0,
        duration: 0.5,
        ease: "power2.out",
        scrollTrigger: {
          trigger: container,
          start: "22% top",
          end: "22% top",
          toggleActions: "play none none reverse",
        },
      });

      gsap.to(".scroll-indicator", {
        opacity: 0,
        y: 20,
        duration: 0.2,
        scrollTrigger: {
          trigger: container,
          start: "top top",
          end: "10% top",
          toggleActions: "play none none reverse",
          scrub: true,
        },
      });
    };

    const onMeta = () => setupScrollTrigger();
    video.addEventListener("loadedmetadata", onMeta);
    video.addEventListener("durationchange", onMeta);

    if (video.readyState >= 1) {
      setupScrollTrigger();
    }

    return () => {
      gsap.ticker.remove(tick);
      if (st) st.kill();
      video.removeEventListener("loadedmetadata", onMeta);
      video.removeEventListener("durationchange", onMeta);
      video.removeEventListener("play", stopAutoplay);
      ScrollTrigger.getAll()
        .filter((t) => t.trigger === container)
        .forEach((t) => t.kill());
    };
  }, [isLoaded, videoSrc]);

  const [viewport, setViewport] = useState({ width: 1280, height: 800 });

  useEffect(() => {
    const handleResize = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const aspectRatio = viewport.width / Math.max(viewport.height, 1);
  // Stack headlines & preserve full-width video framing on phones, tablets, and foldables
  const isCompactAspect = viewport.width < 1024 || aspectRatio < 1.35;

  const textElements = useMemo(() => {
    const safeHeight = Math.max(viewport.height, 420);
    // Keep particle text safely below the fixed top navigation bar
    const headerRatio = Math.min(0.2, Math.max(0.115, 86 / safeHeight));

    if (isCompactAspect) {
      const fontSize = Math.round(
        Math.min(viewport.width * 0.085, safeHeight * 0.068, 68),
      );
      const lineStepRatio = (fontSize * 1.25) / safeHeight;
      return [
        {
          text: hero.mobileTopText,
          x: 0.5,
          y: headerRatio,
          fontSize,
          align: "center" as const,
        },
        {
          text: hero.mobileBottomText,
          x: 0.5,
          y: headerRatio + lineStepRatio,
          fontSize,
          align: "center" as const,
        },
      ];
    }

    const fontSize = Math.round(
      Math.min(viewport.width * 0.052, safeHeight * 0.105, 92),
    );
    return [
      {
        text: hero.desktopLeftText,
        x: 0.05,
        y: headerRatio,
        fontSize,
        align: "left" as const,
      },
      {
        text: hero.desktopRightText,
        x: 0.95,
        y: headerRatio,
        fontSize,
        align: "right" as const,
      },
    ];
  }, [
    isCompactAspect,
    viewport.width,
    viewport.height,
    hero.mobileTopText,
    hero.mobileBottomText,
    hero.desktopLeftText,
    hero.desktopRightText,
  ]);

  const mediaFitClass = isCompactAspect ? "object-contain" : "object-cover";

  return (
    <>
      {/* Loading Screen */}
      <div
        className={`fixed inset-0 z-50 bg-black flex flex-col items-center justify-center transition-opacity duration-700 ${
          isLoaded ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        <div className="w-64 space-y-4">
          <div className="text-white text-center font-mono text-xl">
            Loading Experience... {loadingProgress}%
          </div>
          <div className="h-1 w-full bg-white/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-100 ease-out"
              style={{ width: `${loadingProgress}%` }}
            />
          </div>
        </div>
      </div>

      <section
        id="home"
        ref={containerRef}
        className="relative w-full h-[460dvh] md:h-[520dvh] bg-black"
      >
        <div className="sticky top-0 w-full h-[100dvh] overflow-hidden">
          {/* Soft ambient fill when compact aspect shows full uncropped team frame */}
          {isCompactAspect && (
            <img
              src={hero.posterUrl || "/hero-poster.webp"}
              alt=""
              aria-hidden="true"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-35 scale-110"
            />
          )}

          {/* Crisp Poster Background for Immediate Paint */}
          <img
            src={hero.posterUrl || "/hero-poster.webp"}
            alt=""
            aria-hidden="true"
            decoding="async"
            className={`absolute inset-0 w-full h-full ${mediaFitClass}`}
          />

          {/* Video Layer */}
          {videoSrc && (
            <video
              ref={videoRef}
              className={`absolute inset-0 w-full h-full ${mediaFitClass}`}
              src={videoSrc}
              muted
              playsInline
              preload="auto"
              disablePictureInPicture={!isAuthenticated}
              controlsList={!isAuthenticated ? "nodownload" : undefined}
              poster={hero.posterUrl || "/hero-poster.webp"}
            />
          )}

          {/* Scrim Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-black/80" />

          {/* Hero Particle & Media Controls in Edit Mode */}
          {editMode && (
            <div className="absolute top-[clamp(4.25rem,9dvh,5.75rem)] right-3 sm:right-4 z-40">
              <InlinePopoverEditor
                title="Hero Particle Titles & Media"
                triggerLabel="Edit Hero Media & Headlines"
              >
                {(close) => (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-xs">Desktop Left Text</Label>
                        <Input
                          value={hero.desktopLeftText}
                          onChange={(e) =>
                            updateSection("hero", {
                              ...hero,
                              desktopLeftText: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Desktop Right Text</Label>
                        <Input
                          value={hero.desktopRightText}
                          onChange={(e) =>
                            updateSection("hero", {
                              ...hero,
                              desktopRightText: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-xs">Mobile / Tablet Top</Label>
                        <Input
                          value={hero.mobileTopText}
                          onChange={(e) =>
                            updateSection("hero", {
                              ...hero,
                              mobileTopText: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Mobile / Tablet Bottom</Label>
                        <Input
                          value={hero.mobileBottomText}
                          onChange={(e) =>
                            updateSection("hero", {
                              ...hero,
                              mobileBottomText: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Label className="text-xs">Particle Color</Label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={rgbToHex(hero.particleColor)}
                          onChange={(e) =>
                            updateSection("hero", {
                              ...hero,
                              particleColor: hexToRgb(e.target.value),
                            })
                          }
                          className="h-8 w-12 rounded border border-border bg-card cursor-pointer"
                        />
                        <span className="text-xs font-mono text-muted-foreground">
                          rgb({hero.particleColor.r}, {hero.particleColor.g},{" "}
                          {hero.particleColor.b})
                        </span>
                      </div>
                    </div>

                    <ImageField
                      label="Hero Poster Image"
                      value={hero.posterUrl}
                      maxDimension={1920}
                      onChange={(posterUrl) =>
                        updateSection("hero", { ...hero, posterUrl })
                      }
                    />

                    <VideoField
                      label="Hero Video"
                      value={hero.videoUrl}
                      onChange={(videoUrl) =>
                        updateSection("hero", {
                          ...hero,
                          videoUrl,
                        })
                      }
                    />

                    <Button type="button" size="sm" className="w-full" onClick={close}>
                      Done
                    </Button>
                  </div>
                )}
              </InlinePopoverEditor>
            </div>
          )}

          {/* Particle Text Effect Layer */}
          <div
            className={`hero-particle-effect ${
              editMode ? "!opacity-100" : "opacity-0"
            } absolute inset-0 z-10 pointer-events-none`}
          >
            <ParticleTextEffect
              textElements={textElements}
              color={hero.particleColor}
              className="w-full h-full"
            />
          </div>

          {/* Viewport-Ratio Content Container */}
          <div className="relative z-20 w-full h-full flex flex-col justify-end items-center pt-[clamp(8.5rem,28dvh,16rem)] pb-[clamp(4.25rem,12dvh,6.75rem)] px-[clamp(1rem,4vw,2rem)] gap-[clamp(0.85rem,3dvh,2.25rem)]">
            {/* Subheading */}
            <div
              className={`hero-subheading ${
                editMode ? "!opacity-100" : "opacity-0"
              } text-[clamp(1rem,2.4vw,2.25rem)] text-white/95 font-semibold tracking-wide max-w-[min(92vw,72rem)] text-center drop-shadow-md leading-[1.35]`}
            >
              <InlineEditableText
                value={hero.subheadingLine1}
                label="Edit Hero Subheading Line 1"
                onSave={(subheadingLine1) =>
                  updateSection("hero", { ...hero, subheadingLine1 })
                }
              />
              <br />
              <InlineEditableText
                value={hero.subheadingLine2}
                label="Edit Hero Subheading Line 2"
                onSave={(subheadingLine2) =>
                  updateSection("hero", { ...hero, subheadingLine2 })
                }
              />
            </div>

            {/* Bottom Section: CTA */}
            <div
              className={`hero-cta transform-gpu ${
                editMode ? "!opacity-100" : "opacity-0"
              } flex flex-col sm:flex-row items-center justify-center gap-[clamp(0.65rem,2vw,2.5rem)] w-full`}
            >
              <div className="inline-flex items-center gap-2 w-full sm:w-auto justify-center">
                <button
                  onClick={() => scrollToSection(hero.primaryCtaHref)}
                  className="w-full sm:w-auto max-w-xs sm:max-w-none px-[clamp(1.25rem,2.5vw,2rem)] py-[clamp(0.6rem,1.35dvh,1rem)] bg-transparent text-white text-[clamp(0.875rem,1.4vw,1.125rem)] font-bold rounded-full hover:bg-white/10 transition-all transform hover:scale-105 border-2 border-white/30 hover:border-white whitespace-nowrap"
                >
                  {hero.primaryCtaLabel}
                </button>
                {editMode && (
                  <InlineEditableText
                    value={hero.primaryCtaLabel}
                    hrefValue={hero.primaryCtaHref}
                    label="Edit Primary Hero CTA"
                    onSave={(primaryCtaLabel) =>
                      updateSection("hero", { ...hero, primaryCtaLabel })
                    }
                    onSaveHref={(primaryCtaHref) =>
                      updateSection("hero", { ...hero, primaryCtaHref })
                    }
                  >
                    <span className="sr-only">Edit Primary CTA</span>
                  </InlineEditableText>
                )}
              </div>

              <div className="inline-flex items-center gap-2 w-full sm:w-auto justify-center">
                <button
                  onClick={() => scrollToSection(hero.secondaryCtaHref)}
                  className="w-full sm:w-auto max-w-xs sm:max-w-none px-[clamp(1.25rem,2.5vw,2rem)] py-[clamp(0.6rem,1.35dvh,1rem)] bg-transparent text-primary text-[clamp(0.875rem,1.4vw,1.125rem)] font-bold rounded-full hover:bg-primary hover:text-primary-foreground transition-all transform hover:scale-105 shadow-[0_0_20px_rgba(34,197,94,0.5)] border-2 border-primary whitespace-nowrap"
                >
                  {hero.secondaryCtaLabel}
                </button>
                {editMode && (
                  <InlineEditableText
                    value={hero.secondaryCtaLabel}
                    hrefValue={hero.secondaryCtaHref}
                    label="Edit Secondary Hero CTA"
                    onSave={(secondaryCtaLabel) =>
                      updateSection("hero", { ...hero, secondaryCtaLabel })
                    }
                    onSaveHref={(secondaryCtaHref) =>
                      updateSection("hero", { ...hero, secondaryCtaHref })
                    }
                  >
                    <span className="sr-only">Edit Secondary CTA</span>
                  </InlineEditableText>
                )}
              </div>
            </div>

            {/* Scroll Indicator */}
            <div
              className={`scroll-indicator absolute bottom-[clamp(0.5rem,2dvh,1.5rem)] inset-x-0 flex justify-center z-20 ${
                editMode ? "pointer-events-auto" : "pointer-events-none"
              }`}
            >
              <div className="animate-bounce text-center text-[#39ff14]">
                <p className="text-[clamp(0.68rem,1.3vw,1.125rem)] uppercase tracking-widest mb-1 font-light">
                  <InlineEditableText
                    value={hero.scrollIndicatorText}
                    label="Edit Scroll Indicator"
                    onSave={(scrollIndicatorText) =>
                      updateSection("hero", { ...hero, scrollIndicatorText })
                    }
                  />
                </p>
                <ChevronDown className="w-[clamp(1.75rem,3vw,3.25rem)] h-[clamp(1.75rem,3vw,3.25rem)] mx-auto" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
