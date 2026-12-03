import { CinemaAuditoriumExperience } from "@/components/cinema-auditorium-experience";

type AuditoriumSearchParams = Record<string, string | string[] | undefined>;

function getValue(value: string | string[] | undefined): string {
  return typeof value === "string" ? value : "";
}

export default function CinemaAuditoriumPage({
  searchParams,
}: {
  searchParams: AuditoriumSearchParams;
}) {
  return (
    <div className="container mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">CineVision · Seat preview</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Choose your seat. Preview your view.</h1>
        <p className="mt-3 max-w-3xl text-sm text-muted-foreground sm:text-base">
          Select a seat to see its fixed perspective in this procedurally generated auditorium. Availability and prices are simulated.
        </p>
      </div>
      <CinemaAuditoriumExperience
        movieId={getValue(searchParams.movieId)}
        title={getValue(searchParams.title)}
        posterPath={getValue(searchParams.posterPath)}
        backdropPath={getValue(searchParams.backdropPath)}
        cinema={getValue(searchParams.cinema)}
        showtime={getValue(searchParams.showtime)}
      />
    </div>
  );
}
