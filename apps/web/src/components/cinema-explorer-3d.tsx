"use client";

import { Component, Fragment, type ErrorInfo, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { PerspectiveCamera, SRGBColorSpace, TextureLoader, type Texture } from "three";
import { AlertCircle, Armchair } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  assessSeatView,
  createCinemaSeats,
  getSeatViewCamera,
  rankSeatRecommendations,
  type RecommendationGoal,
  type CinemaSeat,
  type SeatingZone,
} from "@/lib/cinema-layout";

const zoneColors: Record<SeatingZone, string> = {
  VIP: "#fbbf24",
  Premium: "#a78bfa",
  Standard: "#38bdf8",
};

class SceneErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Cinema auditorium failed", error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[480px] flex-col items-center justify-center gap-2 p-6 text-center">
          <AlertCircle className="h-8 w-8 text-amber-400" />
          <p className="font-semibold">3D preview unavailable</p>
        </div>
      );
    }
    return this.props.children;
  }
}

interface AuditoriumProps {
  seats: CinemaSeat[];
  selectedSeatId?: string;
  onSeatSelect: (seatId: string) => void;
  screenImageUrl?: string;
}

function CinemaScreenArtwork({ imageUrl }: { imageUrl?: string }) {
  const [texture, setTexture] = useState<Texture>();
  const textureRef = useRef<Texture>();

  useEffect(() => {
    if (!imageUrl) {
      setTexture(undefined);
      return;
    }

    let active = true;
    new TextureLoader().load(
      imageUrl,
      (loadedTexture) => {
        loadedTexture.colorSpace = SRGBColorSpace;
        if (!active) {
          loadedTexture.dispose();
          return;
        }
        textureRef.current?.dispose();
        textureRef.current = loadedTexture;
        setTexture(loadedTexture);
      },
      undefined,
      () => {
        if (!active) return;
        textureRef.current?.dispose();
        textureRef.current = undefined;
        setTexture(undefined);
      },
    );

    return () => {
      active = false;
      textureRef.current?.dispose();
      textureRef.current = undefined;
    };
  }, [imageUrl]);

  return (
    <mesh position={[0, 4.35, -7.08]}>
      <planeGeometry args={[11.8, 6.65]} />
      <meshBasicMaterial map={texture} color={texture ? "#ffffff" : "#e0e7ff"} />
    </mesh>
  );
}

function Auditorium({ seats, selectedSeatId, onSeatSelect, screenImageUrl }: AuditoriumProps) {
  return (
    <>
      <color attach="background" args={["#090b18"]} />
      <ambientLight intensity={0.75} />
      <directionalLight position={[0, 7, -4]} intensity={1.7} />
      <spotLight position={[0, 7, -6]} angle={0.8} penumbra={0.8} intensity={45} />
      <mesh position={[0, -0.18, 3]} receiveShadow>
        <boxGeometry args={[23, 0.35, 25]} />
        <meshStandardMaterial color="#252839" roughness={0.88} />
      </mesh>
      <mesh position={[0, 4.2, 15.2]}>
        <boxGeometry args={[23, 8.6, 0.35]} />
        <meshStandardMaterial color="#171a27" />
      </mesh>
      <mesh position={[-11.3, 4.1, 3]}>
        <boxGeometry args={[0.35, 8.2, 24]} />
        <meshStandardMaterial color="#202332" />
      </mesh>
      <mesh position={[11.3, 4.1, 3]}>
        <boxGeometry args={[0.35, 8.2, 24]} />
        <meshStandardMaterial color="#202332" />
      </mesh>
      <mesh position={[0, 8.4, 3]}>
        <boxGeometry args={[23, 0.25, 25]} />
        <meshStandardMaterial color="#1b1e2c" />
      </mesh>
      <mesh position={[0, 4.35, -7.3]}>
        <boxGeometry args={[13, 7.3, 0.3]} />
        <meshStandardMaterial color="#05060c" />
      </mesh>
      <CinemaScreenArtwork imageUrl={screenImageUrl} />
      {seats.map((seat) => (
        <group
          key={seat.id}
          name={seat.id}
          position={[seat.x, seat.y, seat.z]}
          onClick={(event) => {
            event.stopPropagation();
            onSeatSelect(seat.id);
          }}
          onPointerOver={() => {
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            document.body.style.cursor = "";
          }}
        >
          <mesh castShadow>
            <boxGeometry args={[0.58, 0.14, 0.58]} />
            <meshStandardMaterial
              color={zoneColors[seat.zone]}
              roughness={0.52}
              emissive={selectedSeatId === seat.id ? "#ffffff" : "#000000"}
              emissiveIntensity={selectedSeatId === seat.id ? 0.65 : 0}
            />
          </mesh>
          <mesh position={[0, 0.43, 0.22]} castShadow>
            <boxGeometry args={[0.58, 0.78, 0.13]} />
            <meshStandardMaterial color={zoneColors[seat.zone]} roughness={0.5} />
          </mesh>
        </group>
      ))}
    </>
  );
}

