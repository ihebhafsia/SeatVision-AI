import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("@/components/cinema-explorer-3d", () => ({
  CinemaExplorer3D: ({
    movieTitle,
    screenImageUrl,
  }: {
    movieTitle?: string;
    screenImageUrl?: string;
  }) => (
    <div data-testid="auditorium">
      <span>{movieTitle}</span>
      <span>{screenImageUrl}</span>
    </div>
  ),
}));

import { CinemaAuditoriumExperience } from "@/components/cinema-auditorium-experience";

describe("CinemaAuditoriumExperience", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  it("uses the selected movie's TMDB artwork for the auditorium screen", async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        title: "Updated Feature",
        poster_path: "/poster.jpg",
        backdrop_path: "/tmdb-backdrop.jpg",
      }),
    } as Response);

    render(
      <CinemaAuditoriumExperience
        movieId="101"
        title="Selected Feature"
        posterPath="/poster.jpg"
        backdropPath="/selected-backdrop.jpg"
        cinema="CineVision Downtown (demo)"
        showtime="18:45 · simulated"
      />,
    );

    expect(await screen.findByRole("heading", { name: "Updated Feature" })).toBeInTheDocument();
    expect(screen.getByText("https://image.tmdb.org/t/p/w780/tmdb-backdrop.jpg")).toBeInTheDocument();
  });

  it("keeps the selected movie artwork when the details request fails", async () => {
    vi.mocked(fetch).mockRejectedValue(new Error("network unavailable"));

    render(
      <CinemaAuditoriumExperience
        movieId="101"
        title="Selected Feature"
        posterPath="/poster.jpg"
        backdropPath="/selected-backdrop.jpg"
        cinema="CineVision Downtown (demo)"
        showtime="18:45 · simulated"
      />,
    );

    expect(await screen.findByRole("status")).toHaveTextContent("network unavailable");
    expect(screen.getByText("https://image.tmdb.org/t/p/w780/selected-backdrop.jpg")).toBeInTheDocument();
  });
});
