import React, { useMemo, useState } from "react";
import { ROUND_SIZE } from "../config";
import {
  getCommonHintAnswer,
  getDeepestAnswersForReveal,
  TIER_FEET,
  TIER_LABELS,
} from "../lib/scoring";
import { Answer, Prompt, PromptResult, Tier } from "../types/content";
import { ReceiptCard } from "./ReceiptCard";

interface RevealProps {
  prompt: Prompt;
  promptIndex: number;
  result: PromptResult;
  onNext: () => void;
}

const TIER_ORDER: Tier[] = ["common", "uncommon", "rare", "deep"];

const TIER_DESCRIPTIONS: Record<Tier, string> = {
  common: "Basic / surface level",
  uncommon: "Medium / solid recall",
  rare: "Rare / niche history",
  deep: "Deep cut / down the rabbit hole",
};

const TIER_BADGE_COLORS: Record<Tier | "miss", string> = {
  common: "bg-[#6E492D] text-[#F4EBD9]",
  uncommon: "bg-[#B8860B] text-[#1A1612]",
  rare: "bg-[#C0392B] text-[#F4EBD9]",
  deep: "bg-[#1A1612] text-[#F4EBD9]",
  miss: "bg-[#7A6B58] text-[#F4EBD9]",
};

export const Reveal: React.FC<RevealProps> = ({
  prompt,
  promptIndex,
  result,
  onNext,
}) => {
  const [expandedDeepAnswer, setExpandedDeepAnswer] = useState<Answer | null>(
    null
  );

  const deepestAnswers = getDeepestAnswersForReveal(
    prompt.answers,
    result.matchedAnswer
  );
  const hintAnswer =
    result.matchedAnswer === null ? getCommonHintAnswer(prompt.answers) : null;

  const answersByTier = useMemo(() => {
    const grouped: Record<Tier, Answer[]> = {
      common: [],
      uncommon: [],
      rare: [],
      deep: [],
    };
    for (const ans of prompt.answers) {
      grouped[ans.tier].push(ans);
    }
    return grouped;
  }, [prompt.answers]);

  const isLastPrompt = promptIndex + 1 >= ROUND_SIZE;

  return (
    <div className="w-full space-y-4">
      {/* Outcome Banner: Tier badge + feet earned */}
      <div className="flex items-center justify-between border-2 border-[#1A1612] bg-[#362213] px-4 py-3 shadow-[4px_4px_0px_#1A1612]">
        <div className="flex items-center gap-2.5">
          {result.matchedAnswer ? (
            <span
              className={`border-2 border-[#1A1612] px-2.5 py-1 font-pixel text-[11px] uppercase ${
                TIER_BADGE_COLORS[result.tier]
              }`}
            >
              {TIER_LABELS[result.tier]}
            </span>
          ) : (
            <span className="font-bold text-sm text-[#F4EBD9]">
              Not in the files yet
            </span>
          )}
        </div>

        <span className="font-pixel text-sm text-[#E6B85C] tabular-nums">
          +{result.feet} ft
        </span>
      </div>

      {/* Primary Receipt Card (either player's matched answer OR common hint answer on miss) */}
      {result.matchedAnswer ? (
        <ReceiptCard answer={result.matchedAnswer} animateStamp={true} />
      ) : (
        hintAnswer && (
          <ReceiptCard
            answer={hintAnswer}
            headingPrefix="Hint — a common answer in the files:"
            animateStamp={true}
          />
        )
      )}

      {/* 4-Tier Dossier Breakdown Board: shows where the choice falls across all 4 tiers */}
      <div
        className="border-2 border-[#1A1612] bg-[#F4EBD9] p-3.5 text-[#1A1612] shadow-[4px_4px_0px_#1A1612]"
        aria-label="4-Tier Dossier Breakdown"
      >
        <div className="font-pixel text-[10px] text-[#5C3D24] uppercase mb-2.5">
          4-Tier Dossier Breakdown
        </div>
        <div className="space-y-2">
          {TIER_ORDER.map((t) => {
            const isPlayerTier = result.tier === t;
            const list = answersByTier[t];
            return (
              <div
                key={t}
                className={`border-2 p-2.5 transition-colors ${
                  isPlayerTier
                    ? "border-[#C0392B] bg-[#F9E4E1]"
                    : "border-[#1A1612] bg-[#E8DCC4]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`border border-[#1A1612] px-1.5 py-0.5 font-pixel text-[9px] uppercase ${TIER_BADGE_COLORS[t]}`}
                    >
                      {TIER_LABELS[t]}
                    </span>
                    <span className="text-[11px] font-semibold text-[#5C3D24]">
                      {TIER_DESCRIPTIONS[t]}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {isPlayerTier && (
                      <span className="font-pixel text-[8px] text-[#C0392B] uppercase">
                        YOUR PICK
                      </span>
                    )}
                    <span className="font-pixel text-[10px] text-[#1A1612] tabular-nums">
                      +{TIER_FEET[t]} ft
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {list.map((a) => {
                    const isPicked =
                      result.matchedAnswer?.text.toLowerCase() ===
                      a.text.toLowerCase();
                    const isInspected =
                      expandedDeepAnswer?.text.toLowerCase() ===
                      a.text.toLowerCase();
                    return (
                      <button
                        key={a.text}
                        type="button"
                        onClick={() =>
                          setExpandedDeepAnswer(isInspected ? null : a)
                        }
                        className={`border border-[#1A1612] px-2 py-1 text-xs font-bold transition-colors cursor-pointer ${
                          isPicked
                            ? "bg-[#C0392B] text-[#F4EBD9]"
                            : isInspected
                            ? "bg-[#362213] text-[#E6B85C]"
                            : "bg-[#FFFDF9] text-[#1A1612] hover:bg-[#D4C5A9]"
                        }`}
                      >
                        {a.text}
                        {isPicked ? " ★" : ""}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Deepest answers in the files (up to 3 deep/rare answers, tappable chips) */}
      {deepestAnswers.length > 0 && (
        <div className="border-2 border-[#1A1612] bg-[#2B1C12] p-3.5 text-[#F4EBD9]">
          <div className="text-xs font-semibold text-[#D4C5A9] mb-2.5">
            Deepest answers in the files (tap to inspect receipt):
          </div>
          <div className="flex flex-wrap gap-2">
            {deepestAnswers.map((ans) => {
              const isSelected = expandedDeepAnswer?.text === ans.text;
              return (
                <button
                  key={ans.text}
                  type="button"
                  onClick={() =>
                    setExpandedDeepAnswer(isSelected ? null : ans)
                  }
                  aria-expanded={isSelected}
                  className={`min-h-[40px] border-2 border-[#1A1612] px-3 py-1.5 text-left text-xs font-bold transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#C0392B] text-[#F4EBD9]"
                      : "bg-[#F4EBD9] text-[#1A1612] hover:bg-[#E5D3B3]"
                  }`}
                >
                  <span>{ans.text}</span>
                  <span className="ml-1.5 font-pixel text-[9px] uppercase opacity-80">
                    ({TIER_LABELS[ans.tier]})
                  </span>
                </button>
              );
            })}
          </div>

          {expandedDeepAnswer && (
            <div className="mt-3">
              <ReceiptCard
                answer={expandedDeepAnswer}
                headingPrefix="From the files:"
                animateStamp={false}
              />
            </div>
          )}
        </div>
      )}

      {/* Next Button */}
      <button
        type="button"
        onClick={onNext}
        className="w-full min-h-[48px] border-2 border-[#1A1612] bg-[#C0392B] px-6 py-3 font-pixel text-xs text-[#F4EBD9] shadow-[4px_4px_0px_#1A1612] hover:bg-[#A52F23] active:translate-y-0.5 cursor-pointer whitespace-nowrap"
      >
        {isLastPrompt ? "See Final Depth" : "Next"}
      </button>
    </div>
  );
};
