import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card/40 py-8 text-sm text-muted-foreground">
      <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="text-center md:text-left">
          <p className="font-semibold text-foreground">SeatVision AI — See Before You Book</p>
          <p className="text-xs mt-1">
            Open-source decision-support platform. All stadium models and pricing tiers carry explicit confidence ratings and provenance.
          </p>
        </div>
        <div className="flex items-center gap-6 text-xs">
          <Link href="/docs/DATA_AUDIT.md" className="hover:text-primary">
            Data Audit
          </Link>
          <a
            href="https://github.com/ihebhafsia/SeatVision-AI"
            target="_blank"
            rel="noreferrer"
            className="hover:text-primary"
          >
            GitHub Repository
          </a>
          <span>© 2026 SeatVision AI</span>
        </div>
      </div>
    </footer>
  );
}
