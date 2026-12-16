import React from "react";
import { PROMPT_DURATION_SECONDS, ROUND_SIZE } from "../config";
import { DEPTH_LAYERS } from "../lib/scoring";

interface HowToPlayModalProps {
  isOpen: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({
  isOpen,
  muted,
  onToggleMute,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="how-to-play-title"
    >
      <div className="w-full max-w-[440px] border-2 border-[#1A1612] bg-[#F4EBD9] p-5 text-[#1A1612] shadow-[6px_6px_0px_#1A1612] my-auto">
        <div className="flex items-center justify-between border-b-2 border-[#1A1612] pb-3 mb-4">
          <h2
            id="how-to-play-title"
            className="font-pixel text-sm text-[#1A1612]"
          >
            How to Play
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close How to Play"
            className="min-h-[44px] min-w-[44px] border-2 border-[#1A1612] bg-[#D4C5A9] font-pixel text-xs text-[#1A1612] hover:bg-[#C5B393] cursor-pointer"
          >
            X
          </button>
        </div>

        {/* 4 short lines explaining Daily Dig rules */}
        <ol className="space-y-2 text-sm leading-snug mb-4 list-decimal list-inside font-medium">
          <li>
            {ROUND_SIZE} rabbit-hole prompts a day, ordered easier to harder.
          </li>
          <li>
            You get {PROMPT_DURATION_SECONDS} seconds and unlimited guesses —
            your first real answer locks in.
          </li>
          <li>
            Rarer answers drop your rabbit deeper, and hidden Gems pay +100 ft.
          </li>
          <li>
            Every answer comes from Wikipedia and Wikidata, ranked by how widely
            it&apos;s covered.
          </li>
        </ol>

        {/* Sound toggle lives inside How to play modal */}
        <div className="mb-4 flex items-center justify-between border-2 border-[#1A1612] bg-[#E8DCC4] px-3 py-2">
          <span className="text-xs font-bold text-[#1A1612]">Sound</span>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? "Turn sound on" : "Turn sound off"}
            aria-pressed={!muted}
            className="min-h-[38px] border-2 border-[#1A1612] bg-[#362213] px-3 py-1 font-pixel text-[9px] text-[#F4EBD9] hover:bg-[#442C1A] cursor-pointer whitespace-nowrap"
          >
            {muted ? "SOUND: OFF" : "SOUND: ON"}
          </button>
        </div>

        {/* Tier / Feet table */}
        <div className="mb-4">
          <h3 className="font-pixel text-[10px] text-[#5C3D24] mb-1.5 uppercase">
            Answer Tiers &amp; Depth
          </h3>
          <div className="grid grid-cols-2 gap-1.5 text-xs tabular-nums">
            <div className="border border-[#1A1612] bg-[#FFFDF9] px-2.5 py-1.5 flex justify-between">
              <span className="font-semibold">Common</span>
              <span className="font-pixel text-[9px]">+10 ft</span>
            </div>
            <div className="border border-[#1A1612] bg-[#FFFDF9] px-2.5 py-1.5 flex justify-between">
              <span className="font-semibold">Uncommon</span>
              <span className="font-pixel text-[9px]">+25 ft</span>
            </div>
            <div className="border border-[#1A1612] bg-[#FFFDF9] px-2.5 py-1.5 flex justify-between">
              <span className="font-semibold text-[#C0392B]">Rare</span>
              <span className="font-pixel text-[9px]">+50 ft</span>
            </div>
            <div className="border border-[#1A1612] bg-[#FFFDF9] px-2.5 py-1.5 flex justify-between">
              <span className="font-bold">Deep</span>
              <span className="font-pixel text-[9px]">+85 ft</span>
            </div>
            <div className="col-span-2 border border-[#1B4F72] bg-[#EAF2F8] px-2.5 py-1.5 flex justify-between text-[#154360]">
              <span className="font-bold">💎 Gem (hand-picked classic)</span>
              <span className="font-pixel text-[9px]">+100 ft</span>
            </div>
          </div>
        </div>

        {/* 6 Depth Layers */}
        <div className="mb-5">
          <h3 className="font-pixel text-[10px] text-[#5C3D24] mb-1.5 uppercase">
            6 Depth Layers
          </h3>
          <div className="flex flex-wrap gap-1.5 text-xs">
            {DEPTH_LAYERS.map((layer) => (
              <span
                key={layer.name}
                className="border border-[#1A1612] bg-[#E8DCC4] px-2 py-1 font-bold"
              >
                {layer.name}
              </span>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[44px] border-2 border-[#1A1612] bg-[#C0392B] px-4 py-2.5 font-pixel text-xs text-[#F4EBD9] shadow-[3px_3px_0px_#1A1612] hover:bg-[#A52F23] cursor-pointer whitespace-nowrap"
        >
          Got it
        </button>
      </div>
    </div>
  );
};
