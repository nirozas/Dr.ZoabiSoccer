import { LineChart, Target, Brain, Activity } from "lucide-react";

const analysisFeatures = [
  {
    icon: LineChart,
    title: "Match Breakdown",
    description: "Comprehensive video analysis of every match to identify strengths and areas for improvement.",
  },
  {
    icon: Target,
    title: "Tactical Diagrams",
    description: "Visual representations of formations, movements, and set-piece strategies.",
  },
  {
    icon: Brain,
    title: "Player Positioning",
    description: "Heat maps and positioning analysis to optimize spatial awareness and decision-making.",
  },
  {
    icon: Activity,
    title: "Performance Insights",
    description: "Data-driven metrics tracking progress, fitness levels, and skill development over time.",
  },
];

export const AnalysisSection = () => {
  return (
    <section id="analysis" className="py-20 md:py-32 bg-background relative z-20">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Content */}
          <div className="space-y-8 animate-fade-in">
            <div className="space-y-2">
              <p className="text-primary font-semibold tracking-wider uppercase text-sm">
                Game Intelligence
              </p>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground">
                Analysis Board
              </h2>
              <p className="text-muted-foreground text-lg pt-2">
                Elevate your game with professional-grade tactical analysis and performance tracking.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              {analysisFeatures.map((feature, index) => (
                <div
                  key={index}
                  className="space-y-3 p-4 rounded-xl bg-card border border-border hover:border-primary/50 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <feature.icon className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Tactics Board Visualization */}
          <div className="relative animate-fade-in">
            <div className="aspect-[4/3] rounded-2xl bg-card border border-border p-6 overflow-hidden">
              {/* Soccer field representation */}
              <div className="relative w-full h-full bg-primary/5 rounded-xl border-2 border-primary/30">
                {/* Field lines */}
                <div className="absolute inset-0">
                  {/* Center line */}
                  <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-primary/30" />
                  {/* Center circle */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full border-2 border-primary/30" />
                  {/* Goal areas */}
                  <div className="absolute top-1/4 left-0 w-12 h-1/2 border-2 border-l-0 border-primary/30 rounded-r-lg" />
                  <div className="absolute top-1/4 right-0 w-12 h-1/2 border-2 border-r-0 border-primary/30 rounded-l-lg" />
                </div>

                {/* Player positions */}
                <div className="absolute top-1/4 left-1/4 w-4 h-4 rounded-full bg-primary animate-pulse" />
                <div className="absolute top-1/2 left-1/3 w-4 h-4 rounded-full bg-primary animate-pulse delay-100" />
                <div className="absolute top-3/4 left-1/4 w-4 h-4 rounded-full bg-primary animate-pulse delay-200" />
                <div className="absolute top-1/3 left-1/2 w-4 h-4 rounded-full bg-primary animate-pulse delay-300" />
                <div className="absolute top-2/3 left-1/2 w-4 h-4 rounded-full bg-primary animate-pulse delay-500" />
                <div className="absolute top-1/2 left-2/3 w-4 h-4 rounded-full bg-accent animate-pulse delay-400" />
                <div className="absolute top-1/4 right-1/4 w-4 h-4 rounded-full bg-accent animate-pulse delay-100" />
                <div className="absolute top-3/4 right-1/4 w-4 h-4 rounded-full bg-accent animate-pulse delay-300" />

                {/* Movement arrows */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100">
                  <defs>
                    <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                      <polygon points="0 0, 10 3.5, 0 7" className="fill-primary/60" />
                    </marker>
                  </defs>
                  <path d="M 25 50 Q 40 40 50 35" className="stroke-primary/60 fill-none" strokeWidth="1" markerEnd="url(#arrowhead)" />
                  <path d="M 25 75 Q 35 60 45 55" className="stroke-primary/60 fill-none" strokeWidth="1" markerEnd="url(#arrowhead)" />
                </svg>
              </div>

              {/* Stats overlay */}
              <div className="absolute bottom-2 right-2 bg-background/90 backdrop-blur-sm rounded-lg p-3 border border-border">
                <div className="text-xs text-muted-foreground mb-1">Possession</div>
                <div className="text-lg font-bold text-primary">64%</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
