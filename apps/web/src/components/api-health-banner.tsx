"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, RefreshCw, Server } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface HealthState {
  status: "healthy" | "unhealthy" | "loading";
  service: string;
  version: string;
  timestamp: string;
  database: string;
}

export function ApiHealthBanner() {
  const [health, setHealth] = useState<HealthState>({
    status: "loading",
    service: "SeatVision.Api",
    version: "v0.1.0",
    timestamp: "",
    database: "unknown",
  });

  const checkHealth = async () => {
    setHealth((prev) => ({ ...prev, status: "loading" }));
    try {
      const res = await fetch("/api/v1/health", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setHealth({
          status: "healthy",
          service: data.service || "SeatVision.Api",
          version: data.version || "0.1.0",
          timestamp: data.timestamp || new Date().toISOString(),
          database: data.database || "connected",
        });
      } else {
        setHealth((prev) => ({ ...prev, status: "unhealthy", database: "disconnected" }));
      }
    } catch {
      setHealth((prev) => ({ ...prev, status: "unhealthy", database: "unreachable" }));
    }
  };

  useEffect(() => {
    checkHealth();
  }, []);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between p-4 rounded-lg border border-border bg-card/60 backdrop-blur gap-3 text-sm">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-md bg-secondary text-secondary-foreground">
          <Server className="h-4 w-4" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-semibold">ASP.NET Core Web API</span>
            {health.status === "loading" && (
              <Badge variant="secondary" className="gap-1 text-xs">
                <RefreshCw className="h-3 w-3 animate-spin" /> Checking...
              </Badge>
            )}
            {health.status === "healthy" && (
              <Badge variant="success" className="gap-1 text-xs">
                <CheckCircle2 className="h-3 w-3" /> Online & Healthy
              </Badge>
            )}
            {health.status === "unhealthy" && (
              <Badge variant="warning" className="gap-1 text-xs">
                <AlertCircle className="h-3 w-3" /> Standalone Web Mode
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Endpoint: <code className="bg-muted px-1.5 py-0.5 rounded text-[11px]">/api/v1/health</code> • DB: {health.database}
          </p>
        </div>
      </div>
      <button
        onClick={checkHealth}
        className="text-xs text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5"
      >
        <RefreshCw className="h-3 w-3" /> Re-check API
      </button>
    </div>
  );
}
