"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Film } from "lucide-react";
import { CinemaExplorer3D } from "@/components/cinema-explorer-3d";

interface CinemaAuditoriumExperienceProps {
  movieId: string;
  title: string;
  posterPath: string;
  backdropPath: string;
  cinema: string;
  showtime: string;
}

interface MovieDetails {
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
}

const tmdbImages = "https://image.tmdb.org/t/p";

function getScreenImage(path: string | null | undefined): string | undefined {
  return path?.startsWith("/") ? `${tmdbImages}/w780${path}` : undefined;
}

export function CinemaAuditoriumExperience({
  movieId,
  title,
  posterPath,
  backdropPath,
  cinema,
  showtime,
}: CinemaAuditoriumExperienceProps) {
  const [movieTitle, setMovieTitle] = useState(title || "Selected movie");
  const [screenImageUrl, setScreenImageUrl] = useState(
    getScreenImage(backdropPath) ?? getScreenImage(posterPath),
  );
  const [movieError, setMovieError] = useState("");
  const isValidMovieId = /^\d+$/.test(movieId);
  const screeningLabel = cinema && showtime ? `${cinema} · ${showtime}` : "";

  useEffect(() => {
    if (!isValidMovieId) return;

    const controller = new AbortController();
    setMovieError("");
    void fetch(`/api/tmdb/movie/${movieId}`, { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) {
          const body = await response.json().catch(() => undefined) as { error?: string } | undefined;
          throw new Error(body?.error || `The movie service returned ${response.status}.`);
        }
        return response.json() as Promise<MovieDetails>;
      })
      .then((details) => {
        if (controller.signal.aborted) return;
        setMovieTitle(details.title || title || "Selected movie");
        setScreenImageUrl(
          getScreenImage(details.backdrop_path) ??
          getScreenImage(details.poster_path) ??
          getScreenImage(backdropPath) ??
          getScreenImage(posterPath),
        );
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        setMovieError(error instanceof Error ? error.message : "The selected movie could not be loaded.");
      });

    return () => controller.abort();
  }, [backdropPath, isValidMovieId, movieId, posterPath, title]);

  return (
    <div>
      <header className="mb-7 flex flex-col gap-5 rounded-2xl border border-white/10 bg-[#11111a] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-4">
          {getScreenImage(posterPath) ? (
            <img
              src={getScreenImage(posterPath)}
              alt={`${movieTitle} poster`}
              className="h-24 w-16 shrink-0 rounded-lg border border-white/10 object-cover"
            />
          ) : (
            <span className="flex h-24 w-16 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-violet-950">
              <Film aria-hidden="true" className="h-6 w-6 text-violet-200" />
            </span>
          )}
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Selected movie · simulated screening</p>
            <h1 className="mt-1 truncate text-xl font-bold text-white sm:text-2xl">{movieTitle}</h1>
            <p className="mt-1 text-sm text-slate-400">{screeningLabel || "Screening details unavailable"}</p>
            {movieError && <p role="status" className="mt-2 text-xs text-amber-200">Movie artwork/details could not be refreshed: {movieError}</p>}
          </div>
        </div>
        <Link
          href="/cinema"
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Change movie or showtime
        </Link>
      </header>

      {isValidMovieId && screeningLabel ? (
        <CinemaExplorer3D
          bookingEnabled
          movieTitle={movieTitle}
          screeningLabel={screeningLabel}
          screenImageUrl={screenImageUrl}
        />
      ) : (
        <div role="alert" className="rounded-xl border border-amber-300/20 bg-amber-300/10 p-5 text-sm text-amber-100">
          Choose a movie and simulated showtime before opening the auditorium.
          <Link href="/cinema" className="ml-1 underline underline-offset-2">Return to movie selection</Link>
        </div>
      )}
    </div>
  );
}
