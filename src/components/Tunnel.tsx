import React from "react";
import { DEPTH_LAYERS, getDepthLayer } from "../lib/scoring";
import { DepthLayer } from "../types/content";
import { Rabbit, RabbitPose } from "./Rabbit";

interface TunnelProps {
  totalFeet: number;
  pose: RabbitPose;
  showDirtBurst?: boolean;
  compact?: boolean;
}

type ArtifactKind =
  | "folder"
  | "cassette"
  | "key"
  | "bulb"
  | "map"
  | "coil";

const PixelArtifact: React.FC<{ kind: ArtifactKind }> = ({ kind }) => {
  switch (kind) {
    case "folder":
      return (
        <svg
          viewBox="0 0 12 12"
          width={22}
          height={22}
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <rect x={1} y={2} width={4} height={1} fill="#D9A441" />
          <rect x={1} y={3} width={10} height={7} fill="#E6B85C" />
          <rect x={2} y={5} width={7} height={1} fill="#1A1612" />
          <rect x={2} y={7} width={5} height={1} fill="#1A1612" />
        </svg>
      );
    case "cassette":
      return (
        <svg
          viewBox="0 0 12 12"
          width={22}
          height={22}
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <rect x={1} y={3} width={10} height={6} fill="#2B2B2E" />
          <rect x={2} y={4} width={8} height={2} fill="#C0392B" />
          <rect x={3} y={6} width={2} height={2} fill="#F4EBD9" />
          <rect x={7} y={6} width={2} height={2} fill="#F4EBD9" />
        </svg>
      );
    case "key":
      return (
        <svg
          viewBox="0 0 12 12"
          width={22}
          height={22}
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <rect x={1} y={4} width={3} height={4} fill="#A65E2E" />
          <rect x={2} y={5} width={1} height={2} fill="#2A1B10" />
          <rect x={4} y={5} width={7} height={1} fill="#A65E2E" />
          <rect x={8} y={6} width={1} height={2} fill="#A65E2E" />
          <rect x={10} y={6} width={1} height={2} fill="#A65E2E" />
        </svg>
      );
    case "bulb":
      return (
        <svg
          viewBox="0 0 12 12"
          width={22}
          height={22}
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <rect x={4} y={2} width={4} height={5} fill="#E6C96C" />
          <rect x={3} y={3} width={6} height={3} fill="#E6C96C" />
          <rect x={5} y={4} width={2} height={2} fill="#FFF5C0" />
          <rect x={4} y={7} width={4} height={2} fill="#7E8287" />
          <rect x={5} y={9} width={2} height={1} fill="#3A3B3E" />
        </svg>
      );
    case "map":
      return (
        <svg
          viewBox="0 0 12 12"
          width={22}
          height={22}
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <rect x={2} y={4} width={8} height={4} fill="#E5D3B3" />
          <rect x={1} y={4} width={1} height={4} fill="#B89F72" />
          <rect x={10} y={4} width={1} height={4} fill="#B89F72" />
          <rect x={5} y={4} width={2} height={4} fill="#C0392B" />
        </svg>
      );
    case "coil":
      return (
        <svg
          viewBox="0 0 12 12"
          width={22}
          height={22}
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <rect x={3} y={2} width={6} height={1} fill="#B87333" />
          <rect x={2} y={4} width={8} height={1} fill="#B87333" />
          <rect x={3} y={6} width={6} height={1} fill="#B87333" />
          <rect x={2} y={8} width={8} height={1} fill="#B87333" />
          <rect x={5} y={2} width={2} height={8} fill="#6E5A4F" />
        </svg>
      );
  }
};

interface WallArtifactDef {
  kind: ArtifactKind;
  side: "left" | "right";
  depthFt: number;
}

const WALL_ARTIFACTS: WallArtifactDef[] = [
  { kind: "folder", side: "left", depthFt: 30 },
  { kind: "bulb", side: "right", depthFt: 100 },
  { kind: "key", side: "left", depthFt: 200 },
  { kind: "cassette", side: "right", depthFt: 310 },
  { kind: "map", side: "left", depthFt: 450 },
  { kind: "coil", side: "right", depthFt: 600 },
];

// 6 depth layers: Topsoil (0), Roots (60), Burrow (140), Bedrock (250), The Vault (380), The Core (520..700)
const LAYER_STOPS = [0, 60, 140, 250, 380, 520, 700];

