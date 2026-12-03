"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { MovieScreeningBrowser } from "@/components/movie-screening-browser";

interface MovieSelection {
  id: number;
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
}

interface ShowtimeSelection {
  cinema: string;
  label: string;
}

export function CinemaExperience() {
  const router = useRouter();
  const [selectedMovie, setSelectedMovie] = useState<MovieSelection | null>(null);
  const [selectedShowtime, setSelectedShowtime] = useState<ShowtimeSelection | null>(null);
  const [trailerStepComplete, setTrailerStepComplete] = useState(false);
  const selectedMovieId = useRef<number | null>(null);

  const handleMovieSelect = useCallback((movie: MovieSelection | null) => {
    if (selectedMovieId.current !== movie?.id) {
      selectedMovieId.current = movie?.id ?? null;
      setSelectedShowtime(null);
      setTrailerStepComplete(false);
    }
    setSelectedMovie(movie);
  }, []);

  const handleShowtimeSelect = useCallback((showtime: ShowtimeSelection | null) => {
    setSelectedShowtime(showtime);
  }, []);

  const handleContinue = useCallback(() => {
    if (!selectedMovie || !selectedShowtime) return;
    const query = new URLSearchParams({
      movieId: String(selectedMovie.id),
      title: selectedMovie.title,
      cinema: selectedShowtime.cinema,
      showtime: selectedShowtime.label,
    });
    if (selectedMovie.posterPath) query.set("posterPath", selectedMovie.posterPath);
    if (selectedMovie.backdropPath) query.set("backdropPath", selectedMovie.backdropPath);
    router.push(`/cinema/auditorium?${query.toString()}`);
  }, [router, selectedMovie, selectedShowtime]);

  const steps = [
    { label: "Movie", complete: Boolean(selectedMovie), optional: false },
    { label: "Trailer", complete: trailerStepComplete, optional: true },
    { label: "Showtime", complete: Boolean(selectedShowtime), optional: false },
    { label: "Seat preview", complete: false, optional: false },
  ];
  const activeStep = !selectedMovie
    ? 0
    : selectedShowtime ? 3 : trailerStepComplete ? 2 : 1;

  return (
    <>
      <nav aria-label="Booking progress" className="mb-7 overflow-x-auto rounded-2xl border border-white/10 bg-[#11111a] p-3 sm:p-4">
        <ol className="flex min-w-[560px] items-center justify-between gap-2 sm:min-w-0">
          {steps.map((step, index) => {
            const active = index === activeStep;
            return (
              <li key={step.label} className="flex min-w-0 flex-1 items-center gap-2">
                <span
                  aria-current={active ? "step" : undefined}
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                    step.complete
                      ? "border-lime-300 bg-lime-300 text-slate-950"
                      : active
                        ? "border-violet-300 bg-violet-300/15 text-violet-100"
                        : "border-white/15 bg-white/[0.03] text-slate-500"
                  }`}
                >
                  {step.complete ? <Check aria-hidden="true" className="h-4 w-4" /> : index + 1}
                </span>
                <span className="min-w-0">
                  <span className={`block truncate text-xs font-medium sm:text-sm ${active || step.complete ? "text-white" : "text-slate-500"}`}>
                    {step.label}{step.optional ? " · optional" : ""}
                  </span>
                  {index < steps.length - 1 && <span className="sr-only">then</span>}
                </span>
                {index < steps.length - 1 && <span aria-hidden="true" className="h-px min-w-3 flex-1 bg-white/10" />}
              </li>
            );
          })}
        </ol>
      </nav>

      <MovieScreeningBrowser
        onMovieSelect={handleMovieSelect}
        onShowtimeSelect={handleShowtimeSelect}
        onTrailerStepComplete={() => setTrailerStepComplete(true)}
        onContinue={handleContinue}
      />
    </>
  );
}
