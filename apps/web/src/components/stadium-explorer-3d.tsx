"use client";

import { Component, type ErrorInfo, type ReactNode, Suspense, useEffect, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { AlertCircle, Box, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Section {
  id: string;
  code: string;
  name: string;
  stand: string;
  tierLevel: string;
  capacity: number;
  categoryCode: string;
  baseRakeDegrees: number;
  centroidX: number;
  centroidY: number;
  centroidZ: number;
  sourceId: string;
  confidence: string;
}

interface StadiumExplorerProps {
  selectedId?: string;
  onSelectedIdChange?: (sectionId: string) => void;
}

interface ThreeErrorBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

interface ThreeErrorBoundaryState {
  hasError: boolean;
}

class ThreeErrorBoundary extends Component<ThreeErrorBoundaryProps, ThreeErrorBoundaryState> {
  state = { hasError: false };

  static getDerivedStateFromError(): ThreeErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("3D stadium viewer failed", error, info);
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function getTierIndex(tier: string) {
  const tiers = ["Grada Baja", "Tribuna", "1º Anfiteatro", "2º Anfiteatro", "3º Anfiteatro", "4º Anfiteatro"];
  const index = tiers.indexOf(tier);
  return index >= 0 ? index : 0;
}

function tierColor(tier: string) {
  const colors = ["#38bdf8", "#818cf8", "#a78bfa", "#c084fc", "#e879f9", "#f472b6"];
  return colors[getTierIndex(tier)];
}

function StadiumModel() {
  const gltf = useGLTF("/assets/stadium/bernabeu-2024-v1.glb");
  return <primitive object={gltf.scene} />;
}

function SectionHighlights({
  sections,
  selectedId,
  onSelectedIdChange,
}: {
  sections: Section[];
  selectedId?: string;
  onSelectedIdChange?: (sectionId: string) => void;
}) {
  return (
    <group>
      {sections.map((section) => {
        const tier = getTierIndex(section.tierLevel);
        const selected = selectedId === section.id;
        let position: [number, number, number] = [0, 2.5, 0];
        let size: [number, number, number] = [7, 4.5, 68];

        if (section.stand === "Fondo Norte") {
          position = [52.5 + tier * 6.0 + 7, section.centroidY, 0];
          size = [7, 5.5, 68];
        } else if (section.stand === "Fondo Sur") {
          position = [-52.5 - tier * 6.0 - 7, section.centroidY, 0];
          size = [7, 5.5, 68];
        } else if (section.stand === "Lateral Este") {
          position = [0, section.centroidY, 34.0 + tier * 6.0 + 7];
          size = [105, 5.5, 7];
        } else if (section.stand === "Lateral Oeste") {
          position = [0, section.centroidY, -34.0 - tier * 6.0 - 7];
          size = [105, 5.5, 7];
        }

        return (
          <mesh
            key={section.id}
            position={position}
            onClick={(event) => {
              event.stopPropagation();
              onSelectedIdChange?.(section.id);
            }}
          >
            <boxGeometry args={size} />
            <meshStandardMaterial
              color={tierColor(section.tierLevel)}
              transparent
              opacity={selected ? 0.95 : 0.48}
              depthWrite={false}
              emissive={selected ? new THREE.Color(tierColor(section.tierLevel)) : new THREE.Color("#000000")}
              emissiveIntensity={selected ? 0.55 : 0}
            />
          </mesh>
        );
      })}
    </group>
  );
}

export function StadiumExplorer3D({ selectedId, onSelectedIdChange }: StadiumExplorerProps) {
  const [sections, setSections] = useState<Section[]>([]);
  const [loadingSections, setLoadingSections] = useState(true);
  const [sectionError, setSectionError] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [webGlAvailable, setWebGlAvailable] = useState(true);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    let available = false;
    try {
      available = Boolean(
        window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl") || canvas.getContext("experimental-webgl")),
      );
    } catch {
      available = false;
    }
    setWebGlAvailable(available);
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoadingSections(true);
      setSectionError("");
      try {
        const stadiumResponse = await fetch("/api/v1/stadiums/santiago-bernabeu", { cache: "no-store" });
        if (!stadiumResponse.ok) throw new Error("Stadium data unavailable");
        const stadium = await stadiumResponse.json();
        const response = await fetch(
          `/api/v1/stadiums/${stadium.id}/sections?page=1&pageSize=100`,
          { cache: "no-store" },
        );
        if (!response.ok) throw new Error("Section data unavailable");
        const data = await response.json();
        setSections(data.items);
        if (!selectedId && data.items[0]) onSelectedIdChange?.(data.items[0].id);
      } catch (caught) {
        setSections([]);
        setSectionError(caught instanceof Error ? caught.message : "Section data unavailable");
      } finally {
        setLoadingSections(false);
      }
    };
    load();
  }, []);

  const fallback = useMemo(
    () => (
      <div className="flex min-h-[520px] flex-col items-center justify-center px-6 text-center">
        <Box className="mb-3 h-8 w-8 text-amber-400" />
        <p className="font-semibold">3D rendering unavailable</p>
        <p className="mt-1 max-w-md text-sm text-muted-foreground">
          WebGL is unavailable or not reliable in this browser. Use the accessible 2D map instead.
        </p>
      </div>
    ),
    [],
  );

  if (!webGlAvailable) return fallback;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="relative min-h-[520px] overflow-hidden rounded-lg border border-border bg-slate-950">
        <ThreeErrorBoundary fallback={fallback}>
          <Suspense
            fallback={
              <div className="absolute inset-0 z-10 flex items-center justify-center text-sm text-muted-foreground">
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> Loading simplified stadium mesh...
              </div>
            }
          >
            <Canvas
              key={resetKey}
              shadows
              dpr={[1, 1.5]}
              camera={{ position: [115, 78, 115], fov: 60, near: 0.1, far: 500 }}
            >
              <color attach="background" args={["#020617"]} />
              <ambientLight intensity={1.15} />
              <directionalLight position={[80, 100, 60]} intensity={1.8} />
              <StadiumModel />
              <SectionHighlights
                sections={sections}
                selectedId={selectedId}
                onSelectedIdChange={onSelectedIdChange}
              />
              <OrbitControls
                makeDefault
                enableDamping
                dampingFactor={0.08}
                minDistance={55}
                maxDistance={240}
              />
            </Canvas>
          </Suspense>
        </ThreeErrorBoundary>
      </div>

      <aside className="rounded-lg border border-border p-4">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">3D Controls</p>
            <p className="text-xs text-muted-foreground">Drag, zoom, and reset</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setResetKey((key) => key + 1)}
          >
            Reset
          </Button>
        </div>

        {loadingSections ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <RefreshCw className="h-4 w-4 animate-spin" /> Loading section IDs...
          </p>
        ) : sectionError ? (
          <div className="rounded-md border border-amber-500/20 bg-amber-500/10 p-3 text-xs text-amber-300">
            <div className="flex items-center gap-2 font-semibold">
              <AlertCircle className="h-4 w-4" /> Section overlays unavailable
            </div>
            <p className="mt-1 opacity-90">The mesh remains visible, but no database IDs were fabricated.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {sections.map((section) => (
              <button
                key={section.id}
                type="button"
                onClick={() => onSelectedIdChange?.(section.id)}
                className={`w-full rounded-md border p-3 text-left text-xs transition-colors ${
                  selectedId === section.id
                    ? "border-primary bg-primary/10"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <span className="block font-semibold">{section.code}</span>
                <span className="mt-1 block text-muted-foreground">{section.name}</span>
              </button>
            ))}
          </div>
        )}
      </aside>
    </div>
  );
}
