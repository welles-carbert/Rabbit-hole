import React from "react";

export type RabbitPose = "idle" | "falling" | "landed";

interface RabbitProps {
  pose?: RabbitPose;
  size?: number;
  showDirtBurst?: boolean;
}

export const Rabbit: React.FC<RabbitProps> = ({
  pose = "idle",
  size = 48,
  showDirtBurst = false,
}) => {
  return (
    <div
      className={`relative inline-flex items-center justify-center ${
        pose === "landed" ? "animate-thud" : ""
      }`}
      style={{ width: size, height: size }}
    >
      {showDirtBurst && (
        <svg
          viewBox="0 0 24 24"
          width={size + 14}
          height={size + 14}
          shapeRendering="crispEdges"
          className="pointer-events-none absolute -inset-1.5"
          aria-hidden="true"
        >
          <rect x={1} y={14} width={2} height={2} fill="#E6B85C" />
          <rect x={4} y={18} width={2} height={2} fill="#C0392B" />
          <rect x={21} y={14} width={2} height={2} fill="#E6B85C" />
          <rect x={18} y={18} width={2} height={2} fill="#C0392B" />
          <rect x={2} y={8} width={2} height={2} fill="#D4C5A9" />
          <rect x={20} y={8} width={2} height={2} fill="#D4C5A9" />
        </svg>
      )}
      <svg
        viewBox="0 0 16 16"
        width={size}
        height={size}
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        {/* Ears */}
        <rect
          x={4}
          y={pose === "falling" ? 0 : 1}
          width={2}
          height={5}
          fill="#F4EBD9"
        />
        <rect
          x={5}
          y={pose === "falling" ? 1 : 2}
          width={1}
          height={3}
          fill="#E8A5A5"
        />
        <rect
          x={10}
          y={pose === "falling" ? 0 : 1}
          width={2}
          height={5}
          fill="#F4EBD9"
        />
        <rect
          x={10}
          y={pose === "falling" ? 1 : 2}
          width={1}
          height={3}
          fill="#E8A5A5"
        />
        {/* Head */}
        <rect x={3} y={5} width={10} height={6} fill="#F4EBD9" />
        <rect x={4} y={4} width={8} height={1} fill="#F4EBD9" />
        {/* Eyes */}
        <rect x={5} y={7} width={2} height={2} fill="#1A1612" />
        <rect x={9} y={7} width={2} height={2} fill="#1A1612" />
        <rect x={5} y={7} width={1} height={1} fill="#FFFDF9" />
        <rect x={9} y={7} width={1} height={1} fill="#FFFDF9" />
        {/* Nose */}
        <rect x={7} y={9} width={2} height={1} fill="#C0392B" />
        {/* Body */}
        <rect x={4} y={11} width={8} height={4} fill="#E8DCC4" />
        <rect x={5} y={11} width={6} height={3} fill="#F4EBD9" />
        {/* Paws */}
        <rect
          x={pose === "falling" ? 2 : 3}
          y={pose === "falling" ? 10 : 12}
          width={2}
          height={2}
          fill="#F4EBD9"
        />
        <rect
          x={pose === "falling" ? 12 : 11}
          y={pose === "falling" ? 10 : 12}
          width={2}
          height={2}
          fill="#F4EBD9"
        />
        {/* Feet */}
        <rect x={4} y={14} width={3} height={2} fill="#D4C5A9" />
        <rect x={9} y={14} width={3} height={2} fill="#D4C5A9" />
      </svg>
    </div>
  );
};
