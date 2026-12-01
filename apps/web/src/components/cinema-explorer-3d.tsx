"use client";

import { Component, type ErrorInfo, type ReactNode, useEffect, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createCinemaSeats, type CinemaSeat, type SeatingZone } from "@/lib/cinema-layout";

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

function Auditorium({ seats }: { seats: CinemaSeat[] }) {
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
        <group key={seat.id} name={seat.id} position={[seat.x, seat.y, seat.z]}>
          <mesh castShadow>
            <boxGeometry args={[0.58, 0.14, 0.58]} />
            <meshStandardMaterial color={zoneColors[seat.zone]} roughness={0.52} />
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

export function CinemaExplorer3D() {
  const [resetKey, setResetKey] = useState(0);
  const [webGlAvailable, setWebGlAvailable] = useState(true);
  const seats = useMemo(createCinemaSeats, []);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    try {
      setWebGlAvailable(Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl")));
    } catch {
      setWebGlAvailable(false);
    }
  }, []);

  const count = (zone: SeatingZone) => seats.filter((seat) => seat.zone === zone).length;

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
              <Auditorium seats={seats} />
              <OrbitControls makeDefault enableDamping dampingFactor={0.08} minDistance={7} maxDistance={34} />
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
          <Button variant="outline" size="sm" aria-label="Reset camera" onClick={() => setResetKey((key) => key + 1)}>
            <RotateCcw className="mr-2 h-3.5 w-3.5" />Reset
          </Button>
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
