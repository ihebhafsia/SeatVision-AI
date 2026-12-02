"use client";

import { Component, type ErrorInfo, type ReactNode, useEffect, useMemo, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { PerspectiveCamera } from "three";
import { AlertCircle, RotateCcw, Eye, Armchair, ChevronLeft, ChevronRight, ChevronUp, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  assessSeatView,
  clampLookOffset,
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
}

function Auditorium({ seats, selectedSeatId, onSeatSelect }: AuditoriumProps) {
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
      <mesh position={[0, 4.35, -7.08]}>
        <planeGeometry args={[11.8, 6.65]} />
        <meshBasicMaterial color="#e0e7ff" />
      </mesh>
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

interface CameraRigProps {
  selectedSeat?: CinemaSeat;
  previewing: boolean;
  yawDegrees: number;
  pitchDegrees: number;
}

interface CinemaExplorerProps {
  selectedSeatId?: string;
  onSeatSelect?: (seatId: string) => void;
}

function isRecommendationGoal(value: string): value is RecommendationGoal {
  return value === "balanced" || value === "comfort" || value === "price";
}

function CameraRig({ selectedSeat, previewing, yawDegrees, pitchDegrees }: CameraRigProps) {
  const { camera, size } = useThree();

  if (!(camera instanceof PerspectiveCamera)) {
    throw new Error("Cinema camera simulation requires a perspective camera");
  }

  useEffect(() => {
    camera.up.set(0, 1, 0);
    if (previewing && selectedSeat) {
      const view = getSeatViewCamera(selectedSeat, size.width / size.height, yawDegrees, pitchDegrees);
      camera.position.set(...view.position);
      camera.fov = view.verticalFov;
      camera.lookAt(...view.target);
    } else {
      camera.position.set(0, 8, 21);
      camera.fov = 48;
      camera.lookAt(0, 3.5, -4);
    }
    camera.updateProjectionMatrix();
  }, [camera, pitchDegrees, previewing, selectedSeat, size.height, size.width, yawDegrees]);

  return null;
}

export function CinemaExplorer3D({ selectedSeatId: controlledSeatId, onSeatSelect }: CinemaExplorerProps = {}) {
  const [resetKey, setResetKey] = useState(0);
  const [webGlAvailable, setWebGlAvailable] = useState(true);
  const [internalSeatId, setInternalSeatId] = useState<string>();
  const [previewing, setPreviewing] = useState(false);
  const [yawDegrees, setYawDegrees] = useState(0);
  const [pitchDegrees, setPitchDegrees] = useState(0);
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
    const canvas = document.createElement("canvas");
    try {
      setWebGlAvailable(Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl")));
    } catch {
      setWebGlAvailable(false);
    }
  }, []);

  const count = (zone: SeatingZone) => seats.filter((seat) => seat.zone === zone).length;
  const updateLook = (yaw: number, pitch: number) => {
    const next = clampLookOffset(yaw, pitch);
    setYawDegrees(next.yawDegrees);
    setPitchDegrees(next.pitchDegrees);
  };

  const chooseSeat = (seatId: string) => {
    if (!isSeatSelectionControlled) setInternalSeatId(seatId);
    onSeatSelect?.(seatId);
    setPreviewing(false);
    setYawDegrees(0);
    setPitchDegrees(0);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="relative min-h-[480px] overflow-hidden rounded-xl border border-border bg-[#090b18] sm:min-h-[620px]">
        {webGlAvailable ? (
          <SceneErrorBoundary>
            <Canvas
              key={resetKey}
              shadows
              dpr={[1, 1.5]}
              camera={{ position: [0, 8, 21], fov: 48, near: 0.1, far: 100 }}
              aria-label="Interactive procedural 3D cinema auditorium"
            >
              <CameraRig
                selectedSeat={selectedSeat}
                previewing={previewing}
                yawDegrees={yawDegrees}
                pitchDegrees={pitchDegrees}
              />
              <Auditorium seats={seats} selectedSeatId={selectedSeatId} onSeatSelect={chooseSeat} />
              <OrbitControls
                makeDefault
                enabled={!previewing}
                enableDamping
                dampingFactor={0.08}
                minDistance={7}
                maxDistance={34}
              />
            </Canvas>
          </SceneErrorBoundary>
        ) : (
          <div className="flex min-h-[480px] flex-col items-center justify-center p-6 text-center">
            <AlertCircle className="mb-2 h-8 w-8 text-amber-400" />
            <p className="font-semibold">3D preview unavailable</p>
            <p className="mt-1 text-sm text-muted-foreground">WebGL is not available in this browser.</p>
          </div>
        )}
        <span className="pointer-events-none absolute left-4 top-4 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-xs text-white">
          Simulated auditorium · 150 seats
        </span>
      </div>
      <aside className="space-y-4 rounded-xl border border-border bg-card p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-semibold">CineVision Demo Auditorium</p>
            <p className="mt-1 text-xs text-muted-foreground">Drag to look around · scroll or pinch to zoom</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            aria-label="Reset camera"
            onClick={() => {
              setYawDegrees(0);
              setPitchDegrees(0);
              setResetKey((key) => key + 1);
            }}
          >
            <RotateCcw className="mr-2 h-3.5 w-3.5" />Reset
          </Button>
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
                  <dd className="mt-1 font-medium">{seatAssessment.comfortFactors.visibility}/100</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Angle input</dt>
                  <dd className="mt-1 font-medium">{seatAssessment.comfortFactors.viewingAngle}/100</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Distance input</dt>
                  <dd className="mt-1 font-medium">{seatAssessment.comfortFactors.distance}/100</dd>
                </div>
              </dl>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Demo heuristic weighted by visibility (50%), viewing angle (30%), and distance (20%).
                It is not a real-venue visibility guarantee or an ergonomic standard.
              </p>
            </section>
          )}
          {!previewing ? (
            <Button className="w-full" disabled={!selectedSeat} onClick={() => setPreviewing(true)}>
              <Eye className="mr-2 h-4 w-4" />Preview from this seat
            </Button>
          ) : (
            <div className="space-y-3 rounded-lg border border-primary/30 bg-primary/5 p-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Armchair className="h-4 w-4 text-primary" />
                Simulated seated view · {selectedSeat?.id}
              </div>
              <p className="text-xs text-muted-foreground">
                Seated eye height 1.2 m · 75° horizontal field of view · approximate screen direction.
              </p>
              <div className="grid grid-cols-3 gap-2" aria-label="Limited look-around controls">
                <span />
                <Button variant="outline" size="sm" aria-label="Look up" onClick={() => updateLook(yawDegrees, pitchDegrees + 2)}>
                  <ChevronUp className="h-4 w-4" />
                </Button>
                <span />
                <Button variant="outline" size="sm" aria-label="Look left" onClick={() => updateLook(yawDegrees - 3, pitchDegrees)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm" aria-label="Look forward" onClick={() => updateLook(0, 0)}>
                  <Eye className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm" aria-label="Look right" onClick={() => updateLook(yawDegrees + 3, pitchDegrees)}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <span />
                <Button variant="outline" size="sm" aria-label="Look down" onClick={() => updateLook(yawDegrees, pitchDegrees - 2)}>
                  <ChevronDown className="h-4 w-4" />
                </Button>
                <span />
              </div>
              <Button variant="secondary" className="w-full" onClick={() => setPreviewing(false)}>
                Return to auditorium
              </Button>
            </div>
          )}
        </div>
        {(["VIP", "Premium", "Standard"] as SeatingZone[]).map((zone) => (
          <div key={zone} className="flex items-center justify-between rounded-lg border border-border p-3">
            <span className="flex items-center gap-2 text-sm">
              <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: zoneColors[zone] }} />
              {zone}
            </span>
            <span className="text-right text-xs text-muted-foreground">
              {count(zone)} seats · from €{zone === "VIP" ? "21" : zone === "Premium" ? "15" : "11"}
            </span>
          </div>
        ))}
        <p className="rounded-lg bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-200">
          Prices and auditorium geometry are simulated for demonstration. They do not represent a real cinema or live offer.
        </p>
      </aside>
    </div>
  );
}
