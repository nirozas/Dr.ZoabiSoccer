import { useLayoutEffect, useRef, useState, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ParticleTextEffect } from "@/components/ui/particle-text-effect";

gsap.registerPlugin(ScrollTrigger);

export const HeroSection = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLElement>(null);
  const [videoSrc, setVideoSrc] = useState<string>("");
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  const scrollToSection = (href: string) => {
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Preloader Logic
  useEffect(() => {
    const controller = new AbortController();
    let objectUrl = "";
    let settled = false;

    const fallbackTimer = window.setTimeout(() => {
      if (!settled) {
        controller.abort();
        setVideoSrc("/hero-vid-optimized.mp4");
        setIsLoaded(true);
      }
    }, 15000);

    const fetchVideo = async () => {
      try {
        const response = await fetch("/hero-vid-optimized.mp4", {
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
        objectUrl = URL.createObjectURL(blob);
        settled = true;
        window.clearTimeout(fallbackTimer);
        setVideoSrc(objectUrl);
        setIsLoaded(true);
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error("Video load failed:", error);
        settled = true;
        window.clearTimeout(fallbackTimer);
        setVideoSrc("/hero-vid-optimized.mp4");
        setIsLoaded(true);
      }
    };

    fetchVideo();

    return () => {
      window.clearTimeout(fallbackTimer);
      controller.abort();
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, []);

  useLayoutEffect(() => {
    if (!isLoaded || !videoSrc) return;

    const video = videoRef.current;
    const container = containerRef.current;

    if (!video || !container) return;

    const stopAutoplay = () => {
      video.pause();
    };
    // Permanent "trap": The video should NEVER play. We only scrub.
    video.addEventListener("play", stopAutoplay);
    if (!video.paused) stopAutoplay();

    let st: ScrollTrigger | null = null;
    let targetTime = 0;

    // smooth the seeking (much more consistent than tweening currentTime directly)
    const tick = () => {
      if (!video.duration || !isFinite(video.duration)) return;

      const current = video.currentTime || 0;
      const diff = targetTime - current;

      // simple damped approach for smoothing
      if (Math.abs(diff) > 0.01) {
        video.currentTime = current + diff * 0.15;
      }
    };

    const setupScrollTrigger = () => {
      if (!video.duration || !isFinite(video.duration)) return;

      // kill only our trigger (not global!)
      if (st) st.kill();

      // refresh measurements once metadata is ready
      ScrollTrigger.refresh();

      st = ScrollTrigger.create({
        trigger: container,
        start: "top top",
        end: "bottom bottom",
        scrub: false, // we do our own smoothing via ticker
        onUpdate: (self) => {
          targetTime = self.progress * video.duration;
        },
      });

      // prime decode a bit (helps Safari)
      try {
        if (targetTime === 0 && video.currentTime === 0) {
          video.currentTime = 0.0001;
        }
      } catch {
        // Ignore initial seek decode hint errors
      }

      gsap.ticker.add(tick);

      // Hero content visibility animations (Separate from video sync)
      const contentElements = [
        ".hero-particle-effect",
        ".hero-subheading",
        ".hero-cta"
      ];

      // Simplify logic: Content fades in and stays
      gsap.to(contentElements, {
        opacity: 1,
        y: 0,
        duration: 0.5,
        ease: "power2.out",
        scrollTrigger: {
          trigger: container,
          start: "30% top",
          end: "30% top",
          toggleActions: "play none none reverse", // Play on enter, reverse on leave back
        }
      });

      // Animate Scroll Indicator OUT
      gsap.to(".scroll-indicator", {
        opacity: 0,
        y: 20,
        duration: 0.2,
        scrollTrigger: {
          trigger: container,
          start: "top top", // Immediately
          end: "10% top", // Disappear very quickly (within 50px of scroll)
          toggleActions: "play none none reverse", // Come back on reverse
          scrub: true // Tie to scroll for immediate feedback
        }
      });
    };

    // Event listeners to ensure we catch the moment duration is ready
    const onMeta = () => setupScrollTrigger();
    video.addEventListener("loadedmetadata", onMeta);
    video.addEventListener("durationchange", onMeta);

    // Immediate check in case it's already ready
    if (video.readyState >= 1) {
      setupScrollTrigger();
    }

    return () => {
      gsap.ticker.remove(tick);
      if (st) st.kill();
      video.removeEventListener("loadedmetadata", onMeta);
      video.removeEventListener("durationchange", onMeta);
      video.removeEventListener("play", stopAutoplay);
      ScrollTrigger.getAll().filter(t => t.trigger === container).forEach(t => t.kill());
    };
  }, [isLoaded, videoSrc]);

  // Dynamic font size calculation
  const [fontSize, setFontSize] = useState(100);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      // Mobile breakpoint (768px). Below this, we stack the text.
      const isMob = width < 768;
      setIsMobile(isMob);

      // Calibrated ratios:
      // Desktop: 100px / 1728px ≈ 0.058 (Split layout)
      // Mobile: Larger font for readability, e.g. 0.11 (Stacked layout)
      const ratio = isMob ? 0.11 : 0.058;
      const calculated = Math.round(width * ratio);
      setFontSize(calculated);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <>
      {/* Loading Screen */}
      <div
        className={`fixed inset-0 z-50 bg-black flex flex-col items-center justify-center transition-opacity duration-700 ${isLoaded ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
      >
        {/* Loading UI Content */}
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

      {/* 
        ARCHITECTURAL CHANGE: Relative Wrapper + Inner Sticky
        - Outer section is the "Scroll Track" (400vh) in normal flow.
        - Inner div is Sticky (100vh) and holds the visuals.
        - ScrollTrigger triggers on the Outer section, but visual stays pinned via CSS.
      */}
      <section
        id="home"
        ref={containerRef}
        className="relative w-full h-[400vh] bg-black"
      >
        <div className="sticky top-0 w-full h-screen overflow-hidden">

          {/* Poster Background for Immediate Paint */}
          <img
            src="/hero-poster.webp"
            alt=""
            aria-hidden="true"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover"
          />

          {/* Video Layer */}
          {videoSrc && (
            <video
              ref={videoRef}
              className="absolute inset-0 w-full h-full object-cover"
              src={videoSrc}
              muted
              playsInline
              preload="auto"
              poster="/hero-poster.webp"
            />
          )}

          {/* Overlay */}
          <div className="absolute inset-0 bg-black/50" />

          {/* Particle Text Effect Layer */}
          <div className="hero-particle-effect opacity-0 absolute inset-0 z-10 pointer-events-none">
            <ParticleTextEffect
              textElements={isMobile ? [
                // Mobile: Stacked & Centered
                { text: "Train Like a Pro", x: 0.5, y: 0.15, fontSize: fontSize, align: "center" },
                { text: "Play Like a Star", x: 0.5, y: 0.23, fontSize: fontSize, align: "center" },
              ] : [
                // Desktop: Corners
                { text: "Train Like a Pro", x: 0.05, y: 0.1, fontSize: fontSize, align: "left" },
                { text: "Play Like a Star", x: 0.95, y: 0.1, fontSize: fontSize, align: "right" },
              ]}
              color={{ r: 57, g: 255, b: 20 }} // Neon Green
              className="w-full h-full"
            />
          </div>

          {/* Content Container */}
          <div className="relative z-20 w-full h-full flex flex-col justify-between pt-32 pb-24">
            {/* Center Content: Subheading */}
            <div className="flex-1 flex items-center justify-center px-4 mt-96">
              <p className="hero-subheading opacity-0 text-2xl md:text-4xl text-white/90 font-semibold tracking-wide max-w-7xl text-center drop-shadow-md leading-relaxed">
                Train smarter, Think stronger, Build skill, gain confidence.<br />
                Play with an edge that turns effort into dominance.
              </p>
            </div>

            {/* Bottom Section: CTA */}
            <div className="hero-cta transform-gpu opacity-0 flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12 pb-8 md:pr-16">
              <button
                onClick={() => scrollToSection("#about")}
                className="px-8 py-4 bg-transparent text-white text-lg font-bold rounded-full hover:bg-white/10 transition-all transform hover:scale-105 border-2 border-white/30 hover:border-white"
              >
                ✨ See How Stars Are Made ✨
              </button>
              <button
                onClick={() => scrollToSection("#contact")}
                className="px-8 py-4 bg-transparent text-primary text-lg font-bold rounded-full hover:bg-primary hover:text-primary-foreground transition-all transform hover:scale-105 shadow-[0_0_20px_rgba(34,197,94,0.5)] border-2 border-primary"
              >
                🌟 Become a Star 🌟
              </button>
            </div>

            {/* Scroll Indicator (Visible initially, fades out on scroll) */}
            <div className="scroll-indicator absolute bottom-24 md:bottom-8 inset-x-0 flex justify-center z-20 pointer-events-none">
              <div className="animate-bounce text-center text-[#39ff14]">
                <p className="text-xl uppercase tracking-widest mb-2 font-light">Scroll to Explore</p>
                <ChevronDown className="w-16 h-16 mx-auto" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

