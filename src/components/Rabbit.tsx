import React from "react";

export type RabbitPose = "idle" | "falling" | "landed";

interface RabbitProps {
  pose?: RabbitPose;
  size?: number;
  className?: string;
  showDirtBurst?: boolean;
}

/**
 * Original 16x16 SVG pixel grid rabbit:
 * White/cream rabbit (#F7F1E3) with inner ear shading (#D9B8A3),
 * dark outline/shadow (#3A2718), and a dark eye (#1A1612).
 * 3 distinct frames: idle, falling (ears straight up, body stretched), landed (crouched thud).
 */
const FRAMES: Record<RabbitPose, string[]> = {
  idle: [
    "................",
    ".....OO..OO.....",
    "....OWWOOWWO....",
    "....OWPOOWPO....",
    "....OWPOOWPO....",
    "....OWWOOWWO....",
    ".....OOOOOO.....",
    "....OWWWWWWO....",
    "...OWWWWWWEYO...",
    "...OWWWWWWWWO...",
    "....OOOOOOOO....",
    "...OWWWWWWWWO...",
    "..OOOWWWWWWWWO..",
    "..OWOWWWWWWWWO..",
    "...OOWWWWWWOO...",
    "....OOOOOOOO....",
  ],
  falling: [
    "....OO....OO....",
    "...OWWO..OWWO...",
    "...OWPO..OWPO...",
    "...OWPO..OWPO...",
    "...OWWO..OWWO...",
    "....OWO..OWO....",
    "....OOOOOOOO....",
    "...OWWWWWWWWO...",
    "...OWWWWWWEYO...",
    "....OWWWWWWO....",
    "....OWWWWWWO....",
    "...OWWWWWWWWO...",
    "...OWWO..OWWO...",
    "...OOO....OOO...",
    "................",
    "................",
  ],
  landed: [
    "................",
    "................",
    "................",
    "...OOOO..OOOO...",
    "..OWWWOOOWWWO...",
    "..OWPPO..OWPPO..",
    "...OOOO..OOOO...",
    "...OWWWWWWWWO...",
    "..OWWWWWWWEYOO..",
    "..OWWWWWWWWWWO..",
    ".OOOWWWWWWWWWOO.",
    ".OWOWWWWWWWWWWO.",
    ".OOWWWWWWWWWWWOO",
    "..OOOOOOOOOOOOO.",
    "................",
    "................",
  ],
};

const PALETTE: Record<string, string> = {
  O: "#2A1B10", // Dark earth-ink outline
  W: "#F7F1E3", // Cream/white fur
  P: "#D8A994", // Warm inner ear
  E: "#1A1612", // Dark eye
  Y: "#FFFFFF", // Eye glint / cheek
};

const DIRT_PARTICLES = [
  { dx: "-26px", dy: "-18px", color: "#8B5A2B" },
  { dx: "-16px", dy: "-28px", color: "#A06B3B" },
  { dx: "-8px", dy: "-14px", color: "#5C3D24" },
  { dx: "12px", dy: "-24px", color: "#8B5A2B" },
  { dx: "22px", dy: "-16px", color: "#D4C5A9" },
  { dx: "28px", dy: "-8px", color: "#5C3D24" },
];

export const Rabbit: React.FC<RabbitProps> = ({
  pose = "idle",
  size = 64,
  className = "",
  showDirtBurst = false,
}) => {
  const grid = FRAMES[pose];

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${
        pose === "landed" ? "animate-rabbit-thud" : ""
      } ${className}`}
      style={{ width: size, height: size }}
    >
      {showDirtBurst && (
        <div
          className="pointer-events-none absolute inset-0 flex items-end justify-center"
          aria-hidden="true"
        >
          {DIRT_PARTICLES.map((p, idx) => (
            <span
              key={idx}
              className="animate-dirt-particle absolute bottom-1 h-2 w-2"
              style={
                {
                  backgroundColor: p.color,
                  "--dx": p.dx,
                  "--dy": p.dy,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}
      <svg
        viewBox="0 0 16 16"
        width={size}
        height={size}
        shapeRendering="crispEdges"
        role="img"
        aria-label={`Pixel rabbit (${pose})`}
      >
        {grid.map((row, y) =>
          row.split("").map((cell, x) => {
            const fill = PALETTE[cell];
            if (!fill) return null;
            return (
              <rect
                key={`${x}-${y}`}
                x={x}
                y={y}
                width={1}
                height={1}
                fill={fill}
              />
            );
          })
        )}
      </svg>
    </div>
  );
};
