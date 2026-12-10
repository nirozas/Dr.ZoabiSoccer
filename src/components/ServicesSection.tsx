import { Users, User, BarChart3, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const services: Array<{
  icon: typeof Users;
  title: string;
  description: string;
  benefits: string[];
  included?: boolean;
}> = [
  {
    icon: Users,
    title: "Competitive Team Coaching",
    description: "Comprehensive team training programs designed for competitive leagues and tournaments—structured weekly plans with role-specific drills and game-model sessions that sharpen tactics, chemistry, and fitness to build consistency and results.",
    benefits: ["Tactical formations", "Team chemistry", "Match preparation"],
  },
  {
    icon: User,
    title: "Personal / Private Training",
    description: "One-on-one sessions tailored to your specific needs and skill-development goals. built around your strengths, your gaps, and your timeline for results, with a personalized plan, focused coaching, and consistent improvements you can feel in games.",
    benefits: ["Technique refinement", "Custom drills", "Position-specific training"],
  },
  {
    icon: BarChart3,
    title: "Tactical & Game Analysis",
    description: "In-depth video analysis, tactical breakdowns, and role-specific feedback to boost your game IQ, awareness, and consistency in real match situations.",
    benefits: ["Opponent analysis", "Video review", "Strategic planning"],
    included: true,
  },
  {
    icon: Zap,
    title: "Performance Development",
    description: "Complete development programs that build fitness, mental strength, and technical sharpness. so you play faster, last longer, and stay composed under pressure.",
    benefits: ["Fitness training", "Mental coaching", "Skill progression"],
    included: true,
  },
];

export const ServicesSection = () => {
  const scrollToContact = () => {
    const element = document.querySelector("#contact");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="services" className="min-h-screen py-8 md:py-10 pt-14 md:pt-20 bg-background relative z-20 flex flex-col">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-10 animate-fade-in">
          <p className="text-primary font-semibold tracking-wider uppercase text-sm mb-2">
            How Stars Are Made
          </p>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            Training Services
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
          {services.map((service, index) => (
            <Card
              key={index}
              className="group bg-card border-border hover:border-primary/50 transition-all duration-300 animate-fade-in overflow-hidden flex flex-col h-full"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardHeader className="p-6 pb-4 flex-1">
                <div className="flex items-center justify-between mb-6">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors shrink-0">
                    <service.icon className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl md:text-2xl font-bold text-foreground text-center px-4">
                    {service.title}
                  </CardTitle>
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors shrink-0">
                    <service.icon className="w-6 h-6 text-primary" />
                  </div>
                </div>
                <CardDescription className="text-muted-foreground text-base text-left">
                  {service.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="px-6 pb-2 pt-0">
                <ul className="grid grid-cols-3 gap-2 mb-6 w-full">
                  {service.benefits.map((benefit, i) => (
                    <li
                      key={i}
                      className={`flex items-center gap-2 text-sm text-muted-foreground ${i === 0 ? "justify-self-start" :
                        i === 1 ? "justify-self-center" :
                          "justify-self-end"
                        }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
                {service.included ? (
                  <p className="text-primary font-bold text-sm text-center py-2 uppercase tracking-wide">
                    Included in Personal & Team Plans
                  </p>
                ) : (
                  <Button
                    variant="outline"
                    className="w-full border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                    onClick={scrollToContact}
                  >
                    Get Started
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section >
  );
};
