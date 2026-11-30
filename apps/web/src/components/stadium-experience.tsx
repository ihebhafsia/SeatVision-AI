"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { StadiumMap } from "@/components/stadium-map";

const StadiumExplorer3D = dynamic(
  () => import("@/components/stadium-explorer-3d").then((module) => module.StadiumExplorer3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[520px] items-center justify-center rounded-lg border border-border text-sm text-muted-foreground">
        Loading 3D explorer...
      </div>
    ),
  },
);

export function StadiumExperience() {
  const [selectedId, setSelectedId] = useState<string>();
  const [mode, setMode] = useState<"2d" | "3d">("2d");

  return (
    <div>
      <div className="mb-5 inline-flex rounded-lg border border-border bg-card p-1" role="tablist" aria-label="Stadium view mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "2d"}
          onClick={() => setMode("2d")}
          className={`rounded-md px-4 py-2 text-sm font-medium ${
            mode === "2d" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
          }`}
        >
          2D Map
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "3d"}
          onClick={() => setMode("3d")}
          className={`rounded-md px-4 py-2 text-sm font-medium ${
            mode === "3d" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
          }`}
        >
          3D Explorer
        </button>
      </div>

      {mode === "2d" ? (
        <StadiumMap selectedId={selectedId} onSelectedIdChange={setSelectedId} />
      ) : (
        <StadiumExplorer3D selectedId={selectedId} onSelectedIdChange={setSelectedId} />
      )}
    </div>
  );
}