const SHORT_LAYER_LABEL: Record<DepthLayer, string> = {
  Topsoil: "Topsoil",
  Roots: "Roots",
  Burrow: "Burrow",
  Bedrock: "Bedrock",
  "The Vault": "Vault",
  "The Core": "Core",
};

function getLayerProgressFraction(totalFeet: number): number {
  if (totalFeet <= 0) return 0;
  const segments = LAYER_STOPS.length - 1;
  for (let i = 0; i < segments; i++) {
    const start = LAYER_STOPS[i];
    const end = LAYER_STOPS[i + 1];
    if (totalFeet < end) {
      const within = (totalFeet - start) / (end - start);
      return (i + within) / segments;
    }
  }
  return 1;
}

function getLayerTheme(totalFeet: number): {
  wallBg: string;
  shaftBg: string;
  stoneAccent: string;
  isVault: boolean;
  isCore: boolean;
} {
  if (totalFeet >= 520) {
    return {
      wallBg: "#260B0E",
      shaftBg: "#140608",
      stoneAccent: "#C0392B",
      isVault: false,
      isCore: true,
    };
  }
  if (totalFeet >= 380) {
    return {
      wallBg: "#16171B",
      shaftBg: "#0D0E12",
      stoneAccent: "#363840",
      isVault: true,
      isCore: false,
    };
  }
  if (totalFeet >= 250) {
    return {
      wallBg: "#343438",
      shaftBg: "#232326",
      stoneAccent: "#4E4E54",
      isVault: false,
      isCore: false,
    };
  }
  if (totalFeet >= 140) {
    return {
      wallBg: "#311F13",
      shaftBg: "#1E120A",
      stoneAccent: "#4B301E",
      isVault: false,
      isCore: false,
    };
  }
  if (totalFeet >= 60) {
    return {
      wallBg: "#442C1A",
      shaftBg: "#28190E",
      stoneAccent: "#634027",
      isVault: false,
      isCore: false,
    };
  }
  return {
    wallBg: "#5C3D24",
    shaftBg: "#362213",
    stoneAccent: "#7A5232",
    isVault: false,
    isCore: false,
  };
}