function SeatMap({
  seats,
  selectedSeatId,
  onSeatSelect,
  bookingEnabled,
}: AuditoriumProps & { bookingEnabled: boolean }) {
  const rows = Array.from({ length: 10 }, (_, index) => String.fromCharCode(65 + index));

  return (
    <div className="flex min-h-[480px] flex-col items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[radial-gradient(ellipse_at_50%_0%,rgba(124,58,237,0.2),transparent_48%),#0b0c16] p-4 sm:min-h-[620px] sm:p-8">
      <div className="mb-7 w-full max-w-3xl text-center">
        <div className="mx-auto h-8 w-4/5 rounded-[50%] border-t-2 border-violet-300/70" />
        <span className="-mt-2 inline-flex rounded-full border border-white/10 bg-black/30 px-4 py-1 text-[10px] font-semibold uppercase tracking-[0.3em] text-slate-300">
          Screen · front of auditorium
        </span>
      </div>

      <div className="w-full overflow-x-auto pb-2">
        <div className="mx-auto min-w-[560px] max-w-3xl space-y-2 rounded-2xl border border-white/10 bg-black/20 p-4 sm:p-5">
          {rows.map((row) => {
            const rowSeats = seats.filter((seat) => seat.id.startsWith(`${row}-`));
            return (
              <div
                key={row}
                aria-label={`Row ${row}`}
                className="grid grid-cols-[1.25rem_repeat(7,minmax(1.35rem,1fr))_1rem_repeat(8,minmax(1.35rem,1fr))] items-center gap-1.5"
              >
                <span className="text-center text-[10px] font-medium text-slate-500">{row}</span>
                {rowSeats.map((seat, index) => {
                  const selected = seat.id === selectedSeatId;
                  return (
                    <Fragment key={seat.id}>
                      {index === 7 && <span aria-hidden="true" />}
                      <button
                        type="button"
                        aria-label={`Select seat ${seat.id} (${seat.zone}, simulated €${seat.simulatedPrice}; availability unknown)`}
                        aria-pressed={selected}
                        title={`${seat.id} · ${seat.zone} · availability unknown`}
                        onClick={() => onSeatSelect(seat.id)}
                        disabled={!bookingEnabled}
                        className={`aspect-square min-h-5 rounded-[5px] border transition hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                          selected
                            ? "border-lime-100 text-slate-950 shadow-[0_0_16px_rgba(217,255,79,0.6)]"
                            : "border-white/30 hover:border-white"
                        } disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100`}
                        style={{
                          backgroundColor: selected ? "#d9ff4f" : zoneColors[seat.zone],
                          opacity: !bookingEnabled ? 0.3 : selected ? 1 : 0.78,
                        }}
                      />
                    </Fragment>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] text-slate-300">
        {(["VIP", "Premium", "Standard"] as SeatingZone[]).map((zone) => (
          <span key={zone} className="inline-flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: zoneColors[zone] }} />
            {zone}
          </span>
        ))}
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-lime-300" />
          Your selected seat
        </span>
      </div>
      <p className="mt-4 max-w-xl text-center text-[11px] leading-relaxed text-amber-100/70">
        Generated seat layout for preview only. Seat availability is unknown; selecting a seat does not reserve it.
      </p>
      {!bookingEnabled && (
        <p role="status" className="mt-2 text-center text-xs text-violet-200">
          Select a movie and demo showtime above to enable seat selection.
        </p>
      )}
    </div>
  );
}

interface CameraRigProps {
  selectedSeat?: CinemaSeat;
}

interface CinemaExplorerProps {
  selectedSeatId?: string;
  onSeatSelect?: (seatId: string) => void;
  bookingEnabled?: boolean;
  movieTitle?: string;
  screeningLabel?: string;
  screenImageUrl?: string;
  onPreviewStateChange?: (previewing: boolean) => void;
}

function isRecommendationGoal(value: string): value is RecommendationGoal {
  return value === "balanced" || value === "comfort" || value === "price";
}

function CameraRig({ selectedSeat }: CameraRigProps) {
  const { camera, size } = useThree();

  if (!(camera instanceof PerspectiveCamera)) {
    throw new Error("Cinema camera simulation requires a perspective camera");
  }

  useEffect(() => {
    camera.up.set(0, 1, 0);
    if (!selectedSeat) return;
    const view = getSeatViewCamera(selectedSeat, size.width / size.height, 0, 0);
    camera.position.set(...view.position);
    camera.fov = view.verticalFov;
    camera.lookAt(...view.target);
    camera.updateProjectionMatrix();
  }, [camera, selectedSeat, size.height, size.width]);

  return null;
}

export function CinemaExplorer3D({
  selectedSeatId: controlledSeatId,
  onSeatSelect,
  bookingEnabled = true,
  movieTitle,
  screeningLabel,
  screenImageUrl,
  onPreviewStateChange,
}: CinemaExplorerProps = {}) {
  const [webGlAvailable, setWebGlAvailable] = useState(true);
  const [internalSeatId, setInternalSeatId] = useState<string>();
  const [previewing, setPreviewing] = useState(false);
  const [viewMode, setViewMode] = useState<"3d" | "map">("map");
  const previousSelectedSeatId = useRef<string>();
  const [recommendationGoal, setRecommendationGoal] = useState<RecommendationGoal>("balanced");
  const [maximumPrice, setMaximumPrice] = useState("");
  const [minimumVisibilityPercent, setMinimumVisibilityPercent] = useState(75);
  const seats = useMemo(createCinemaSeats, []);
  const isSeatSelectionControlled = controlledSeatId !== undefined;
  const selectedSeatId = isSeatSelectionControlled ? controlledSeatId : internalSeatId;
  const selectedSeat = seats.find((seat) => seat.id === selectedSeatId);
  const seatAssessment = useMemo(
    () => (selectedSeat ? assessSeatView(selectedSeat, seats) : undefined),
    [seats, selectedSeat],
  );
  const recommendations = useMemo(
    () => rankSeatRecommendations(seats, {
      goal: recommendationGoal,
      maximumPrice: maximumPrice === "" ? undefined : Number(maximumPrice),
      minimumVisibilityPercent,
    }).slice(0, 3),
    [maximumPrice, minimumVisibilityPercent, recommendationGoal, seats],
  );

  useEffect(() => {
    const seatChanged = previousSelectedSeatId.current !== selectedSeatId;
    previousSelectedSeatId.current = selectedSeatId;

    if (!bookingEnabled || !selectedSeatId) {
      if (viewMode !== "map") setViewMode("map");
      if (previewing) {
        setPreviewing(false);
        onPreviewStateChange?.(false);
      }
    } else if (seatChanged) {
      setViewMode("3d");
      setPreviewing(true);
      onPreviewStateChange?.(true);
    }
  }, [bookingEnabled, onPreviewStateChange, previewing, selectedSeatId, viewMode]);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    try {
      setWebGlAvailable(Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl")));
    } catch {
      setWebGlAvailable(false);
    }
  }, []);

  const chooseSeat = (seatId: string) => {
    if (!bookingEnabled) return;
    if (!isSeatSelectionControlled) setInternalSeatId(seatId);
    onSeatSelect?.(seatId);
    setViewMode("3d");
    setPreviewing(true);
    onPreviewStateChange?.(true);
  };

  return (
    <div id="seat-map" className="scroll-mt-24">
      <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">03 · Choose your seat</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">Explore the auditorium</h2>
          <p className="mt-2 text-sm text-slate-400">Select a seat to open its fixed viewpoint. Camera movement is disabled; inventory is unknown.</p>
        </div>
        {viewMode === "3d" && selectedSeat && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setViewMode("map");
              setPreviewing(false);
              onPreviewStateChange?.(false);
            }}
          >
            Choose another seat
          </Button>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        {viewMode === "3d" && selectedSeat ? (
          <div className="relative h-[300px] min-h-[260px] overflow-hidden rounded-xl border border-white/10 bg-[#090b18] sm:h-[420px] sm:min-h-[340px]">
            {webGlAvailable ? (
              <SceneErrorBoundary>
                <Canvas
                  shadows
                  dpr={[1, 1.5]}
                  camera={{ position: [0, 8, 21], fov: 48, near: 0.1, far: 100 }}
                  aria-label={`Fixed 3D view from seat ${selectedSeat?.id}`}
                >
                  <CameraRig selectedSeat={selectedSeat} />
                  <Auditorium
                    seats={seats}
                    selectedSeatId={selectedSeatId}
                    onSeatSelect={chooseSeat}
                    screenImageUrl={screenImageUrl}
                  />
                </Canvas>
              </SceneErrorBoundary>
            ) : (
              <div className="flex h-full min-h-[260px] flex-col items-center justify-center p-6 text-center">
                <AlertCircle className="mb-2 h-8 w-8 text-amber-400" />
                <p className="font-semibold">3D preview unavailable</p>
                <p className="mt-1 text-sm text-muted-foreground">WebGL is not available in this browser.</p>
              </div>
            )}
            <span className="pointer-events-none absolute left-4 top-4 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-xs text-white">
              Fixed seat view · {selectedSeat?.id}
            </span>
          </div>
        ) : (
          <SeatMap
            seats={seats}
            selectedSeatId={selectedSeatId}
            onSeatSelect={chooseSeat}
            bookingEnabled={bookingEnabled}
          />
        )}
        <aside className="space-y-4 rounded-xl border border-white/10 bg-[#11111a] p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-semibold">{previewing ? `Viewing from seat ${selectedSeat?.id}` : "CineVision Demo Auditorium"}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {previewing ? "Fixed camera · choose another seat to change viewpoint." : "Choose a seat to preview this generated auditorium from its position."}
            </p>
          </div>
        </div>
        <section aria-labelledby="seat-recommendations-heading" className="space-y-3 rounded-lg border border-primary/20 bg-primary/5 p-3">
          <div>
            <h2 id="seat-recommendations-heading" className="text-sm font-semibold">Seat recommendations</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Balanced ranking weights comfort 70% and price value 30%. Availability is unknown.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label htmlFor="recommendation-goal" className="text-xs font-medium">Prioritize</label>
              <select
                id="recommendation-goal"
                value={recommendationGoal}
                onChange={(event) => {
                  if (isRecommendationGoal(event.target.value)) {
                    setRecommendationGoal(event.target.value);
                  }
                }}
                className="w-full rounded-md border border-input bg-background px-2 py-1.5 text-xs"
              >
                <option value="balanced">Balanced</option>
                <option value="comfort">Comfort estimate</option>
                <option value="price">Lowest demo price</option>
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="recommendation-price-cap" className="text-xs font-medium">Max demo price</label>
              <select
                id="recommendation-price-cap"
                value={maximumPrice}
                onChange={(event) => setMaximumPrice(event.target.value)}
                className="w-full rounded-md border border-input bg-background px-2 py-1.5 text-xs"
              >
                <option value="">Any</option>
                <option value="11">€11</option>
                <option value="15">€15</option>
                <option value="21">€21</option>
              </select>
            </div>
          </div>
          <div className="space-y-1">
            <label htmlFor="recommendation-visibility" className="text-xs font-medium">Minimum clear screen sample</label>
            <select
              id="recommendation-visibility"
              value={minimumVisibilityPercent}
              onChange={(event) => setMinimumVisibilityPercent(Number(event.target.value))}
              className="w-full rounded-md border border-input bg-background px-2 py-1.5 text-xs"
            >
              <option value="75">75% or higher</option>
              <option value="90">90% or higher</option>
              <option value="100">100% sampled</option>
            </select>
          </div>
          {recommendations.length > 0 ? (
            <ol className="space-y-2">
              {recommendations.map((recommendation, index) => (
                <li key={recommendation.seat.id} className="rounded-md border border-border bg-background p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold">
                      {index + 1}. {recommendation.seat.id} · {recommendation.seat.zone}
                    </p>
                    <span className="text-[11px] text-muted-foreground">{recommendation.score}/100</span>
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Comfort {recommendation.assessment.comfortScore}/100 · visibility {recommendation.assessment.visibleScreenPercent}%
                    {" · "}simulated €{recommendation.seat.simulatedPrice}
                  </p>
                  <Button
                    variant={selectedSeatId === recommendation.seat.id ? "secondary" : "outline"}
                    size="sm"
                    className="mt-2 w-full"
                    aria-label={`Choose recommended seat ${recommendation.seat.id}`}
                    disabled={!bookingEnabled}
                    onClick={() => chooseSeat(recommendation.seat.id)}
                  >
                    {selectedSeatId === recommendation.seat.id ? "Selected seat" : "Choose seat"}
                  </Button>
                </li>
              ))}
            </ol>
          ) : (
            <p role="status" className="rounded-md border border-dashed border-border p-2 text-xs text-muted-foreground">
              No seats meet both constraints. Relax the price cap or visibility minimum.
            </p>
          )}
          <p className="text-[11px] text-muted-foreground">
            Comfort and price modes use their named factor alone. Scores are demo heuristics; no AI service or real inventory is connected.
          </p>
        </section>
        <div className="space-y-3">
          <label htmlFor="seat-selection" className="block text-sm font-medium">Choose a seat</label>
          <select
            id="seat-selection"
            aria-label="Choose a seat"
            value={selectedSeatId ?? ""}
            onChange={(event) => chooseSeat(event.target.value)}
            disabled={!bookingEnabled}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="">Select a seat ID</option>
            {seats.map((seat) => (
              <option key={seat.id} value={seat.id}>
                {seat.id} · {seat.zone} · simulated €{seat.simulatedPrice}
              </option>
            ))}
          </select>
          {selectedSeat && (
            <div className="rounded-lg border border-border p-3 text-sm">
              <p className="font-semibold">{selectedSeat.id} · {selectedSeat.zone}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Simulated demo price: €{selectedSeat.simulatedPrice}. Seat position is generated, not venue-verified.
              </p>
            </div>
          )}
          {selectedSeat && seatAssessment && (
            <section aria-labelledby="seat-assessment-heading" className="space-y-3 rounded-lg border border-border p-3">
              <div className="flex items-center justify-between gap-3">
                <h2 id="seat-assessment-heading" className="text-sm font-semibold">Estimated seat experience</h2>
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                  Comfort {seatAssessment.comfortScore}/100
                </span>
              </div>
              <dl className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <dt className="text-muted-foreground">Clear screen sample</dt>
                  <dd className="mt-1 font-medium">{seatAssessment.visibleScreenPercent}%</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Screen distance</dt>
                  <dd className="mt-1 font-medium">{seatAssessment.distanceMeters.toFixed(1)} m</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Horizontal angle</dt>
                  <dd className="mt-1 font-medium">{seatAssessment.horizontalAngleDegrees.toFixed(1)}°</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Vertical angle</dt>
                  <dd className="mt-1 font-medium">{seatAssessment.verticalAngleDegrees.toFixed(1)}°</dd>
                </div>
              </dl>
              <dl className="grid grid-cols-3 gap-2 border-t border-border pt-3 text-center text-[11px]">
                <div>
                  <dt className="text-muted-foreground">Visibility input</dt>
                  <dd className="mt-1 font-medium">{Math.round(seatAssessment.comfortFactors.visibility)}/100</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Angle input</dt>
                  <dd className="mt-1 font-medium">{Math.round(seatAssessment.comfortFactors.viewingAngle)}/100</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Distance input</dt>
                  <dd className="mt-1 font-medium">{Math.round(seatAssessment.comfortFactors.distance)}/100</dd>
                </div>
              </dl>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Demo heuristic weighted by visibility (50%), viewing angle (30%), and distance (20%).
                It is not a real-venue visibility guarantee or an ergonomic standard.
              </p>
            </section>
          )}
          {previewing && (
            <div className="space-y-3 rounded-lg border border-primary/30 bg-primary/5 p-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Armchair className="h-4 w-4 text-primary" />
                Simulated seated view · {selectedSeat?.id}
              </div>
              <p className="text-xs text-muted-foreground">
                Seated eye height 1.2 m · 75° horizontal field of view · approximate screen direction. The camera is fixed and cannot be moved.
              </p>
            </div>
          )}
        </div>
        <section aria-labelledby="booking-summary-heading" className="space-y-3 rounded-lg border border-violet-300/20 bg-violet-300/[0.05] p-3">
          <div className="flex items-center justify-between gap-2">
            <h2 id="booking-summary-heading" className="text-sm font-semibold">Your selection</h2>
            <span className="text-[10px] font-semibold uppercase tracking-wide text-amber-200">Demo only</span>
          </div>
          <dl className="space-y-2 text-xs">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Movie</dt>
              <dd className="max-w-[65%] truncate text-right font-medium">{movieTitle || "Choose a movie"}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Showtime</dt>
              <dd className="max-w-[65%] truncate text-right font-medium">{screeningLabel || "Choose a demo time"}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Seat</dt>
              <dd className="text-right font-medium">{selectedSeat ? `${selectedSeat.id} · ${selectedSeat.zone}` : "Choose a seat"}</dd>
            </div>
            {selectedSeat && (
              <div className="flex justify-between gap-3 border-t border-white/10 pt-2">
                <dt className="text-muted-foreground">Simulated price</dt>
                <dd className="text-right font-semibold">€{selectedSeat.simulatedPrice.toFixed(2)}</dd>
              </div>
            )}
          </dl>
          <Button className="w-full" disabled title="Online booking is not implemented yet">
            Booking is coming soon
          </Button>
          <p className="text-[10px] leading-relaxed text-muted-foreground">
            Fictional demo cinema, showtimes, prices and availability. No reservation or payment is made.
          </p>
        </section>
      </aside>
    </div>
    </div>
  );
}
