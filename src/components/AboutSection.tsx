
import { Award, Target, Users, TrendingUp } from "lucide-react";
import { InteractiveCard } from "@/components/ui/InteractiveCard";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import AutoScroll from "embla-carousel-auto-scroll";
import { ImageMagnifier } from "@/components/ui/image-magnifier";
import player1 from "@/assets/player-1.webp";
import player2 from "@/assets/player-2.webp";
import player3 from "@/assets/player-3.webp";
import player4 from "@/assets/player-4.webp";
import player5 from "@/assets/player-5.webp";
import player6 from "@/assets/player-6.webp";
import player7 from "@/assets/player-7.webp";
import player8 from "@/assets/player-8.webp";

const playerImages = [
  player1,
  player2,
  player3,
  player4,
  player5,
  player6,
  player7,
  player8,
];

const achievements = [
  { icon: Users, label: "500+ Players Trained" },
  { icon: Award, label: "15+ Years Experience" },
  { icon: Target, label: "Elite Tactical Training" },
  { icon: TrendingUp, label: "Proven Results" },
];

export const AboutSection = () => {
  return (
    <section id="about" className="py-20 md:py-32 bg-card relative z-20 overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Image / Interactive Card */}
          <div className="relative animate-fade-in w-full flex justify-center lg:justify-end">
            <InteractiveCard />
          </div>

          {/* Content */}
          <div className="space-y-6 animate-fade-in">
            <div className="space-y-2">
              <p className="text-primary font-semibold tracking-wider uppercase text-sm">
                About The Coach
              </p>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground">
                Dr.Zoabi
              </h2>
            </div>

            <div className="space-y-4 text-muted-foreground text-lg leading-relaxed">
              <p>
                With over 15 years of experience in competitive soccer coaching, I've dedicated my career to developing players who excel both on and off the field. My approach combines tactical intelligence with disciplined training methodologies.
              </p>
              <p>
                I believe in building players from the ground up—focusing on fundamentals, mental toughness, and game intelligence. Every session is designed to push boundaries while maintaining technical precision.
              </p>
              <p>
                Whether you're part of a competitive team or seeking personal development, my goal is to unlock your full potential through structured, results-driven coaching.
              </p>
            </div>

            {/* Achievements */}
            <div className="grid grid-cols-2 gap-4 pt-6">
              {achievements.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 p-4 rounded-lg bg-background border border-border"
                >
                  <item.icon className="w-6 h-6 text-primary flex-shrink-0" />
                  <span className="text-sm font-medium text-foreground">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Carousel */}
      <div className="mt-20 animate-fade-in w-full">
        <Carousel
          plugins={[
            AutoScroll({
              speed: 1,
              stopOnInteraction: false,
              stopOnMouseEnter: true,
            }),
          ]}
          opts={{
            align: "start",
            loop: true,
            dragFree: true,
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-0">
            {playerImages.map((src, index) => (
              <CarouselItem key={index} className="pl-0 basis-1/2 md:basis-1/2 lg:basis-1/3 xl:basis-1/4">
                <div className="p-1">
                  <div className="flex flex-col items-center justify-center p-2">
                    <ImageMagnifier
                      src={src}
                      alt={`Gallery image ${index + 1}`}
                      loading="lazy"
                      decoding="async"
                      className="w-auto h-[200px] md:h-[400px]"
                      zoomLevel={2.5}
                    />
                    <p className="mt-2 text-sm font-medium text-muted-foreground">
                      Player Name
                    </p>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          {/* Removed buttons as per request for "move on its own" implicitly, but keeping them hidden/accessible if needed, or just removing them for cleaner look? User didn't ask to remove, but usually marquee doesn't have buttons. I'll comment them out or leave them hidden. */}
          <CarouselPrevious className="hidden" />
          <CarouselNext className="hidden" />
        </Carousel>
      </div>
    </section>
  );
};
