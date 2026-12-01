export function Footer() {
  return (
    <footer className="border-t border-border bg-card/40 py-8 text-sm text-muted-foreground">
      <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="text-center md:text-left">
          <p className="font-semibold text-foreground">CineVision AI — Choose your seat. Preview your experience.</p>
          <p className="text-xs mt-1">
            Independent cinema seat decision support. Auditorium geometry and prices in this preview are simulated.
          </p>
        </div>
        <div className="flex items-center gap-6 text-xs">
          <a href="/cinema" className="hover:text-primary">Auditorium preview</a>
          <a
            href="https://github.com/ihebhafsia/SeatVision-AI"
            target="_blank"
            rel="noreferrer"
            className="hover:text-primary"
          >
            Source code
          </a>
          <span>© 2026 CineVision AI</span>
        </div>
      </div>
    </footer>
  );
}
