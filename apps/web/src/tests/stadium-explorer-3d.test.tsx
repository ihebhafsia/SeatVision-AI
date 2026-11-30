import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

vi.mock("@react-three/fiber", () => ({
  Canvas: () => null,
}));

vi.mock("@react-three/drei", () => ({
  OrbitControls: () => null,
  useGLTF: () => ({ scene: null }),
}));

import { StadiumExplorer3D } from "@/components/stadium-explorer-3d";

const section = {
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
};

describe("StadiumExplorer3D", () => {
  beforeEach(() => {
    vi.stubGlobal("WebGLRenderingContext", class {});
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() => ({} as RenderingContext));
    vi.stubGlobal(
      "fetch",
      vi.fn()
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ id: "11111111-1111-1111-1111-111111111111" }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ items: [section], totalCount: 1 }),
        }),
    );
  });

  it("uses database section IDs when a section is chosen in the explorer", async () => {
    const onSelectedIdChange = vi.fn();
    render(<StadiumExplorer3D onSelectedIdChange={onSelectedIdChange} />);

    const sectionButton = await screen.findByRole("button", { name: /SEC-101/i });
    fireEvent.click(sectionButton);

    expect(onSelectedIdChange).toHaveBeenCalledWith(section.id);
  });

  it("keeps the mesh usable but marks missing section overlays as unavailable", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({}),
      }),
    );

    render(<StadiumExplorer3D />);

    await waitFor(() => {
      expect(screen.getByText("Section overlays unavailable")).toBeInTheDocument();
    });
    expect(screen.queryByRole("button", { name: /SEC-101/i })).not.toBeInTheDocument();
  });
});
