import { CinemaExplorer3D } from "@/components/cinema-explorer-3d";

export default function CinemaPage() {
  return (
    <div className="container mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8">
        <p className="text-sm font-medium text-primary">CineVision Demo · Procedural auditorium</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Explore the auditorium</h1>
        <p className="mt-3 max-w-3xl text-sm text-muted-foreground sm:text-base">
          Preview 150 uniquely identified seats across Standard, Premium, and VIP zones.
          Seat selection and screen viewpoint simulation are the next cinema phase.
        </p>
      </div>
      <CinemaExplorer3D />
    </div>
  );
}
