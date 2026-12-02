import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MovieScreeningBrowser } from "@/components/movie-screening-browser";

describe("MovieScreeningBrowser", () => {
  beforeEach(() => {
    const movies = [{
      id: "movie-1",
      title: "Demo Feature",
      runtimeMinutes: 104,
      rating: "Demo",
      confidence: "Demo",
      screeningCount: 1,
    }];
    const screenings = {
      items: [{
        id: "screening-1",
        movieId: "movie-1",
        movieTitle: "Demo Feature",
        auditoriumName: "Demo Auditorium",
        startsAtUtc: "2030-01-02T18:00:00Z",
        format: "Standard",
        isSimulated: false,
        confidence: "Estimated",
        priceOffers: [
          {
            seatingZone: "VIP",
            currency: "EUR",
            minimumPrice: 21,
            maximumPrice: 21,
            isSimulated: true,
            isStale: false,
            sourceId: "demo-source",
            confidence: "Demo",
            latestObservedAtUtc: "2030-01-01T10:00:00Z",
            availableCount: 0,
            unavailableCount: 0,
          },
          {
            seatingZone: "Premium",
            currency: "EUR",
            minimumPrice: 15,
            maximumPrice: 18,
            isSimulated: false,
            isStale: true,
            sourceId: "sample-provider",
            confidence: "Estimated",
            latestObservedAtUtc: "2020-01-01T10:00:00Z",
            availableCount: 4,
            unavailableCount: 0,
          },
          {
            seatingZone: "Standard",
            currency: "EUR",
            minimumPrice: null,
            maximumPrice: null,
            isSimulated: false,
            isStale: false,
            sourceId: "sample-provider",
            confidence: "Estimated",
            latestObservedAtUtc: "2030-01-01T10:00:00Z",
            availableCount: 0,
            unavailableCount: 12,
          },
        ],
      }],
      totalCount: 1,
      page: 1,
      pageSize: 100,
    };

    vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => {
      const body = String(input).includes("/movies") ? movies : screenings;
      return {
        ok: true,
        status: 200,
        json: async () => body,
      } as Response;
    }));
  });

  it("shows movie screenings and clearly distinguishes simulated, stale, and unavailable offers", async () => {
    render(<MovieScreeningBrowser />);

    expect(await screen.findByRole("option", { name: "Demo Feature" })).toBeInTheDocument();
    expect(screen.getByText("104 min")).toBeInTheDocument();
    expect(screen.getByText("Simulated · not live inventory")).toBeInTheDocument();
    expect(screen.getByText("Stale price · re-check before use")).toBeInTheDocument();
    expect(screen.getByText("Unavailable")).toBeInTheDocument();
    expect(screen.getByText("EUR 15.00–EUR 18.00")).toBeInTheDocument();
  });

  it("surfaces API failures instead of showing invented catalog data", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network unavailable")));
    render(<MovieScreeningBrowser />);

    expect(await screen.findByRole("alert")).toHaveTextContent("network unavailable");
  });
});
