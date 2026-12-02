import Link from "next/link";
import { ApiHealthBanner } from "@/components/api-health-banner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Box, Eye, Sparkles, ShieldCheck, Check, Clapperboard } from "lucide-react";

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl space-y-12">
      <section className="text-center space-y-6 pt-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs text-primary font-medium">
          <Sparkles className="h-3.5 w-3.5" />
          A better view starts with the right seat
        </div>
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight">
          Choose your seat.
          <span className="block text-primary mt-1">Preview your experience.</span>
        </h1>
        <p className="max-w-2xl mx-auto text-muted-foreground text-base sm:text-lg">
          Explore cinema seating in 3D, compare clearly labeled simulated prices, and find the spot that feels right before you book.
        </p>

        <div className="flex flex-wrap justify-center gap-4 pt-2">
          <Link href="/cinema" className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-8 text-base font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90">
            <Clapperboard className="h-4 w-4" />Explore the cinema
          </Link>
        </div>
      </section>

      <section id="status">
        <ApiHealthBanner />
      </section>

      <section id="features" className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">The cinema, before the credits</h2>
            <p className="text-sm text-muted-foreground">A transparent preview built around your seat and screen.</p>
          </div>
          <Badge variant="outline">Simulation preview</Badge>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500 mb-2">
                <Box className="h-5 w-5" />
              </div>
              <CardTitle className="text-lg">Procedural auditorium</CardTitle>
              <CardDescription>
                Navigate an original, generated 3D room with rows, screen, walls, aisles, and lighting.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-xs space-y-2 text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-500" /> 10 rows and 150 unique seat IDs
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-500" /> Standard, Premium, and VIP zones
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-500" /> Orbit and zoom controls
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-2">
                <Eye className="h-5 w-5" />
              </div>
              <CardTitle className="text-lg">Preview, not a promise</CardTitle>
              <CardDescription>
                The demo auditorium and ticket prices are explicitly simulated, never presented as live venue data.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-xs space-y-2 text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-500" /> No external or paid 3D assets
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-500" /> Prices are labeled estimates for demo only
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-500" /> Seat viewpoint and visibility estimates
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="h-10 w-10 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-500 mb-2">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <CardTitle className="text-lg">Built to preserve</CardTitle>
              <CardDescription>
                Existing PostgreSQL and API foundations are being adapted without dropping prior project data.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-xs space-y-2 text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-500" /> Additive schema changes
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-500" /> Historical phase reports retained
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="p-6 rounded-lg border border-border bg-card/40 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-full bg-primary/10 text-primary">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Clear about what is simulated</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              No cinema affiliation, live screening inventory, or real venue seat views are claimed by this demonstration.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="border-amber-500/30 text-amber-300">Simulated prices</Badge>
        </div>
      </section>
    </div>
  );
}
