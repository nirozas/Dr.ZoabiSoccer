import { Award, Target, Users, TrendingUp } from "lucide-react";

const achievements = [
  { icon: Users, label: "500+ Players Trained" },
  { icon: Award, label: "15+ Years Experience" },
  { icon: Target, label: "Elite Tactical Training" },
  { icon: TrendingUp, label: "Proven Results" },
];

export const AboutSection = () => {
  return (
    <section id="about" className="py-20 md:py-32 bg-card">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Image */}
          <div className="relative animate-fade-in">
            <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-muted">
              <img
                src="https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&q=80"
                alt="Dr.GoatZ - Professional Soccer Coach"
                className="w-full h-full object-cover"
              />
            </div>
            {/* Accent decoration */}
            <div className="absolute -bottom-4 -right-4 w-full h-full border-2 border-primary rounded-2xl -z-10" />
          </div>

          {/* Content */}
          <div className="space-y-6 animate-fade-in">
            <div className="space-y-2">
              <p className="text-primary font-semibold tracking-wider uppercase text-sm">
                About The Coach
              </p>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground">
                Dr.GoatZ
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
    </section>
  );
};
