"use client";

import { useEffect, useMemo, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, LocateFixed, Minus, Plus, RefreshCw } from "lucide-react";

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

interface PagedSections {
  items: Section[];
  totalCount: number;
}

interface StadiumMapProps {
  selectedId?: string;
  onSelectedIdChange?: (sectionId: string) => void;
}

const STANDS = ["Lateral Oeste", "Lateral Este", "Fondo Norte", "Fondo Sur"];
const TIER_ORDER = [
  "Grada Baja",
  "Tribuna",
  "1º Anfiteatro",
  "2º Anfiteatro",
  "3º Anfiteatro",
  "4º Anfiteatro",
  "Grada Alta",
];

const tierColor = (tier: string) => {
  const index = TIER_ORDER.indexOf(tier);
  const colors = ["#38bdf8", "#818cf8", "#a78bfa", "#c084fc", "#e879f9", "#f472b6", "#fb7185"];
  return colors[index >= 0 ? index : 0];
};

function getBandIndex(tier: string) {
  const index = TIER_ORDER.indexOf(tier);
  return index >= 0 ? index : 0;
}

export function StadiumMap({ selectedId, onSelectedIdChange }: StadiumMapProps = {}) {
  const [sections, setSections] = useState<Section[]>([]);
  const [selected, setSelected] = useState<Section | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  const loadSections = async () => {
    setLoading(true);
    setError("");
    try {
      const stadiumResponse = await fetch("/api/v1/stadiums/santiago-bernabeu", { cache: "no-store" });
      if (!stadiumResponse.ok) throw new Error("Stadium data unavailable");

      const stadium = await stadiumResponse.json();
      const sectionsResponse = await fetch(
        `/api/v1/stadiums/${stadium.id}/sections?page=1&pageSize=100`,
        { cache: "no-store" },
      );
      if (!sectionsResponse.ok) throw new Error("Section data unavailable");

      const data = (await sectionsResponse.json()) as PagedSections;
      setSections(data.items);
      const initialSelection = data.items.find((section) => section.id === selectedId) ?? data.items[0] ?? null;
      setSelected(initialSelection);
      if (!selectedId && initialSelection) onSelectedIdChange?.(initialSelection.id);
    } catch (caught) {
      setSections([]);
      setSelected(null);
      setError(caught instanceof Error ? caught.message : "Map data could not be loaded");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSections();
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    const next = sections.find((section) => section.id === selectedId);
    if (next) setSelected(next);
  }, [selectedId, sections]);

  const sectionsByStand = useMemo(() => {
    return STANDS.reduce<Record<string, Section[]>>((result, stand) => {
      result[stand] = sections
        .filter((section) => section.stand === stand)
        .sort((a, b) => getBandIndex(a.tierLevel) - getBandIndex(b.tierLevel));
      return result;
    }, {});
  }, [sections]);

  const resetView = () => {
    setScale(1);
    setPan({ x: 0, y: 0 });
  };

  const panView = (x: number, y: number) => {
    setPan((current) => ({ x: current.x + x, y: current.y + y }));
  };

  const onMapKeyDown = (event: ReactKeyboardEvent<SVGSVGElement>) => {
    if (event.key === "+" || event.key === "=") {
      event.preventDefault();
      setScale((current) => Math.min(2.5, current + 0.15));
    } else if (event.key === "-") {
      event.preventDefault();
      setScale((current) => Math.max(0.65, current - 0.15));
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      panView(-24, 0);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      panView(24, 0);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      panView(0, -24);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      panView(0, 24);
    } else if (event.key === "0") {
      event.preventDefault();
      resetView();
    }
  };

  const selectSection = (section: Section) => {
    setSelected(section);
    onSelectedIdChange?.(section.id);
  };

  const renderStandSections = (
    stand: string,
    layout: "north" | "south" | "west" | "east",
  ) => {
    const standSections = sectionsByStand[stand] ?? [];

    return standSections.map((section) => {
      const band = getBandIndex(section.tierLevel);
      const selectedSection = selected?.id === section.id;
      let x = 0;
      let y = 0;
      let width = 0;
      let height = 0;

      if (layout === "north") {
        x = 245 + band * 0;
        y = 62 + band * 18;
        width = 310;
        height = 14;
      } else if (layout === "south") {
        x = 245 + band * 0;
        y = 424 - band * 18;
        width = 310;
        height = 14;
      } else if (layout === "west") {
        x = 88 + band * 18;
        y = 174;
        width = 14;
        height = 252;
      } else {
        x = 698 - band * 18;
        y = 174;
        width = 14;
        height = 252;
      }

      const props =
        layout === "north" || layout === "south"
          ? { x, y, width, height }
          : { x, y, width, height };

      return (
        <rect
          key={section.id}
          {...props}
          rx="4"
          fill={tierColor(section.tierLevel)}
          fillOpacity={selectedSection ? 1 : 0.72}
          stroke={selectedSection ? "#ffffff" : "#dbeafe"}
          strokeWidth={selectedSection ? 4 : 1}
          role="button"
          tabIndex={0}
          aria-label={`${section.name}, ${section.capacity} capacity, ${section.confidence} confidence`}
          onClick={() => selectSection(section)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              selectSection(section);
            }
          }}
          className="cursor-pointer outline-none transition-opacity"
        />
      );
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <Card className="overflow-hidden">
        <CardHeader className="border-b border-border">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Interactive 2D Stadium Map</CardTitle>
              <CardDescription>
                Illustrative layout — section identities come from the Phase 02 database
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" aria-label="Zoom out" onClick={() => setScale((value) => Math.max(0.65, value - 0.15))}>
                <Minus className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" aria-label="Reset map view" onClick={resetView}>
                <LocateFixed className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" aria-label="Zoom in" onClick={() => setScale((value) => Math.min(2.5, value + 0.15))}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-3 sm:p-5">
          {loading ? (
            <div className="flex min-h-[420px] items-center justify-center text-sm text-muted-foreground">
              <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> Loading stadium sections...
            </div>
          ) : error ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center px-6 text-center">
              <AlertCircle className="mb-3 h-8 w-8 text-amber-400" />
              <p className="font-semibold">Section data unavailable</p>
              <p className="mt-1 max-w-md text-sm text-muted-foreground">
                Start the API or restore database connectivity. No data has been fabricated for this map.
              </p>
              <Button variant="outline" className="mt-4 gap-2" onClick={loadSections}>
                <RefreshCw className="h-4 w-4" /> Retry
              </Button>
            </div>
          ) : (
            <>
              <svg
                viewBox="0 0 800 600"
                role="group"
                aria-label="Stadium section map. Use arrow keys to pan, plus or minus to zoom, and zero to reset."
                tabIndex={0}
                onKeyDown={onMapKeyDown}
                className="h-auto max-h-[620px] w-full rounded-lg border border-border bg-slate-950"
              >
                <g transform={`translate(${400 + pan.x} ${300 + pan.y}) scale(${scale}) translate(-400 -300)`}>
                  <rect x="238" y="168" width="324" height="264" rx="28" fill="#16a34a" stroke="#22c55e" strokeWidth="3" />
                  <rect x="302" y="246" width="196" height="108" rx="8" fill="#22c55e" stroke="#86efac" strokeWidth="2" />
                  <line x1="400" y1="246" x2="400" y2="354" stroke="#86efac" strokeWidth="2" strokeDasharray="8 6" opacity="0.9" />

                  {renderStandSections("Fondo Norte", "north")}
                  {renderStandSections("Fondo Sur", "south")}
                  {renderStandSections("Lateral Oeste", "west")}
                  {renderStandSections("Lateral Este", "east")}

                  <text x="400" y="306" textAnchor="middle" fill="#dcfce7" fontSize="16" fontWeight="700">PITCH</text>
                </g>
              </svg>
              <div className="mt-4 flex flex-wrap gap-2" aria-label="Tier legend">
                {TIER_ORDER.filter((tier) => sections.some((section) => section.tierLevel === tier)).map((tier) => (
                  <div key={tier} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: tierColor(tier) }} />
                    {tier}
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Section Details</CardTitle>
          <CardDescription>
            {selected ? "Database-backed selection" : "No section selected"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {selected ? (
            <div className="space-y-4">
              <div>
                <Badge variant="outline" className="mb-2">{selected.code}</Badge>
                <h3 className="text-lg font-semibold">{selected.name}</h3>
                <p className="text-sm text-muted-foreground">{selected.stand} · {selected.tierLevel}</p>
              </div>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-md border border-border p-3">
                  <dt className="text-xs text-muted-foreground">Capacity</dt>
                  <dd className="mt-1 font-semibold">{selected.capacity.toLocaleString()}</dd>
                </div>
                <div className="rounded-md border border-border p-3">
                  <dt className="text-xs text-muted-foreground">Category</dt>
                  <dd className="mt-1 font-semibold">{selected.categoryCode}</dd>
                </div>
                <div className="rounded-md border border-border p-3">
                  <dt className="text-xs text-muted-foreground">Rake</dt>
                  <dd className="mt-1 font-semibold">{selected.baseRakeDegrees}°</dd>
                </div>
                <div className="rounded-md border border-border p-3">
                  <dt className="text-xs text-muted-foreground">Confidence</dt>
                  <dd className="mt-1 font-semibold">{selected.confidence}</dd>
                </div>
              </dl>
              <p className="text-xs text-muted-foreground">
                Source: <code>{selected.sourceId}</code>
              </p>
              <p className="rounded-md border border-amber-500/20 bg-amber-500/10 p-3 text-xs text-amber-300">
                This map is illustrative. It does not represent a survey-grade seat map or exact real-seat geometry.
              </p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Select a colored section on the map to inspect its database record.
            </p>
          )}
        </CardContent>
      </Card>

      <div className="lg:col-span-2 flex flex-wrap gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
        <span>Controls: drag-free pan with arrow keys</span>
        <span>•</span>
        <span>+ / - zoom</span>
        <span>•</span>
        <span>0 resets</span>
      </div>
    </div>
  );
}
