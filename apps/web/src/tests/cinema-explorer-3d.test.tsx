import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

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
});
