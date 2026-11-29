import { StadiumMap } from "@/components/stadium-map";

export default function StadiumPage() {
  return (
    <div className="container mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8">
        <p className="text-sm font-medium text-primary">Phase 03 · Interactive 2D Stadium Map</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Explore the Bernabéu layout</h1>
        <p className="mt-3 max-w-3xl text-sm text-muted-foreground sm:text-base">
          Select a stand and tier to inspect the matching section record. The layout is illustrative and
          explicitly separate from verified, survey-grade geometry.
        </p>
      </div>
      <StadiumMap />
    </div>
  );
}
