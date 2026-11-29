import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { StadiumMap } from "@/components/stadium-map";

describe("StadiumMap", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn()
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ id: "11111111-1111-1111-1111-111111111111" }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            items: [
              {
                id: "22222222-2222-2222-2222-222222222222",
                code: "SEC-101",
                name: "Grada Baja Lateral Oeste",
                stand: "Lateral Oeste",
                tierLevel: "Grada Baja",
                capacity: 1450,
                categoryCode: "CAT-1",
                baseRakeDegrees: 22,
                centroidX: 0,
                centroidY: 2.5,
                centroidZ: -42,
                sourceId: "illustrative-seed",
                confidence: "Demo",
              },
            ],
            totalCount: 1,
          }),
        }),
    );
  });

  it("loads database-backed sections and renders selection details", async () => {
    render(<StadiumMap />);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Grada Baja Lateral Oeste/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Grada Baja Lateral Oeste/i }));
    expect(screen.getByText("SEC-101")).toBeInTheDocument();
    expect(screen.getByText(/1.?450/)).toBeInTheDocument();
  });

  it("shows an unavailable state without fabricated section data", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({}),
      }),
    );

    render(<StadiumMap />);

    await waitFor(() => {
      expect(screen.getByText("Section data unavailable")).toBeInTheDocument();
    });
    expect(screen.queryByText("SEC-101")).not.toBeInTheDocument();
  });
});
