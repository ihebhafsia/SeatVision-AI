"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  Check,
  ChevronRight,
  Clapperboard,
  Clock3,
  Film,
  Play,
  Search,
  Star,
  X,
} from "lucide-react";

interface TmdbMovie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  genre_ids?: number[];
  genres?: Array<{ id: number; name: string }>;
  runtime?: number | null;
}

interface MovieListResponse {
  results: TmdbMovie[];
}

interface Genre {
  id: number;
  name: string;
}

interface GenreListResponse {
  genres: Genre[];
}

interface MovieVideo {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
}

interface MovieVideosResponse {
  results: MovieVideo[];
}

interface MovieScreeningBrowserProps {
  onMovieSelect?: (movie: {
    id: number;
    title: string;
    posterPath: string | null;
    backdropPath: string | null;
  } | null) => void;
  onShowtimeSelect?: (screening: { cinema: string; label: string } | null) => void;
  onTrailerStepComplete?: () => void;
  onContinue?: () => void;
}

type CatalogueCategory = "now_playing" | "popular" | "upcoming";

const categoryTabs: Array<{ id: CatalogueCategory; label: string }> = [
  { id: "now_playing", label: "Now playing" },
  { id: "popular", label: "Popular" },
  { id: "upcoming", label: "Coming soon" },
];

const cinemaOptions = ["CineVision Downtown (demo)", "CineVision Riverside (demo)"];
const showtimeOptions = ["16:30", "18:45", "21:15"];
const tmdbImages = "https://image.tmdb.org/t/p";

async function fetchTmdb<T>(endpoint: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(endpoint, { signal, cache: "no-store" });
  if (!response.ok) {
    const body = await response.json().catch(() => undefined) as { error?: string } | undefined;
    throw new Error(body?.error || `The movie service returned ${response.status}.`);
  }
  return response.json() as Promise<T>;
}

function formatRuntime(minutes: number | null | undefined): string {
  if (!minutes || minutes < 1) return "Runtime not listed";
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return hours ? `${hours}h ${remainingMinutes}m` : `${remainingMinutes}m`;
}

function formatReleaseDate(date: string): string {
  if (!date) return "Release date not listed";
  const parsedDate = new Date(`${date}T12:00:00`);
  if (Number.isNaN(parsedDate.getTime())) return "Release date not listed";
  return new Intl.DateTimeFormat(undefined, { year: "numeric", month: "short", day: "numeric" }).format(parsedDate);
}

function YoutubeTrailer({ videoId, movieTitle }: { videoId: string; movieTitle: string }) {
  const [origin, setOrigin] = useState("");
  const [playerError, setPlayerError] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const playerParameters = new URLSearchParams({
    autoplay: "0",
    controls: "1",
    enablejsapi: "1",
    rel: "0",
  });
  if (origin) playerParameters.set("origin", origin);

  return (
    <div>
      <div className="aspect-video overflow-hidden rounded-xl bg-black">
        <iframe
          title={`${movieTitle} trailer`}
          src={`https://www.youtube.com/embed/${encodeURIComponent(videoId)}?${playerParameters.toString()}`}
          className="h-full w-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          onError={() => setPlayerError("YouTube could not load this embedded trailer. Try another movie or come back later.")}
        />
      </div>
      {playerError && <p role="alert" className="mt-3 text-sm text-amber-200">{playerError}</p>}
    </div>
  );
}

