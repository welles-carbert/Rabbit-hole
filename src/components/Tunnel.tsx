import React from "react";
import { DEPTH_LAYERS, getDepthLayer } from "../lib/scoring";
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

/**
 * Purely decorative 12x12 pixel SVG wall artifacts:
 * manila folder with black redaction bars, cassette tape,
 * rusty key, old light bulb, rolled map, coil.
 */
const PixelArtifact: React.FC<{ kind: ArtifactKind }> = ({ kind }) => {
  switch (kind) {
    case "folder":
      return (
        <svg
          viewBox="0 0 12 12"
          width={28}
          height={28}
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
          width={28}
          height={28}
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
          width={28}
          height={28}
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
          width={28}
          height={28}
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
          width={28}
          height={28}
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
          width={28}
          height={28}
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
  label: string;
}

const WALL_ARTIFACTS: WallArtifactDef[] = [
  { kind: "folder", side: "left", depthFt: 20, label: "Redacted Folder" },
  { kind: "bulb", side: "right", depthFt: 70, label: "Old Light Bulb" },
  { kind: "key", side: "left", depthFt: 140, label: "Rusty Key" },
  { kind: "cassette", side: "right", depthFt: 230, label: "Cassette Tape" },
  { kind: "map", side: "left", depthFt: 340, label: "Rolled Map" },
  { kind: "coil", side: "right", depthFt: 450, label: "Copper Coil" },
];

const LAYER_STOPS = [0, 40, 100, 180, 280, 400, 520];

function getLayerProgressFraction(totalFeet: number): number {
  if (totalFeet <= 0) return 0;
  const segments = LAYER_STOPS.length - 1; // 6 equal columns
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
} {
  if (totalFeet >= 400) {
    return {
      wallBg: "#111114",
      shaftBg: "#0A0A0D",
      stoneAccent: "#2A2B32",
      isVault: true,
    };
  }
  if (totalFeet >= 280) {
    return {
      wallBg: "#1D1E22",
      shaftBg: "#131417",
      stoneAccent: "#363840",
      isVault: true,
    };
  }
  if (totalFeet >= 180) {
    return {
      wallBg: "#343438",
      shaftBg: "#232326",
      stoneAccent: "#4E4E54",
      isVault: false,
    };
  }
  if (totalFeet >= 100) {
    return {
      wallBg: "#311F13",
      shaftBg: "#1E120A",
      stoneAccent: "#4B301E",
      isVault: false,
    };
  }
  if (totalFeet >= 40) {
    return {
      wallBg: "#442C1A",
      shaftBg: "#28190E",
      stoneAccent: "#634027",
      isVault: false,
    };
  }
  return {
    wallBg: "#5C3D24",
    shaftBg: "#362213",
    stoneAccent: "#7A5232",
    isVault: false,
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

  // Pick 2 nearby wall artifacts based on current depth so the walls scroll past artifacts as you dig
  const leftArtifact =
    WALL_ARTIFACTS.filter((a) => a.side === "left").find(
      (a) => Math.abs(a.depthFt - totalFeet) <= 160
    ) ?? WALL_ARTIFACTS[0];

  const rightArtifact =
    WALL_ARTIFACTS.filter((a) => a.side === "right").find(
      (a) => Math.abs(a.depthFt - totalFeet) <= 160
    ) ?? WALL_ARTIFACTS[1];

  // Vertical scroll offset effect (compositor transform)
  const strataShift = (totalFeet * 0.6) % 24;

  // Piecewise progress aligned with the 6-column layer ruler
  const progressFraction = getLayerProgressFraction(totalFeet);

  return (
    <div className="w-full space-y-2">
      <div
        className={`relative w-full overflow-hidden border-2 border-[#1A1612] ${
          compact ? "h-32" : "h-40"
        } transition-colors duration-500`}
        style={{ backgroundColor: theme.wallBg }}
        aria-label={`Tunnel depth: ${totalFeet} ft, Layer: ${layerName}`}
      >
        {/* Top surface grass/crust rim if in Topsoil */}
        {totalFeet < 40 && (
          <div
            className="absolute inset-x-0 top-0 h-2.5 bg-[#4A5D23] border-b-2 border-[#2A1B10]"
            aria-hidden="true"
          />
        )}

        {/* Left Soil Wall with pixel strata & embedded artifact */}
        <div
          className="absolute inset-y-0 left-0 w-1/4 border-r-2 border-[#1A1612] flex flex-col justify-between p-2"
          style={{ backgroundColor: theme.wallBg }}
          aria-hidden="true"
        >
          <div
            className="w-full h-full relative transition-transform duration-500"
            style={{ transform: `translateY(-${strataShift}px)` }}
          >
            <div
              className="w-3 h-2 mb-3 opacity-60"
              style={{ backgroundColor: theme.stoneAccent }}
            />
            <div className="my-auto flex items-center justify-center opacity-85">
              <PixelArtifact kind={leftArtifact.kind} />
            </div>
            <div
              className="w-4 h-2 mt-4 ml-auto opacity-60"
              style={{ backgroundColor: theme.stoneAccent }}
            />
          </div>
        </div>

        {/* Center Tunnel Shaft */}
        <div
          className="absolute inset-y-0 left-1/4 right-1/4 flex flex-col items-center justify-between py-2.5 px-2"
          style={{ backgroundColor: theme.shaftBg }}
        >
          {/* Faint metal-door vault texture when in The Vault / Eyes Only */}
          {theme.isVault && (
            <div
              className="pointer-events-none absolute inset-2 border border-[#363840] opacity-35 flex flex-col justify-between p-1.5"
              aria-hidden="true"
            >
              <div className="flex justify-between">
                <span className="w-1.5 h-1.5 bg-[#7E8287]" />
                <span className="w-1.5 h-1.5 bg-[#7E8287]" />
              </div>
              <div className="mx-auto w-6 h-6 border-2 border-[#7E8287]" />
              <div className="flex justify-between">
                <span className="w-1.5 h-1.5 bg-[#7E8287]" />
                <span className="w-1.5 h-1.5 bg-[#7E8287]" />
              </div>
            </div>
          )}

          {/* Top depth & layer readout */}
          <div className="z-10 flex items-center justify-center gap-1 text-[8px] sm:text-[10px] font-pixel tracking-tight text-[#F4EBD9] tabular-nums whitespace-nowrap">
            <span>{totalFeet} FT</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#E6B85C]">{layerName.toUpperCase()}</span>
          </div>

          {/* Pixel Rabbit in the shaft */}
          <div
            className={`z-10 transition-transform duration-500 ${
              pose === "falling" ? "translate-y-2" : "translate-y-0"
            }`}
          >
            <Rabbit
              pose={pose}
              size={compact ? 52 : 60}
              showDirtBurst={showDirtBurst}
            />
          </div>

          {/* Shaft floor ledge */}
          <div
            className="z-10 w-4/5 h-1.5 border border-[#1A1612]"
            style={{ backgroundColor: theme.stoneAccent }}
            aria-hidden="true"
          />
        </div>

        {/* Right Soil Wall with pixel strata & embedded artifact */}
        <div
          className="absolute inset-y-0 right-0 w-1/4 border-l-2 border-[#1A1612] flex flex-col justify-between p-2"
          style={{ backgroundColor: theme.wallBg }}
          aria-hidden="true"
        >
          <div
            className="w-full h-full relative transition-transform duration-500"
            style={{ transform: `translateY(-${strataShift}px)` }}
          >
            <div
              className="w-4 h-2 mb-4 ml-auto opacity-60"
              style={{ backgroundColor: theme.stoneAccent }}
            />
            <div className="my-auto flex items-center justify-center opacity-85">
              <PixelArtifact kind={rightArtifact.kind} />
            </div>
            <div
              className="w-3 h-2 mt-3 opacity-60"
              style={{ backgroundColor: theme.stoneAccent }}
            />
          </div>
        </div>
      </div>

      {/* Depth Strata Ruler Bar (fits cleanly at 375px with zero ellipsis) */}
      <div
        className="border-2 border-[#1A1612] bg-[#2B1C12] p-1.5 sm:p-2 text-[#D4C5A9]"
        aria-label="Depth layer progression"
      >
        <div className="relative h-2.5 w-full border border-[#1A1612] bg-[#1A1612] overflow-hidden mb-1.5">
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
                className={`flex flex-col items-center justify-between px-0.5 py-1 ${
                  isActive
                    ? "bg-[#C0392B] text-[#F4EBD9] font-bold"
                    : isReached
                    ? "text-[#E6B85C] font-semibold"
                    : "text-[#8B6F4E]"
                }`}
              >
                <div className="text-[9px] sm:text-[10px] leading-[1.15] break-normal">
                  {l.name}
                </div>
                <div className="text-[8px] sm:text-[9px] opacity-80 mt-0.5">
                  {l.minFeet}ft
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
