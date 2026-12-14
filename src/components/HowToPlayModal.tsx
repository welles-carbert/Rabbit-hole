import React from "react";
import { PROMPT_TIMER_SECONDS, ROUND_SIZE } from "../config";
import { DEPTH_LAYERS } from "../lib/scoring";

interface HowToPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({
  isOpen,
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

        {/* 3 short steps */}
        <ol className="space-y-2.5 text-sm leading-snug mb-5 list-decimal list-inside font-medium">
          <li>
            <strong>Read the daily file:</strong> Each round has {ROUND_SIZE}{" "}
            prompts asking you to &ldquo;Name a ___&rdquo; in{" "}
            {PROMPT_TIMER_SECONDS} seconds each.
          </li>
          <li>
            <strong>Dig deeper with niche answers:</strong> Any right answer
            counts, but rarer answers drop your rabbit much further down the
            shaft.
          </li>
          <li>
            <strong>Collect the receipts:</strong> Every answer comes with a
            verified fact and source link. Reach the deepest layer you can.
          </li>
        </ol>

        {/* Tier / Feet table */}
        <div className="mb-5">
          <h3 className="font-pixel text-[11px] text-[#5C3D24] mb-2 uppercase">
            Answer Tiers &amp; Depth
          </h3>
          <table className="w-full border-2 border-[#1A1612] text-left text-xs tabular-nums">
            <thead className="bg-[#D4C5A9] border-b-2 border-[#1A1612]">
              <tr>
                <th className="py-1.5 px-2.5 font-bold">Tier</th>
                <th className="py-1.5 px-2.5 font-bold text-right">
                  Feet Dropped
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D4C5A9] bg-[#FFFDF9]">
              <tr>
                <td className="py-1.5 px-2.5 font-semibold">Common</td>
                <td className="py-1.5 px-2.5 text-right font-pixel text-[10px]">
                  +10 ft
                </td>
              </tr>
              <tr>
                <td className="py-1.5 px-2.5 font-semibold">Uncommon</td>
                <td className="py-1.5 px-2.5 text-right font-pixel text-[10px]">
                  +25 ft
                </td>
              </tr>
              <tr>
                <td className="py-1.5 px-2.5 font-semibold text-[#C0392B]">
                  Rare
                </td>
                <td className="py-1.5 px-2.5 text-right font-pixel text-[10px]">
                  +50 ft
                </td>
              </tr>
              <tr>
                <td className="py-1.5 px-2.5 font-bold">Deep</td>
                <td className="py-1.5 px-2.5 text-right font-pixel text-[10px]">
                  +100 ft
                </td>
              </tr>
              <tr>
                <td className="py-1.5 px-2.5 text-[#5C3D24]">Miss / Skip</td>
                <td className="py-1.5 px-2.5 text-right font-pixel text-[10px]">
                  0 ft
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Depth Layer list */}
        <div className="mb-5">
          <h3 className="font-pixel text-[11px] text-[#5C3D24] mb-2 uppercase">
            Depth Layers
          </h3>
          <div className="grid grid-cols-2 gap-1.5 text-xs tabular-nums">
            {DEPTH_LAYERS.map((layer) => (
              <div
                key={layer.name}
                className="border border-[#1A1612] bg-[#E8DCC4] px-2.5 py-1.5 flex items-center justify-between"
              >
                <span className="font-bold">{layer.name}</span>
                <span className="text-[11px] text-[#5C3D24]">
                  {layer.maxFeet !== null
                    ? `${layer.minFeet}–${layer.maxFeet} ft`
                    : `${layer.minFeet}+ ft`}
                </span>
              </div>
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
