import Link from "next/link";
import { ApiHealthBanner } from "@/components/api-health-banner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Box, Layers, Calculator, Sparkles, ShieldCheck, Database, Check } from "lucide-react";

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl space-y-12">
      {/* Hero Section */}
      <section className="text-center space-y-6 pt-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs text-primary font-medium">
          <Sparkles className="h-3.5 w-3.5" />
          Phase 01 Baseline Architecture Deployed
        </div>
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight">
          See Before You Book.
          <span className="block text-primary mt-1">Santiago Bernabéu Sightlines & Pricing.</span>
        </h1>
        <p className="max-w-2xl mx-auto text-muted-foreground text-base sm:text-lg">
          An open, mathematically grounded decision-support engine. Calculate UEFA standard C-values, inspect 3D simulated seat views, and evaluate ticket price fairness with zero fabricated data.
        </p>

        <div className="flex flex-wrap justify-center gap-4 pt-2">
          <Link
            href="/stadium"
            className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-8 text-base font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
          >
            <Box className="h-4 w-4" /> Explore 2D Stadium Map
          </Link>
          <Button variant="outline" size="lg" className="gap-2">
            <Calculator className="h-4 w-4" /> Sightline Calculator
          </Button>
        </div>
      </section>

      {/* Live System Integration Status */}
      <section id="status">
        <ApiHealthBanner />
      </section>

      {/* Architecture Modules Grid */}
      <section id="features" className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Core Architecture Modules</h2>
            <p className="text-sm text-muted-foreground">Built to execute Phase 01 through Phase 14 specifications.</p>
          </div>
          <Badge variant="outline">Monorepo Baseline</Badge>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500 mb-2">
                <Layers className="h-5 w-5" />
              </div>
              <CardTitle className="text-lg">2D/3D Hybrid Engine</CardTitle>
              <CardDescription>
                OpenStreetMap GIS footprint anchor combined with procedural Three.js GLB tiers and accessible SVG fallback.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-xs space-y-2 text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-500" /> WGS84 Geo-referenced pitch (105m x 68m)
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-500" /> Multi-LOD performance budget (&lt;15MB)
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-500" /> Mobile touch and keyboard accessible
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-2">
                <Calculator className="h-5 w-5" />
              </div>
              <CardTitle className="text-lg">Sightline Ray-Tracer</CardTitle>
              <CardDescription>
                UEFA & SGSA Green Guide C-value standard with 3D volumetric ray-casting against physical stadium obstructions.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-xs space-y-2 text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-500" /> C-value formula (90mm-120mm thresholds)
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-500" /> 11-point pitch collision sample grid
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-500" /> 360 halo board and railing occluders
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="h-10 w-10 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-500 mb-2">
                <Database className="h-5 w-5" />
              </div>
              <CardTitle className="text-lg">ASP.NET Core & EF Core</CardTitle>
              <CardDescription>
                High-performance relational persistence in PostgreSQL with RFC 7807 error responses and complete audit trail.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-xs space-y-2 text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-500" /> Strict provenance on every entity
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-500" /> Multi-tier match categorization (AAA to B)
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-500" /> Zero fabricated live feeds or prices
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Governance & Integrity Commitment */}
      <section className="p-6 rounded-lg border border-border bg-card/40 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-full bg-primary/10 text-primary">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Data Integrity Guarantee</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Verified datasets, transparent licensing, and clear confidence tags (verified, estimated, demo, unknown) on all geometry and pricing.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="border-emerald-500/30 text-emerald-400">
            ODbL 1.0 (OSM)
          </Badge>
          <Badge variant="outline" className="border-blue-500/30 text-blue-400">
            CC-BY 4.0 (IGN PNOA)
          </Badge>
          <Badge variant="outline" className="border-purple-500/30 text-purple-400">
            CC0 (OpenFootball)
          </Badge>
        </div>
      </section>
    </div>
  );
}
