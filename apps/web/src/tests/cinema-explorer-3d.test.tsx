import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";

vi.mock("@react-three/fiber", () => ({ Canvas: () => <div data-testid="cinema-canvas" /> }));

import { CinemaExplorer3D } from "@/components/cinema-explorer-3d";

describe("CinemaExplorer3D", () => {
  beforeEach(() => {
    vi.stubGlobal("WebGLRenderingContext", class {});
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() => ({} as RenderingContext));
  });

  it("shows the simulated auditorium without the removed zone summary cards", () => {
    render(<CinemaExplorer3D />);
    expect(screen.queryByTestId("cinema-canvas")).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /^Select seat /i })).toHaveLength(150);
    expect(screen.queryByText(/30 seats · from €21/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/45 seats · from €15/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/75 seats · from €11/i)).not.toBeInTheDocument();
  });

  it("immediately opens a fixed seat view after a seat is chosen", () => {
    render(<CinemaExplorer3D />);

    fireEvent.change(screen.getByRole("combobox", { name: /choose a seat/i }), {
      target: { value: "F-08" },
    });
    expect(screen.getByRole("combobox", { name: /choose a seat/i })).toHaveValue("F-08");
    const canvas = screen.getByTestId("cinema-canvas");
    expect(canvas).toBeInTheDocument();
    expect(canvas.parentElement).toHaveClass("h-[300px]", "sm:h-[420px]");
    expect(screen.getByText(/simulated seated view · F-08/i)).toBeInTheDocument();
    expect(screen.getByText(/camera is fixed and cannot be moved/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /3d auditorium/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /look right/i })).not.toBeInTheDocument();

    const assessment = screen.getByRole("region", { name: /estimated seat experience/i });
    expect(assessment).toBeInTheDocument();
    expect(within(assessment).getByText("Clear screen sample")).toBeInTheDocument();
    expect(within(assessment).getByText(/demo heuristic/i)).toBeInTheDocument();
    expect(within(assessment).getAllByText(/^\d+\/100$/)).toHaveLength(3);

    fireEvent.click(screen.getByRole("button", { name: /choose another seat/i }));
    expect(screen.queryByTestId("cinema-canvas")).not.toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: /choose a seat/i })).toHaveValue("F-08");
  });

  it("filters recommendations by demo price and selects the recommended seat", () => {
    render(<CinemaExplorer3D />);

    fireEvent.change(screen.getByLabelText(/max demo price/i), { target: { value: "11" } });
    const recommendations = screen.getByRole("region", { name: /seat recommendations/i });
    expect(within(recommendations).getAllByText(/simulated €11/i)).toHaveLength(3);

    const firstRecommendation = within(recommendations).getAllByRole("button", { name: /choose recommended seat/i })[0];
    fireEvent.click(firstRecommendation);
    const selectedSeatId = firstRecommendation.getAttribute("aria-label")?.replace("Choose recommended seat ", "") ?? "";
    expect(screen.getByRole("combobox", { name: /choose a seat/i })).toHaveValue(selectedSeatId);
    expect(screen.getByText(new RegExp(`Simulated seated view · ${selectedSeatId}`))).toBeInTheDocument();
  });

  it("switches directly to the selected seat view from the map", () => {
    render(<CinemaExplorer3D />);

    const mapSeat = screen.getByRole("button", { name: /select seat A-01 \(VIP/i });
    expect(mapSeat).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(mapSeat);

    expect(screen.getByRole("combobox", { name: /choose a seat/i })).toHaveValue("A-01");
    expect(screen.getByText(/simulated seated view · A-01/i)).toBeInTheDocument();
  });

  it("locks seat selection until a screening is chosen and reports the simulated price", () => {
    const onSeatSelect = vi.fn();
    const onPreviewStateChange = vi.fn();
    const { rerender } = render(
      <CinemaExplorer3D
        selectedSeatId=""
        bookingEnabled={false}
        onSeatSelect={onSeatSelect}
        onPreviewStateChange={onPreviewStateChange}
      />,
    );

    const seat = screen.getByRole("button", { name: /select seat A-01/i });
    expect(seat).toBeDisabled();
    expect(screen.getByRole("combobox", { name: /choose a seat/i })).toBeDisabled();
    expect(screen.queryByRole("button", { name: /preview from this seat/i })).not.toBeInTheDocument();

    rerender(
      <CinemaExplorer3D
        selectedSeatId=""
        bookingEnabled
        movieTitle="Demo Feature"
        screeningLabel="CineVision demo · 18:45 · simulated"
        onSeatSelect={onSeatSelect}
        onPreviewStateChange={onPreviewStateChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /select seat A-01/i }));
    expect(onSeatSelect).toHaveBeenCalledWith("A-01");

    rerender(
      <CinemaExplorer3D
        selectedSeatId="A-01"
        bookingEnabled
        movieTitle="Demo Feature"
        screeningLabel="CineVision demo · 18:45 · simulated"
        onSeatSelect={onSeatSelect}
        onPreviewStateChange={onPreviewStateChange}
      />,
    );
    expect(screen.getByText("Demo Feature")).toBeInTheDocument();
    expect(screen.getByText(/18:45 · simulated/)).toBeInTheDocument();
    expect(screen.getByText("€21.00")).toBeInTheDocument();
    expect(onPreviewStateChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByText(/simulated seated view · A-01/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /booking is coming soon/i })).toBeDisabled();
  });
});
