import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MovieScreeningBrowser } from "@/components/movie-screening-browser";

const nowPlaying = [{
  id: 101,
  title: "Demo Feature",
  overview: "A test movie overview.",
  poster_path: null,
  backdrop_path: null,
  release_date: "2025-01-02",
  vote_average: 7.8,
  genre_ids: [18],
}];

const popular = [{
  ...nowPlaying[0],
  id: 202,
  title: "Popular Feature",
}];

function response(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

function mockTmdb(options: { videos?: unknown; videoFailure?: boolean } = {}) {
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const url = new URL(String(input), "http://localhost");
    if (url.pathname === "/api/tmdb/genre/movie/list") {
      return response({ genres: [{ id: 18, name: "Drama" }] });
    }
    if (url.pathname === "/api/tmdb/movie/now_playing") {
      return response({ results: nowPlaying });
    }
    if (url.pathname === "/api/tmdb/movie/popular") {
      return response({ results: popular });
    }
    if (url.pathname === "/api/tmdb/search/movie") {
      return response({ results: url.searchParams.get("query") === "popular" ? popular : nowPlaying });
    }
    if (url.pathname.endsWith("/videos")) {
      if (options.videoFailure) {
        return response({ error: "Trailer service unavailable" }, 502);
      }
      return response({ results: options.videos ?? [] });
    }
    if (/\/api\/tmdb\/movie\/\d+$/.test(url.pathname)) {
      return response({ ...nowPlaying[0], runtime: 126, genres: [{ id: 18, name: "Drama" }] });
    }
    throw new Error(`Unexpected TMDB request: ${url.pathname}`);
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("MovieScreeningBrowser", () => {
  beforeEach(() => {
    mockTmdb();
  });

  it("shows TMDB movie details, trailer fallback, and a clearly simulated showtime", async () => {
    const onMovieSelect = vi.fn();
    const onShowtimeSelect = vi.fn();
    const onTrailerStepComplete = vi.fn();
    render(
      <MovieScreeningBrowser
        onMovieSelect={onMovieSelect}
        onShowtimeSelect={onShowtimeSelect}
        onTrailerStepComplete={onTrailerStepComplete}
      />,
    );

    expect(await screen.findByRole("article", { name: "Movie details: Demo Feature" })).toBeInTheDocument();
    expect(await screen.findByText("2h 6m")).toBeInTheDocument();
    expect(screen.getAllByText("Drama")).toHaveLength(2);
    expect(onMovieSelect).toHaveBeenCalledWith({
      id: 101,
      title: "Demo Feature",
      posterPath: null,
      backdropPath: null,
    });

    fireEvent.click(screen.getByRole("button", { name: /check trailer/i }));
    expect(screen.getByRole("dialog", { name: /Demo Feature/i })).toHaveTextContent("No trailer is listed");
    expect(onTrailerStepComplete).toHaveBeenCalledOnce();

    fireEvent.click(screen.getByRole("button", { name: "18:45" }));
    expect(onShowtimeSelect).toHaveBeenLastCalledWith({
      cinema: "CineVision Downtown (demo)",
      label: expect.stringMatching(/18:45 · simulated/),
    });
    expect(screen.getByText("Fictional demo schedule")).toBeInTheDocument();
  });

  it("supports popular listings, search, and genre filtering", async () => {
    const fetchMock = mockTmdb();
    render(<MovieScreeningBrowser />);

    fireEvent.click(screen.getByRole("tab", { name: "Popular" }));
    expect(await screen.findByRole("button", { name: /Popular Feature/ })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith("/api/tmdb/movie/popular", expect.any(Object));

    fireEvent.change(screen.getByRole("searchbox", { name: "Search movies" }), { target: { value: "popular" } });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(await screen.findByRole("button", { name: /Popular Feature/ })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith("/api/tmdb/search/movie?query=popular", expect.any(Object));

    fireEvent.change(screen.getByLabelText("Genre"), { target: { value: "18" } });
    await waitFor(() => expect(screen.queryByText("No titles match this genre in the current results.")).not.toBeInTheDocument());
  });

  it("plays a TMDB-listed official trailer in the modal without requiring a YouTube link", async () => {
    mockTmdb({
      videos: [{
        id: "trailer-1",
        key: "abc123XYZ",
        name: "Official trailer",
        site: "YouTube",
        type: "Trailer",
        official: true,
      }],
    });
    render(<MovieScreeningBrowser />);

    await screen.findByRole("article", { name: "Movie details: Demo Feature" });
    fireEvent.click(await screen.findByRole("button", { name: /watch official trailer/i }));

    const player = await screen.findByTitle("Demo Feature trailer");
    const playerUrl = new URL(player.getAttribute("src") ?? "");
    expect(playerUrl.pathname).toBe("/embed/abc123XYZ");
    expect(playerUrl.searchParams.get("enablejsapi")).toBe("1");
    expect(playerUrl.searchParams.get("controls")).toBe("1");
    expect(screen.queryByRole("link", { name: /youtube/i })).not.toBeInTheDocument();
  });

  it("distinguishes a trailer lookup failure from a movie with no listed trailer", async () => {
    mockTmdb({ videoFailure: true });
    render(<MovieScreeningBrowser />);

    await screen.findByRole("article", { name: "Movie details: Demo Feature" });
    fireEvent.click(screen.getByRole("button", { name: /check trailer/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Trailer information is unavailable: Trailer service unavailable");
  });

  it("surfaces catalogue failures instead of inventing movies", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network unavailable")));
    render(<MovieScreeningBrowser />);

    expect(await screen.findByRole("alert")).toHaveTextContent("network unavailable");
  });
});
