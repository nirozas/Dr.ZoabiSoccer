export const Footer = () => {
  return (
    <footer className="py-8 bg-card border-t border-border relative z-20">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-xl font-bold text-primary">Dr.Zoabi</div>
          <p className="text-sm text-muted-foreground text-center">
            © {new Date().getFullYear()} Dr.Zoabi Soccer Coaching. All rights reserved.
          </p>
          <div className="text-sm text-muted-foreground">
            Elite Soccer Development
          </div>
        </div>
      </div>
    </footer>
  );
};
