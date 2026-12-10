import React from "react";
import { TIER_LABELS } from "../lib/scoring";
import { Answer } from "../types/content";

interface ReceiptCardProps {
  answer: Answer;
  headingPrefix?: string;
  animateStamp?: boolean;
}

/**
 * Styled as an index card (#F4EBD9 cream paper, ink black text)
 * with a small red "VERIFIED RECEIPT" stamp (#C0392B) in the corner.
 */
export const ReceiptCard: React.FC<ReceiptCardProps> = ({
  answer,
  headingPrefix,
  animateStamp = true,
}) => {
  return (
    <div className="relative w-full border-2 border-[#1A1612] bg-[#F4EBD9] p-4 text-[#1A1612] shadow-[4px_4px_0px_#1A1612]">
      {/* Red index-card ruling line */}
      <div
        className="border-b-2 border-[#C0392B]/40 pb-2 mb-3 flex items-start justify-between gap-2"
      >
        <div>
          {headingPrefix && (
            <div className="text-xs font-semibold text-[#5C3D24] mb-0.5">
              {headingPrefix}
            </div>
          )}
          <h3 className="text-lg font-bold leading-snug text-[#1A1612]">
            {answer.text}
          </h3>
          <div className="text-xs text-[#5C3D24] mt-0.5">
            <span>{TIER_LABELS[answer.tier]} tier</span>
          </div>
        </div>

        {/* Red VERIFIED RECEIPT stamp */}
        <div
          className={`shrink-0 border-2 border-[#C0392B] px-2 py-1 text-[9px] font-pixel tracking-wider text-[#C0392B] uppercase select-none ${
            animateStamp ? "animate-stamp-slam" : "-rotate-6"
          }`}
        >
          VERIFIED RECEIPT
        </div>
      </div>

      {/* Ruled fact text */}
      <p className="text-sm leading-relaxed text-[#1A1612] mb-3">
        {answer.fact}
      </p>

      <div className="flex items-center justify-end border-t border-[#D4C5A9] pt-2">
        <a
          href={answer.source}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-bold text-[#96281B] underline hover:text-[#1A1612] min-h-[32px] px-1"
        >
          Source ↗
        </a>
      </div>
    </div>
  );
};