export const Tunnel: React.FC<TunnelProps> = ({
  totalFeet,
  pose,
  showDirtBurst = false,
  compact = false,
}) => {
  const layerName = getDepthLayer(totalFeet);
  const theme = getLayerTheme(totalFeet);

  const leftArtifact =
    WALL_ARTIFACTS.filter((a) => a.side === "left").find(
      (a) => Math.abs(a.depthFt - totalFeet) <= 220
    ) ?? WALL_ARTIFACTS[0];

  const rightArtifact =
    WALL_ARTIFACTS.filter((a) => a.side === "right").find(
      (a) => Math.abs(a.depthFt - totalFeet) <= 220
    ) ?? WALL_ARTIFACTS[1];

  const strataShift = (totalFeet * 0.6) % 24;
  const progressFraction = getLayerProgressFraction(totalFeet);

  return (
    <div className="w-full space-y-1.5">
      <div
        className={`relative w-full overflow-hidden border-2 border-[#1A1612] ${
          compact ? "h-22" : "h-26"
        } transition-colors duration-500`}
        style={{ backgroundColor: theme.wallBg }}
        aria-label={`Tunnel depth: ${totalFeet} ft, Layer: ${layerName}`}
      >
        {totalFeet < 60 && (
          <div
            className="absolute inset-x-0 top-0 h-2 bg-[#4A5D23] border-b-2 border-[#2A1B10]"
            aria-hidden="true"
          />
        )}

        {/* Left Soil Wall */}
        <div
          className="absolute inset-y-0 left-0 w-1/4 border-r-2 border-[#1A1612] flex flex-col justify-between p-1.5"
          style={{ backgroundColor: theme.wallBg }}
          aria-hidden="true"
        >
          <div
            className="w-full h-full relative transition-transform duration-500 flex flex-col justify-between"
            style={{ transform: `translateY(-${strataShift * 0.4}px)` }}
          >
            <div
              className="w-3 h-1.5 opacity-60"
              style={{ backgroundColor: theme.stoneAccent }}
            />
            <div className="flex items-center justify-center opacity-85">
              <PixelArtifact kind={leftArtifact.kind} />
            </div>
            <div
              className="w-4 h-1.5 ml-auto opacity-60"
              style={{ backgroundColor: theme.stoneAccent }}
            />
          </div>
        </div>

        {/* Center Tunnel Shaft */}
        <div
          className="absolute inset-y-0 left-1/4 right-1/4 flex flex-col items-center justify-between py-1.5 px-2"
          style={{ backgroundColor: theme.shaftBg }}
        >
          {(theme.isVault || theme.isCore) && (
            <div
              className={`pointer-events-none absolute inset-1.5 border ${
                theme.isCore ? "border-[#C0392B]" : "border-[#363840]"
              } opacity-40 flex flex-col justify-between p-1`}
              aria-hidden="true"
            >
              <div className="flex justify-between">
                <span
                  className={`w-1.5 h-1.5 ${
                    theme.isCore ? "bg-[#E6B85C]" : "bg-[#7E8287]"
                  }`}
                />
                <span
                  className={`w-1.5 h-1.5 ${
                    theme.isCore ? "bg-[#E6B85C]" : "bg-[#7E8287]"
                  }`}
                />
              </div>
              <div
                className={`mx-auto w-5 h-5 border-2 ${
                  theme.isCore ? "border-[#C0392B]" : "border-[#7E8287]"
                }`}
              />
              <div className="flex justify-between">
                <span
                  className={`w-1.5 h-1.5 ${
                    theme.isCore ? "bg-[#E6B85C]" : "bg-[#7E8287]"
                  }`}
                />
                <span
                  className={`w-1.5 h-1.5 ${
                    theme.isCore ? "bg-[#E6B85C]" : "bg-[#7E8287]"
                  }`}
                />
              </div>
            </div>
          )}

          <div className="z-10 flex items-center justify-center gap-1 text-[8px] sm:text-[10px] font-pixel tracking-tight text-[#F4EBD9] tabular-nums whitespace-nowrap">
            <span>{totalFeet} FT</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#E6B85C]">{layerName.toUpperCase()}</span>
          </div>

          <div
            className={`z-10 transition-transform duration-500 ${
              pose === "falling" ? "translate-y-1.5" : "translate-y-0"
            }`}
          >
            <Rabbit
              pose={pose}
              size={compact ? 40 : 46}
              showDirtBurst={showDirtBurst}
            />
          </div>

          <div
            className="z-10 w-4/5 h-1 border border-[#1A1612]"
            style={{ backgroundColor: theme.stoneAccent }}
            aria-hidden="true"
          />
        </div>

        {/* Right Soil Wall */}
        <div
          className="absolute inset-y-0 right-0 w-1/4 border-l-2 border-[#1A1612] flex flex-col justify-between p-1.5"
          style={{ backgroundColor: theme.wallBg }}
          aria-hidden="true"
        >
          <div
            className="w-full h-full relative transition-transform duration-500 flex flex-col justify-between"
            style={{ transform: `translateY(-${strataShift * 0.4}px)` }}
          >
            <div
              className="w-4 h-1.5 ml-auto opacity-60"
              style={{ backgroundColor: theme.stoneAccent }}
            />
            <div className="flex items-center justify-center opacity-85">
              <PixelArtifact kind={rightArtifact.kind} />
            </div>
            <div
              className="w-3 h-1.5 opacity-60"
              style={{ backgroundColor: theme.stoneAccent }}
            />
          </div>
        </div>
      </div>

      {/* 6-Layer Strata Bar */}
      <div
        className="border-2 border-[#1A1612] bg-[#2B1C12] p-1.5 text-[#D4C5A9]"
        aria-label="6-layer depth progression"
      >
        <div className="relative h-2 w-full border border-[#1A1612] bg-[#1A1612] overflow-hidden mb-1">
          <div
            className="h-full bg-[#E6B85C] transition-transform duration-500 origin-left"
            style={{ transform: `scaleX(${progressFraction})` }}
          />
        </div>
        <div className="grid grid-cols-6 gap-0.5 text-center tabular-nums">
          {DEPTH_LAYERS.map((l) => {
            const isActive = l.name === layerName;
            const isReached = totalFeet >= l.minFeet;
            return (
              <div
                key={l.name}
                className={`flex flex-col items-center justify-between px-0.5 py-0.5 ${
                  isActive
                    ? "bg-[#C0392B] text-[#F4EBD9] font-bold"
                    : isReached
                    ? "text-[#E6B85C] font-semibold"
                    : "text-[#8B6F4E]"
                }`}
              >
                <div className="text-[8px] sm:text-[9px] leading-tight whitespace-nowrap">
                  {SHORT_LAYER_LABEL[l.name]}
                </div>
                <div className="text-[7px] sm:text-[8px] opacity-80">
                  {l.minFeet}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
