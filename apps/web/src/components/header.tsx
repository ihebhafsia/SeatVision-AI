import Link from "next/link";
import { Eye, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Eye className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight">SeatVision AI</span>
              <span className="hidden sm:inline-block ml-2 text-xs text-muted-foreground font-medium">Bernabéu Edition</span>
            </div>
          </Link>
          <Badge variant="outline" className="hidden md:inline-flex text-[11px] border-primary/30 text-primary">
            v0.1.0 MVP
          </Badge>
        </div>

        <nav className="flex items-center gap-6 text-sm font-medium">
          <Link href="/" className="transition-colors hover:text-primary">
            Overview
          </Link>
          <Link href="/stadium" className="transition-colors hover:text-primary text-muted-foreground">
            Stadium Map
          </Link>
          <Link href="#features" className="transition-colors hover:text-primary text-muted-foreground">
            Architecture
          </Link>
          <Link href="#status" className="transition-colors hover:text-primary text-muted-foreground">
            System Status
          </Link>
          <span className="hidden lg:flex items-center gap-1 text-xs text-amber-400/80 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
            <ShieldAlert className="h-3.5 w-3.5" />
            Decision-Support Only (Not Affiliated with Real Madrid)
          </span>
        </nav>
      </div>
    </header>
  );
}
