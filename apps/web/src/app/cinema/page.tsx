import { CinemaExperience } from "@/components/cinema-experience";

export default function CinemaPage() {
  return (
    <div className="container mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">CineVision · Your movie guide</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Pick a film. Find your view.</h1>
        <p className="mt-3 max-w-3xl text-sm text-muted-foreground sm:text-base">
          Explore movies, watch embedded trailers, and choose a simulated screening. Continue to the separate auditorium page to select a seat and preview its fixed view.
        </p>
      </div>
      <CinemaExperience />
    </div>
  );
}
