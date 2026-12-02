"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CalendarClock, Clapperboard, Film } from "lucide-react";

interface Movie {
  id: string;
  title: string;
  runtimeMinutes: number;
  rating: string;
  confidence: string;
  screeningCount: number;
}

interface ScreeningPriceOffer {
  seatingZone: string;
  currency: string;
  minimumPrice: number | null;
  maximumPrice: number | null;
  isSimulated: boolean;
  isStale: boolean;
  sourceId: string;
  confidence: string;
  latestObservedAtUtc: string;
  availableCount: number;
  unavailableCount: number;
}

interface Screening {
  id: string;
  movieId: string;
  movieTitle: string;
  auditoriumName: string;
  startsAtUtc: string;
  format: string;
  isSimulated: boolean;
  confidence: string;
  priceOffers: ScreeningPriceOffer[];
}

interface PagedResponse<T> {
  items: T[];
  totalCount: number;
}

interface Catalog {
  movies: Movie[];
  screenings: Screening[];
}

function getPriceText(offer: ScreeningPriceOffer): string {
  if (offer.minimumPrice === null || offer.maximumPrice === null) {
    return "No current price reported";
  }

  const minimum = `${offer.currency} ${offer.minimumPrice.toFixed(2)}`;
  if (offer.minimumPrice === offer.maximumPrice) return minimum;
  return `${minimum}–${offer.currency} ${offer.maximumPrice.toFixed(2)}`;
}

function getOfferStatus(offer: ScreeningPriceOffer, screeningIsSimulated: boolean): string {
  if (screeningIsSimulated || offer.isSimulated) return "Simulated · not live inventory";
  if (offer.isStale) return "Stale price · re-check before use";
  if (offer.availableCount > 0) return `${offer.availableCount} reported available`;
  if (offer.unavailableCount > 0) return "Unavailable";
  return "Availability not reported";
}

function getSourceLabel(sourceId: string): string {
  return sourceId === "cinevision-procedural-demo" ? "CineVision demo" : sourceId;
}

export function MovieScreeningBrowser() {
  const [catalog, setCatalog] = useState<Catalog>();
  const [selectedMovieId, setSelectedMovieId] = useState("");
  const [selectedScreeningId, setSelectedScreeningId] = useState("");
  const [error, setError] = useState<string>();

  useEffect(() => {
    const controller = new AbortController();

    async function loadCatalog() {
      try {
        const [movieResponse, screeningResponse] = await Promise.all([
          fetch("/api/v1/cinema/movies", { signal: controller.signal, cache: "no-store" }),
          fetch("/api/v1/cinema/screenings?page=1&pageSize=100", {
            signal: controller.signal,
            cache: "no-store",
          }),
        ]);
        if (!movieResponse.ok) throw new Error(`Movie catalog request failed (${movieResponse.status}).`);
        if (!screeningResponse.ok) throw new Error(`Screening request failed (${screeningResponse.status}).`);

        const [movies, screeningPage] = await Promise.all([
          movieResponse.json() as Promise<Movie[]>,
          screeningResponse.json() as Promise<PagedResponse<Screening>>,
        ]);
        setCatalog({ movies, screenings: screeningPage.items });
        setSelectedMovieId(movies[0]?.id ?? "");
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name === "AbortError") return;
        setError(loadError instanceof Error ? loadError.message : "The movie catalog could not be loaded.");
      }
    }

    void loadCatalog();
    return () => controller.abort();
  }, []);

  const selectedMovie = catalog?.movies.find((movie) => movie.id === selectedMovieId);
  const movieScreenings =
    catalog?.screenings.filter((screening) => screening.movieId === selectedMovieId) ?? [];
  const selectedScreening =
    movieScreenings.find((screening) => screening.id === selectedScreeningId) ?? movieScreenings[0];

  return (
    <section aria-labelledby="movie-screening-heading" className="mb-8 rounded-xl border border-border bg-card p-5 sm:p-6">
      <div className="mb-5 flex items-start gap-3">
        <div className="rounded-lg bg-primary/10 p-2 text-primary">
          <Clapperboard className="h-5 w-5" />
        </div>
        <div>
          <h2 id="movie-screening-heading" className="text-xl font-semibold">Movies &amp; screenings</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Browse the catalog and compare zone offers for a screening.
          </p>
        </div>
      </div>

      {error ? (
        <div role="alert" className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <div>
            <p className="font-medium">Movie and screening data is unavailable.</p>
            <p className="mt-1 text-xs text-muted-foreground">{error} Check that the API and database are running.</p>
          </div>
        </div>
      ) : !catalog ? (
        <p role="status" className="text-sm text-muted-foreground">Loading movie and screening data…</p>
      ) : catalog.movies.length === 0 ? (
        <p className="text-sm text-muted-foreground">No movie listings are available.</p>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="movie-selection" className="block text-sm font-medium">Movie</label>
              <select
                id="movie-selection"
                value={selectedMovieId}
                onChange={(event) => {
                  setSelectedMovieId(event.target.value);
                  setSelectedScreeningId("");
                }}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {catalog.movies.map((movie) => (
                  <option key={movie.id} value={movie.id}>{movie.title}</option>
                ))}
              </select>
            </div>
            {selectedMovie && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1"><Film className="h-3.5 w-3.5" />{selectedMovie.runtimeMinutes} min</span>
                <span>Rating: {selectedMovie.rating}</span>
                <span>{selectedMovie.confidence} catalog data</span>
              </div>
            )}
            <div className="space-y-2">
              <label htmlFor="screening-selection" className="block text-sm font-medium">Screening</label>
              <select
                id="screening-selection"
                value={selectedScreening?.id ?? ""}
                onChange={(event) => setSelectedScreeningId(event.target.value)}
                disabled={movieScreenings.length === 0}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm disabled:opacity-60"
              >
                {movieScreenings.length === 0 ? (
                  <option value="">No screenings listed</option>
                ) : movieScreenings.map((screening) => (
                  <option key={screening.id} value={screening.id}>
                    {new Date(screening.startsAtUtc).toLocaleString()} · {screening.format}
                  </option>
                ))}
              </select>
            </div>
            {selectedScreening && (
              <p className="flex items-start gap-2 text-xs text-muted-foreground">
                <CalendarClock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {selectedScreening.auditoriumName} · {selectedScreening.confidence} screening data
              </p>
            )}
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold">Zone price comparison</h3>
            {!selectedScreening || selectedScreening.priceOffers.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border p-3 text-sm text-muted-foreground">
                No price offers are listed for this screening.
              </p>
            ) : (
              <ul className="space-y-2">
                {selectedScreening.priceOffers.map((offer, index) => {
                  const simulated = selectedScreening.isSimulated || offer.isSimulated;
                  return (
                    <li key={`${offer.seatingZone}-${offer.currency}-${offer.sourceId}-${index}`} className="rounded-lg border border-border p-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-medium">{offer.seatingZone}</p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {getOfferStatus(offer, selectedScreening.isSimulated)}
                          </p>
                        </div>
                        <p className="text-sm font-semibold">{getPriceText(offer)}</p>
                      </div>
                      <p className="mt-2 text-[11px] text-muted-foreground">
                        {simulated ? "Simulated price" : `Source: ${getSourceLabel(offer.sourceId)}`}
                        {" · "}{offer.confidence} confidence
                        {" · "}Observed {new Date(offer.latestObservedAtUtc).toLocaleString()}
                        {!simulated && offer.isStale ? " · stale after 6 hours" : ""}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
            <p className="rounded-lg bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-200">
              Demo listings and prices are simulated; availability is not real. No authorized live pricing
              provider is connected.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
