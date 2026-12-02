"use client";

import { useState } from "react";
import { CinemaExplorer3D } from "@/components/cinema-explorer-3d";
import { MovieScreeningBrowser } from "@/components/movie-screening-browser";

export function CinemaExperience() {
  const [selectedSeatId, setSelectedSeatId] = useState("");

  return (
    <>
      <MovieScreeningBrowser />
      <CinemaExplorer3D selectedSeatId={selectedSeatId} onSeatSelect={setSelectedSeatId} />
    </>
  );
}
