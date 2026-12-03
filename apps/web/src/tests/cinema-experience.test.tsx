import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

import { CinemaExperience } from "@/components/cinema-experience";

function response(body: unknown): Response {
  return { ok: true, status: 200, json: async () => body } as Response;
}

describe("CinemaExperience", () => {
  beforeEach(() => {
    push.mockReset();
    vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => {
      const url = new URL(String(input), "http://localhost");
      if (url.pathname === "/api/tmdb/genre/movie/list") {
        return response({ genres: [{ id: 18, name: "Drama" }] });
      }
      if (url.pathname === "/api/tmdb/movie/now_playing") {
        return response({
          results: [{
            id: 101,
            title: "Demo Feature",
            overview: "A test movie overview.",
            poster_path: "/demo-poster.jpg",
            backdrop_path: "/demo-backdrop.jpg",
            release_date: "2025-01-02",
            vote_average: 7.8,
            genre_ids: [18],
          }],
        });
      }
      if (url.pathname.endsWith("/videos")) return response({ results: [] });
      if (/\/api\/tmdb\/movie\/\d+$/.test(url.pathname)) {
        return response({
          id: 101,
          title: "Demo Feature",
          overview: "A test movie overview.",
          runtime: 126,
          genres: [{ id: 18, name: "Drama" }],
          poster_path: "/demo-poster.jpg",
          backdrop_path: "/demo-backdrop.jpg",
        });
      }
      throw new Error(`Unexpected TMDB request: ${url.pathname}`);
    }));
  });

  it("navigates from movie and simulated showtime selection to the separate auditorium page", async () => {
    render(<CinemaExperience />);
    const progress = screen.getByRole("navigation", { name: "Booking progress" });

    await screen.findByRole("article", { name: "Movie details: Demo Feature" });
    expect(within(progress).getByText("Trailer · optional").closest("li")?.querySelector('[aria-current="step"]')).toBeInTheDocument();

    const continueButton = screen.getByRole("button", { name: /continue to seat preview/i });
    expect(continueButton).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "18:45" }));
    expect(continueButton).toBeEnabled();
    expect(within(progress).getByText("Seat preview").closest("li")?.querySelector('[aria-current="step"]')).toBeInTheDocument();

    fireEvent.click(continueButton);

    expect(push).toHaveBeenCalledOnce();
    const destination = new URL(push.mock.calls[0][0], "http://localhost");
    expect(destination.pathname).toBe("/cinema/auditorium");
    expect(destination.searchParams.get("movieId")).toBe("101");
    expect(destination.searchParams.get("title")).toBe("Demo Feature");
    expect(destination.searchParams.get("posterPath")).toBe("/demo-poster.jpg");
    expect(destination.searchParams.get("backdropPath")).toBe("/demo-backdrop.jpg");
    expect(destination.searchParams.get("cinema")).toBe("CineVision Downtown (demo)");
    expect(destination.searchParams.get("showtime")).toMatch(/18:45 · simulated/);
  });
});