export function MovieScreeningBrowser({
  onMovieSelect,
  onShowtimeSelect,
  onTrailerStepComplete,
  onContinue,
}: MovieScreeningBrowserProps) {
  const [category, setCategory] = useState<CatalogueCategory>("now_playing");
  const [searchInput, setSearchInput] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [movies, setMovies] = useState<TmdbMovie[]>([]);
  const [selectedMovieId, setSelectedMovieId] = useState<number | null>(null);
  const [movieDetails, setMovieDetails] = useState<TmdbMovie | null>(null);
  const [videos, setVideos] = useState<MovieVideo[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [genreError, setGenreError] = useState("");
  const [videoError, setVideoError] = useState("");
  const [genreFilter, setGenreFilter] = useState("");
  const [selectedCinema, setSelectedCinema] = useState(cinemaOptions[0]);
  const [selectedDay, setSelectedDay] = useState<"today" | "tomorrow">("today");
  const [selectedShowtime, setSelectedShowtime] = useState("");
  const [listError, setListError] = useState("");
  const [detailsError, setDetailsError] = useState("");
  const [loadingMovies, setLoadingMovies] = useState(true);
  const [trailerOpen, setTrailerOpen] = useState(false);

  const listUrl = submittedSearch
    ? `/api/tmdb/search/movie?query=${encodeURIComponent(submittedSearch)}`
    : `/api/tmdb/movie/${category}`;
  const selectedSummary = movies.find((movie) => movie.id === selectedMovieId) ?? null;
  const filteredMovies = useMemo(
    () => movies.filter((movie) => !genreFilter || movie.genre_ids?.includes(Number(genreFilter))),
    [genreFilter, movies],
  );
  const selectedMovie = movieDetails?.id === selectedMovieId ? movieDetails : selectedSummary;
  const trailer = videos.find((video) => video.site === "YouTube" && video.type === "Trailer" && video.official)
    ?? videos.find((video) => video.site === "YouTube" && video.type === "Trailer")
    ?? videos.find((video) => video.site === "YouTube");
  const selectedDate = new Date();
  if (selectedDay === "tomorrow") selectedDate.setDate(selectedDate.getDate() + 1);
  const selectedDateLabel = new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" }).format(selectedDate);

  useEffect(() => {
    const controller = new AbortController();
    setLoadingMovies(true);
    setListError("");

    void fetchTmdb<MovieListResponse>(listUrl, controller.signal)
      .then((response) => {
        const results = response.results ?? [];
        setMovies(results);
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        setMovies([]);
        setSelectedMovieId(null);
        onMovieSelect?.(null);
        setListError(error instanceof Error ? error.message : "The movie catalogue could not be loaded.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingMovies(false);
      });

    return () => controller.abort();
  }, [listUrl, onMovieSelect]);

  useEffect(() => {
    const controller = new AbortController();
    setGenreError("");
    void fetchTmdb<GenreListResponse>("/api/tmdb/genre/movie/list", controller.signal)
      .then((response) => setGenres(response.genres ?? []))
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setGenres([]);
          setGenreError(error instanceof Error ? error.message : "Movie genres could not be loaded.");
        }
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!filteredMovies.length) {
      if (selectedMovieId !== null) setSelectedMovieId(null);
      onMovieSelect?.(null);
      return;
    }

    if (!filteredMovies.some((movie) => movie.id === selectedMovieId)) {
      const firstMovie = filteredMovies[0];
      setSelectedMovieId(firstMovie.id);
      onMovieSelect?.({
        id: firstMovie.id,
        title: firstMovie.title,
        posterPath: firstMovie.poster_path,
        backdropPath: firstMovie.backdrop_path,
      });
    }
  }, [filteredMovies, onMovieSelect, selectedMovieId]);

  useEffect(() => {
    if (!selectedMovieId) {
      setMovieDetails(null);
      setVideos([]);
      return;
    }

    const controller = new AbortController();
    setMovieDetails(null);
    setVideos([]);
    setDetailsError("");
    setVideoError("");
    const movieId = selectedMovieId;

    void Promise.all([
      fetchTmdb<TmdbMovie>(`/api/tmdb/movie/${movieId}`, controller.signal),
      fetchTmdb<MovieVideosResponse>(`/api/tmdb/movie/${movieId}/videos`, controller.signal)
        .catch((error: unknown) => {
          if (error instanceof Error && error.name === "AbortError") throw error;
          setVideoError(error instanceof Error ? error.message : "Trailer information could not be loaded.");
          return { results: [] };
        }),
    ])
      .then(([details, videoResponse]) => {
        setMovieDetails(details);
        setVideos(videoResponse.results ?? []);
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        setDetailsError(error instanceof Error ? error.message : "Movie details could not be loaded.");
      });

    return () => controller.abort();
  }, [selectedMovieId]);

  function chooseMovie(movie: TmdbMovie) {
    setSelectedMovieId(movie.id);
    setSelectedShowtime("");
    onMovieSelect?.({
      id: movie.id,
      title: movie.title,
      posterPath: movie.poster_path,
      backdropPath: movie.backdrop_path,
    });
    onShowtimeSelect?.(null);
  }

  function chooseShowtime(time: string) {
    const label = `${selectedDateLabel} · ${time} · simulated`;
    setSelectedShowtime(time);
    onShowtimeSelect?.({ cinema: selectedCinema, label });
  }

  const movieGenres = movieDetails?.genres
    ?? selectedSummary?.genre_ids?.map((id) => genres.find((genre) => genre.id === id)).filter((genre): genre is Genre => Boolean(genre))
    ?? [];

  return (
    <section
      id="movie-catalog"
      aria-labelledby="movie-screening-heading"
      className="mb-9 overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(ellipse_at_75%_0%,rgba(124,58,237,0.17),transparent_42%),linear-gradient(145deg,#11101a,#090a12)] p-5 shadow-2xl shadow-black/20 sm:p-8"
    >
      <header className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">
            <Clapperboard className="h-4 w-4" />
            01 · Choose a movie
          </p>
          <h2 id="movie-screening-heading" className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Find your next film
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Explore real movie details and official trailers, then continue with clearly marked demo showtimes and seats.
          </p>
        </div>
        <span className="w-fit rounded-full border border-violet-300/20 bg-violet-300/10 px-3 py-1.5 text-xs font-medium text-violet-200">
          Movie data by TMDB
        </span>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(245px,0.8fr)_minmax(0,1.7fr)]">
        <aside aria-label="Movie catalogue" className="min-w-0">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Movie categories">
            {categoryTabs.map((tab) => (
              <button
                key={tab.id}
                id={`movie-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={!submittedSearch && category === tab.id}
                onClick={() => {
                  setSubmittedSearch("");
                  setSearchInput("");
                  setCategory(tab.id);
                }}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  !submittedSearch && category === tab.id
                    ? "border-violet-300/50 bg-violet-300/15 text-violet-100"
                    : "border-white/10 text-slate-400 hover:border-white/25 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <form
            className="mt-4 flex gap-2"
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              setSubmittedSearch(searchInput.trim());
            }}
          >
            <label htmlFor="movie-search" className="sr-only">Search movies</label>
            <input
              id="movie-search"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search movies"
              maxLength={100}
              className="h-10 min-w-0 flex-1 rounded-lg border border-white/10 bg-black/25 px-3 text-sm text-white placeholder:text-slate-500 focus:border-violet-300/60 focus:outline-none focus:ring-2 focus:ring-violet-300/20"
            />
            <button
              type="submit"
              aria-label="Search"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-600 text-white transition hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-3 flex items-center gap-2">
            <label htmlFor="genre-filter" className="text-xs text-slate-400">Genre</label>
            <select
              id="genre-filter"
              value={genreFilter}
              onChange={(event) => setGenreFilter(event.target.value)}
              className="h-8 min-w-0 flex-1 rounded-md border border-white/10 bg-[#15141e] px-2 text-xs text-slate-200"
            >
              <option value="">All genres</option>
              {genres.map((genre) => <option key={genre.id} value={genre.id}>{genre.name}</option>)}
            </select>
          </div>
          {genreError && <p role="status" className="mt-2 text-xs text-amber-200">Genre filters unavailable: {genreError}</p>}

          <div className="mt-4 max-h-[440px] space-y-2 overflow-y-auto pr-1">
            {loadingMovies ? (
              <p role="status" className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm text-slate-400">
                Loading movies from TMDB…
              </p>
            ) : listError ? (
              <div role="alert" className="rounded-xl border border-amber-400/20 bg-amber-400/10 p-4 text-sm text-amber-100">
                <p className="flex items-start gap-2 font-medium">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  Movie catalogue is unavailable
                </p>
                <p className="mt-2 text-xs leading-relaxed text-amber-100/70">{listError}</p>
              </div>
            ) : filteredMovies.length ? (
              filteredMovies.map((movie) => {
                const isSelected = movie.id === selectedMovieId;
                return (
                  <button
                    key={movie.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => chooseMovie(movie)}
                    className={`flex w-full items-center gap-3 rounded-xl border p-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 ${
                      isSelected
                        ? "border-violet-300/60 bg-violet-300/[0.09]"
                        : "border-white/[0.06] bg-black/10 hover:border-white/20 hover:bg-white/[0.03]"
                    }`}
                  >
                    {movie.poster_path ? (
                      <img
                        src={`${tmdbImages}/w92${movie.poster_path}`}
                        alt=""
                        loading="lazy"
                        className="h-[76px] w-[52px] shrink-0 rounded-md bg-slate-800 object-cover"
                      />
                    ) : (
                      <span className="flex h-[76px] w-[52px] shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-violet-800 to-slate-900">
                        <Film aria-hidden="true" className="h-5 w-5 text-white/70" />
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block line-clamp-2 text-sm font-semibold text-white">{movie.title}</span>
                      <span className="mt-1 block text-xs text-slate-400">{formatReleaseDate(movie.release_date)}</span>
                      <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-amber-200">
                        <Star aria-hidden="true" className="h-3 w-3 fill-current" />
                        {movie.vote_average ? movie.vote_average.toFixed(1) : "Not rated"}
                      </span>
                    </span>
                    {isSelected && <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0 text-violet-200" />}
                  </button>
                );
              })
            ) : (
              <p className="rounded-xl border border-dashed border-white/15 p-4 text-sm text-slate-400">
                {genreFilter ? "No titles match this genre in the current results." : "No matching movies found."}
              </p>
            )}
          </div>
        </aside>

        <div className="min-w-0">
          {selectedMovie ? (
            <article aria-label={`Movie details: ${selectedMovie.title}`} className="overflow-hidden rounded-2xl border border-white/10 bg-black/20">
              <div className="relative min-h-[220px] overflow-hidden sm:min-h-[280px]">
                {selectedMovie.backdrop_path ? (
                  <img
                    src={`${tmdbImages}/w1280${selectedMovie.backdrop_path}`}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover opacity-35"
                  />
                ) : (
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_15%,rgba(139,92,246,0.55),transparent_42%),linear-gradient(135deg,#31204c,#0c1020)]" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a12] via-[#0a0a12]/65 to-black/5" />
                <div className="relative flex min-h-[220px] items-end gap-4 p-5 sm:min-h-[280px] sm:gap-6 sm:p-7">
                  {selectedMovie.poster_path ? (
                    <img
                      src={`${tmdbImages}/w342${selectedMovie.poster_path}`}
                      alt={`${selectedMovie.title} poster`}
                      className="hidden max-h-[210px] w-[140px] shrink-0 rounded-lg border border-white/15 object-cover shadow-2xl sm:block"
                    />
                  ) : null}
                  <div className="min-w-0 pb-1">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-200">Selected movie</p>
                    <h3 className="mt-2 text-2xl font-bold leading-tight text-white sm:text-4xl">{selectedMovie.title}</h3>
                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-slate-200">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/20 bg-amber-200/10 px-2.5 py-1 text-amber-100">
                        <Star aria-hidden="true" className="h-3.5 w-3.5 fill-current" />
                        {selectedMovie.vote_average ? selectedMovie.vote_average.toFixed(1) : "Not rated"} / 10
                      </span>
                      <span>{formatReleaseDate(selectedMovie.release_date)}</span>
                      <span>{formatRuntime(movieDetails?.runtime)}</span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {movieGenres.length
                        ? movieGenres.map((genre) => (
                            <span key={genre.id} className="rounded-full border border-white/15 bg-black/25 px-2.5 py-1 text-[11px] text-slate-200">{genre.name}</span>
                          ))
                        : <span className="text-xs text-slate-400">{detailsError ? "Genre details unavailable" : "Loading genres…"}</span>}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-5 p-5 sm:p-7">
                <div>
                  <h4 className="text-sm font-semibold text-white">About the movie</h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {movieDetails?.overview || selectedMovie.overview || "A description has not been provided by TMDB."}
                  </p>
                  {detailsError && <p role="status" className="mt-2 text-xs text-amber-200">{detailsError}</p>}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setTrailerOpen(true);
                      onTrailerStepComplete?.();
                    }}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
                  >
                    <Play aria-hidden="true" className="h-4 w-4 fill-current" />
                    {trailer ? trailer.official ? "Watch official trailer" : "Watch YouTube trailer" : "Check trailer"}
                  </button>
                  <span className="text-xs text-slate-400">
                    {trailer ? (trailer.official ? "Official YouTube trailer" : "YouTube trailer") : "Trailer availability depends on TMDB"}
                  </span>
                </div>

                <section aria-labelledby="showtimes-heading" className="border-t border-white/10 pt-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">03 · Cinema &amp; showtime</p>
                      <h4 id="showtimes-heading" className="mt-1 text-base font-semibold text-white">Choose a simulated screening</h4>
                    </div>
                    <span className="rounded-full border border-amber-300/20 bg-amber-300/[0.08] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-amber-100">
                      Fictional demo schedule
                    </span>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="demo-cinema" className="mb-1.5 block text-xs font-medium text-slate-300">Cinema</label>
                      <select
                        id="demo-cinema"
                        value={selectedCinema}
                        onChange={(event) => {
                          setSelectedCinema(event.target.value);
                          setSelectedShowtime("");
                          onShowtimeSelect?.(null);
                        }}
                        className="h-10 w-full rounded-lg border border-white/10 bg-[#15141e] px-3 text-sm text-white"
                      >
                        {cinemaOptions.map((cinema) => <option key={cinema}>{cinema}</option>)}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="demo-date" className="mb-1.5 block text-xs font-medium text-slate-300">Date</label>
                      <select
                        id="demo-date"
                        value={selectedDay}
                        onChange={(event) => {
                          const day = event.target.value === "tomorrow" ? "tomorrow" : "today";
                          setSelectedDay(day);
                          setSelectedShowtime("");
                          onShowtimeSelect?.(null);
                        }}
                        className="h-10 w-full rounded-lg border border-white/10 bg-[#15141e] px-3 text-sm text-white"
                      >
                        <option value="today">Today · {new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date())}</option>
                        <option value="tomorrow">Tomorrow · {new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date(Date.now() + 86400000))}</option>
                      </select>
                    </div>
                  </div>

                  <p className="mt-4 inline-flex items-center gap-2 text-xs text-slate-400">
                    <CalendarDays aria-hidden="true" className="h-3.5 w-3.5 text-violet-300" />
                    {selectedCinema} · {selectedDateLabel}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {showtimeOptions.map((time) => {
                      const selected = selectedShowtime === time;
                      return (
                        <button
                          key={time}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => chooseShowtime(time)}
                          className={`inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 ${
                            selected
                              ? "border-lime-300/70 bg-lime-300 text-slate-950"
                              : "border-white/15 bg-white/[0.03] text-slate-100 hover:border-violet-300/60 hover:bg-violet-300/10"
                          }`}
                        >
                          <Clock3 aria-hidden="true" className="h-3.5 w-3.5" />
                          {time}
                          {selected && <Check aria-hidden="true" className="h-3.5 w-3.5" />}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-4 grid gap-2 sm:grid-cols-3">
                    {[
                      ["Standard", "€11"],
                      ["Premium", "€15"],
                      ["VIP", "€21"],
                    ].map(([zone, price]) => (
                      <div key={zone} className="flex items-center justify-between rounded-lg border border-white/[0.08] bg-black/15 px-3 py-2">
                        <span className="text-xs text-slate-300">{zone}</span>
                        <span className="text-xs font-semibold text-white">Simulated {price}</span>
                      </div>
                    ))}
                  </div>
                </section>

                <div className="flex flex-col gap-2 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-[11px] leading-relaxed text-slate-500">
                    TMDB provides movie metadata only. Demo cinemas, showtimes, and prices are fictional; real seat availability is not connected.
                  </p>
                  <button
                    type="button"
                    disabled={!selectedShowtime || !onContinue}
                    onClick={onContinue}
                    className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-violet-300/30 px-4 py-2 text-sm font-semibold text-violet-100 transition hover:bg-violet-300/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Continue to seat preview
                    <ChevronRight aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          ) : (
            <div className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-black/10 p-6 text-center">
              <Film aria-hidden="true" className="h-8 w-8 text-slate-500" />
              <p className="mt-3 text-sm font-semibold text-white">
                {listError ? "Catalogue connection needed" : "Choose a movie to see details"}
              </p>
              <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-400">
                {listError
                  ? "Add a TMDB read access token to the web server environment. Your credential is never sent to the browser."
                  : "Search or select a category to browse current, popular, and upcoming films."}
              </p>
            </div>
          )}
        </div>
      </div>

      <p className="mt-6 border-t border-white/10 pt-4 text-[11px] leading-relaxed text-slate-500">
        This product uses the TMDB API but is not endorsed or certified by TMDB.
        {" "}
        <a className="text-slate-300 underline underline-offset-2" href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">
          The Movie Database (TMDB)
        </a>
        {" "}movie artwork and metadata are provided by TMDB.
      </p>

      {trailerOpen && selectedMovie && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setTrailerOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="trailer-dialog-title"
            className="w-full max-w-3xl rounded-2xl border border-white/10 bg-[#11111a] p-4 shadow-2xl sm:p-6"
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">
                  {trailer?.official ? "Official trailer preview" : "Trailer preview"}
                </p>
                <h2 id="trailer-dialog-title" className="mt-1 text-lg font-semibold text-white">{selectedMovie.title}</h2>
              </div>
              <button
                type="button"
                aria-label="Close trailer"
                onClick={() => setTrailerOpen(false)}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
            {trailer ? (
              <YoutubeTrailer key={trailer.key} videoId={trailer.key} movieTitle={selectedMovie.title} />
            ) : (
              <div className="rounded-xl border border-white/10 bg-black/20 p-8 text-center">
                <Film aria-hidden="true" className="mx-auto h-8 w-8 text-slate-500" />
                <p className="mt-3 font-semibold text-white">No trailer is listed for this movie</p>
                <p className="mt-2 text-sm text-slate-400">TMDB does not currently list a YouTube trailer. You can still choose a demo screening.</p>
                {videoError && <p role="alert" className="mt-2 text-xs text-amber-200">Trailer information is unavailable: {videoError}</p>}
                <a
                  href={`https://www.themoviedb.org/movie/${selectedMovie.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex text-sm font-medium text-violet-200 underline underline-offset-4"
                >
                  View movie information on TMDB
                </a>
              </div>
            )}
            <p className="mt-4 text-[11px] text-slate-500">
              Trailer playback is provided by YouTube. CineVision does not host or stream movie files.
            </p>
          </section>
        </div>
      )}
    </section>
  );
}
