import Link from "next/link";
import { Clapperboard } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Clapperboard className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight">CineVision AI</span>
              <span className="hidden sm:inline-block ml-2 text-xs text-muted-foreground font-medium">Cinema Edition</span>
            </div>
          </Link>
          <Badge variant="outline" className="hidden md:inline-flex text-[11px] border-primary/30 text-primary">
            Preview
          </Badge>
        </div>

        <nav className="flex items-center gap-4 text-sm font-medium sm:gap-6">
          <Link href="/" className="transition-colors hover:text-primary">
            Home
          </Link>
          <Link href="/cinema" className="transition-colors hover:text-primary text-muted-foreground">
            Cinema
          </Link>
        </nav>
      </div>
    </header>
  );
}
