import { Users, User, BarChart3, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const services = [
  {
    icon: Users,
    title: "Competitive Team Coaching",
    description: "Comprehensive team training programs designed for competitive leagues and tournaments.",
    benefits: ["Tactical formations", "Team chemistry", "Match preparation"],
  },
  {
    icon: User,
    title: "Personal / Private Training",
    description: "One-on-one sessions tailored to your specific needs and skill development goals.",
    benefits: ["Custom drills", "Technique refinement", "Position-specific training"],
  },
  {
    icon: BarChart3,
    title: "Tactical & Game Analysis",
    description: "In-depth video analysis and tactical breakdowns to improve game intelligence.",
    benefits: ["Video review", "Opponent analysis", "Strategic planning"],
  },
  {
    icon: Zap,
    title: "Performance Development",
    description: "Holistic programs focusing on physical conditioning, mental toughness, and skill enhancement.",
    benefits: ["Fitness training", "Mental coaching", "Skill progression"],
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
    <section id="services" className="py-20 md:py-32 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16 animate-fade-in">
          <p className="text-primary font-semibold tracking-wider uppercase text-sm mb-2">
            What I Offer
          </p>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            Training Services
          </h2>
          <p className="text-muted-foreground text-lg">
            Comprehensive soccer training programs designed to elevate your game to the next level.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
          {services.map((service, index) => (
            <Card 
              key={index}
              className="group bg-card border-border hover:border-primary/50 transition-all duration-300 animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardHeader>
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <service.icon className="w-7 h-7 text-primary" />
                </div>
                <CardTitle className="text-xl text-foreground">{service.title}</CardTitle>
                <CardDescription className="text-muted-foreground text-base">
                  {service.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 mb-6">
                  {service.benefits.map((benefit, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                      {benefit}
                    </li>
                  ))}
                </ul>
                <Button 
                  variant="outline" 
                  className="w-full border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                  onClick={scrollToContact}
                >
                  Get Started
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
