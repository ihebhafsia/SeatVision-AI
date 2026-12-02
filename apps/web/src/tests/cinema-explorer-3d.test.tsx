import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

vi.mock("@react-three/fiber", () => ({ Canvas: () => <div data-testid="cinema-canvas" /> }));
vi.mock("@react-three/drei", () => ({ OrbitControls: () => null }));

import { CinemaExplorer3D } from "@/components/cinema-explorer-3d";

describe("CinemaExplorer3D", () => {
  beforeEach(() => {
    vi.stubGlobal("WebGLRenderingContext", class {});
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() => ({} as RenderingContext));
  });

  it("shows the simulated auditorium and all zone summaries", () => {
    render(<CinemaExplorer3D />);
    expect(screen.getByTestId("cinema-canvas")).toBeInTheDocument();
    expect(screen.getByText(/150 seats/i)).toBeInTheDocument();
    expect(screen.getByText(/30 seats · from €21/i)).toBeInTheDocument();
    expect(screen.getByText(/45 seats · from €15/i)).toBeInTheDocument();
    expect(screen.getByText(/75 seats · from €11/i)).toBeInTheDocument();
  });

  it("lets a user choose a seat, enter its simulated view, and return", () => {
    render(<CinemaExplorer3D />);

    fireEvent.change(screen.getByRole("combobox", { name: /choose a seat/i }), {
      target: { value: "F-08" },
    });
    expect(screen.getByText(/F-08 · Standard/i, { selector: "p" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /estimated seat experience/i })).toBeInTheDocument();
    expect(screen.getByText(/clear screen sample/i)).toBeInTheDocument();
    expect(screen.getByText(/demo heuristic/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /preview from this seat/i }));
    expect(screen.getByText(/simulated seated view · F-08/i)).toBeInTheDocument();
    expect(screen.getByText(/75° horizontal field of view/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /look right/i }));
    fireEvent.click(screen.getByRole("button", { name: /return to auditorium/i }));
    expect(screen.getByRole("button", { name: /preview from this seat/i })).toBeInTheDocument();
  });
});
