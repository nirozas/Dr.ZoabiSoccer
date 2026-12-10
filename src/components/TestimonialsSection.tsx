import { Quote } from "lucide-react";

const testimonials = [
  {
    quote: "Dr.Zoabi transformed our team's performance. His tactical approach and attention to detail helped us win our division championship.",
    name: "Marcus Johnson",
    role: "Team Captain, Elite FC",
  },
  {
    quote: "The personal training sessions improved my son's confidence and skills dramatically. He went from bench player to starter in one season.",
    name: "Sarah Mitchell",
    role: "Parent",
  },
  {
    quote: "The game analysis sessions opened my eyes to aspects of soccer I never considered. My decision-making on the field has improved tremendously.",
    name: "David Chen",
    role: "Club Player",
  },
];

export const TestimonialsSection = () => {
  return (
    <section className="py-20 md:py-32 bg-card relative z-20">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16 animate-fade-in">
          <p className="text-primary font-semibold tracking-wider uppercase text-sm mb-2">
            Success Stories
          </p>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            What Players Say
          </h2>
          <p className="text-muted-foreground text-lg">
            Real results from dedicated players and teams.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="relative p-6 lg:p-8 rounded-2xl bg-background border border-border hover:border-primary/50 transition-colors animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <Quote className="w-10 h-10 text-primary/20 mb-4" />
              <blockquote className="text-muted-foreground text-base leading-relaxed mb-6">
                "{testimonial.quote}"
              </blockquote>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-primary font-bold text-lg">
                    {testimonial.name.charAt(0)}
                  </span>
                </div>
                <div>
                  <p className="font-semibold text-foreground">{testimonial.name}</p>
                  <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
