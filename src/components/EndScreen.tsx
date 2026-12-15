import React, { useState } from "react";
import { buildShareText, copyTextToClipboard } from "../lib/share";
import { getAverageFeet } from "../lib/storage";
import {
  HoleData,
  HoleIndexEntry,
  HoleRunResult,
  PlayerStats,
  Tier,
} from "../types/content";
import { AdSlot } from "./AdSlot";
import { Tunnel } from "./Tunnel";

interface PastHoleItem {
  holeNumber: number;
  entry: HoleIndexEntry;
}

interface EndScreenProps {
  result: HoleRunResult;
  holeData: HoleData;
  stats: PlayerStats;
  pastHoles: PastHoleItem[];
  isPracticeRun: boolean;
  onReplayHole: () => void;
  onPlayPastHole: (holeNumber: number, entry: HoleIndexEntry) => void;
  onBackToDaily?: () => void;
}

const TIER_ORDER: { tier: Tier; label: string }[] = [
  { tier: "common", label: "Common" },
  { tier: "uncommon", label: "Uncommon" },
  { tier: "rare", label: "Rare" },
  { tier: "deep", label: "Deep" },
];

const TIER_PILL: Record<Tier | "miss", string> = {
  common: "bg-[#8B6F4E] text-[#F4EBD9]",
  uncommon: "bg-[#D9A441] text-[#1A1612]",
  rare: "bg-[#C0392B] text-[#F4EBD9]",
  deep: "bg-[#1A1612] text-[#E6B85C]",
  miss: "bg-[#D4C5A9] text-[#5C3D24]",
};

export const EndScreen: React.FC<EndScreenProps> = ({
  result,
  holeData,
  stats,
  pastHoles,
  isPracticeRun,
  onReplayHole,
  onPlayPastHole,
  onBackToDaily,
}) => {
  const [copied, setCopied] = useState(false);
  const [openRows, setOpenRows] = useState<Record<number, boolean>>({});

  const shareText = buildShareText(result);
  const averageFeet = getAverageFeet(stats);

  const handleShare = async () => {
    const ok = await copyTextToClipboard(shareText);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  const toggleAllAnswers = (idx: number) => {
    setOpenRows((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="w-full space-y-5">
      {/* Main summary card */}
      <section className="border-2 border-[#1A1612] bg-[#F4EBD9] p-4 sm:p-5 text-[#1A1612] shadow-[4px_4px_0px_#1A1612]">
        {isPracticeRun && (
          <div className="mb-3 flex items-center justify-between gap-2 border border-[#5C3D24] bg-[#E8DCC4] px-2.5 py-1.5 text-xs font-bold text-[#5C3D24]">
            <span>Practice run (does not affect streak)</span>
            {onBackToDaily && (
              <button
                type="button"
                onClick={onBackToDaily}
                className="underline text-[#96281B] hover:text-[#1A1612] cursor-pointer whitespace-nowrap"
              >
                Today&apos;s hole
              </button>
            )}
          </div>
        )}

        <h1 className="text-center font-pixel text-xs sm:text-sm leading-relaxed text-[#1A1612] mb-3 tabular-nums">
          Hole #{result.holeNumber} · {result.theme} · {result.totalFeet} ft
        </h1>

        {/* 5-level bar with rabbit's final level */}
        <div className="mb-4">
          <Tunnel totalFeet={result.totalFeet} pose="idle" compact />
        </div>

        {/* Share button + Replay small text link */}
        <button
          type="button"
          onClick={handleShare}
          className="w-full min-h-[48px] border-2 border-[#1A1612] bg-[#C0392B] px-5 py-3 font-pixel text-xs text-[#F4EBD9] shadow-[3px_3px_0px_#1A1612] hover:bg-[#A52F23] active:translate-y-0.5 cursor-pointer"
        >
          {copied ? "Copied to clipboard!" : "Share"}
        </button>

        <div className="mt-2.5 text-center">
          <button
            type="button"
            onClick={onReplayHole}
            className="py-1.5 px-2 text-xs font-semibold text-[#5C3D24] underline hover:text-[#1A1612] cursor-pointer"
          >
            Replay this hole
          </button>
        </div>
      </section>

      {/* Level Log with collapsible All Answers plain-text list */}
      <section className="border-2 border-[#1A1612] bg-[#F4EBD9] p-4 text-[#1A1612] shadow-[4px_4px_0px_#1A1612]">
        <h2 className="font-pixel text-[11px] text-[#5C3D24] uppercase mb-3">
          Dig Log
        </h2>

        <div className="divide-y divide-[#D4C5A9]">
          {result.results.map((entry, idx) => {
            const levelDef = holeData.levels[idx];
            const isOpen = Boolean(openRows[idx]);

            return (
              <div key={`${entry.level}-${idx}`} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-[#5C3D24]">
                      {entry.level}
                    </div>
                    <div className="text-xs text-[#3B2E22] leading-snug">
                      {entry.prompt}
                    </div>
                    <div className="mt-1 text-sm font-extrabold text-[#1A1612]">
                      {entry.matchedAnswer
                        ? entry.matchedAnswer.name
                        : entry.outOfTries
                        ? "Missed"
                        : "Gave up"}
                    </div>
                  </div>

                  <div className="shrink-0 flex flex-col items-end gap-1">
                    <span
                      className={`border border-[#1A1612] px-1.5 py-0.5 font-pixel text-[9px] uppercase ${TIER_PILL[entry.tier]}`}
                    >
                      {entry.tier}
                    </span>
                    <span className="font-pixel text-[10px] text-[#1A1612] tabular-nums">
                      {entry.feet > 0 ? `+${entry.feet} ft` : "0 ft"}
                    </span>
                  </div>
                </div>

                {levelDef && (
                  <div className="mt-2">
                    <button
                      type="button"
                      onClick={() => toggleAllAnswers(idx)}
                      aria-expanded={isOpen}
                      className="text-xs font-bold text-[#96281B] underline hover:text-[#1A1612] cursor-pointer"
                    >
                      {isOpen
                        ? "Hide all answers"
                        : `All answers (${levelDef.answers.length})`}
                    </button>

                    {isOpen && (
                      <div className="mt-2 border border-[#D4C5A9] bg-[#FFFDF9] p-2.5 space-y-2 text-xs leading-relaxed text-[#1A1612]">
                        {TIER_ORDER.map(({ tier, label }) => {
                          const list = levelDef.answers.filter(
                            (a) => a.tier === tier
                          );
                          if (list.length === 0) return null;
                          return (
                            <p key={tier}>
                              <span className="font-bold">{label}:</span>{" "}
                              {list.map((a) => a.name).join(", ")}
                            </p>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Stats */}
      <section className="border-2 border-[#1A1612] bg-[#F4EBD9] p-4 text-[#1A1612] shadow-[4px_4px_0px_#1A1612]">
        <h2 className="font-pixel text-[11px] text-[#5C3D24] uppercase mb-3">
          Your Stats
        </h2>
        <div className="grid grid-cols-5 gap-1.5 text-center tabular-nums">
          <div className="border border-[#1A1612] bg-[#E8DCC4] p-2">
            <div className="font-pixel text-xs text-[#1A1612]">
              {stats.currentStreak}
            </div>
            <div className="text-[10px] font-bold text-[#5C3D24] mt-1">
              Streak
            </div>
          </div>
          <div className="border border-[#1A1612] bg-[#E8DCC4] p-2">
            <div className="font-pixel text-xs text-[#1A1612]">
              {stats.bestStreak}
            </div>
            <div className="text-[10px] font-bold text-[#5C3D24] mt-1">
              Best
            </div>
          </div>
          <div className="border border-[#1A1612] bg-[#E8DCC4] p-2">
            <div className="font-pixel text-xs text-[#1A1612]">
              {stats.holesPlayed}
            </div>
            <div className="text-[10px] font-bold text-[#5C3D24] mt-1">
              Holes
            </div>
          </div>
          <div className="border border-[#1A1612] bg-[#E8DCC4] p-2">
            <div className="font-pixel text-xs text-[#1A1612]">
              {stats.deepestDigEver}
            </div>
            <div className="text-[10px] font-bold text-[#5C3D24] mt-1">
              Deepest
            </div>
          </div>
          <div className="border border-[#1A1612] bg-[#E8DCC4] p-2">
            <div className="font-pixel text-xs text-[#1A1612]">
              {averageFeet}
            </div>
            <div className="text-[10px] font-bold text-[#5C3D24] mt-1">
              Avg ft
            </div>
          </div>
        </div>
      </section>

      {/* Past holes archive (practice, no streak) */}
      <section className="border-2 border-[#1A1612] bg-[#F4EBD9] p-4 text-[#1A1612] shadow-[4px_4px_0px_#1A1612]">
        <h2 className="font-pixel text-[11px] text-[#5C3D24] uppercase mb-1.5">
          Past Holes
        </h2>
        <p className="text-xs text-[#5C3D24] mb-3">
          Play earlier holes for practice (no streak).
        </p>

        {pastHoles.length === 0 ? (
          <p className="text-xs text-[#5C3D24] italic">
            Earlier holes will appear here starting tomorrow.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-2 max-h-60 overflow-y-auto pr-1">
            {pastHoles.map(({ holeNumber, entry }) => (
              <button
                key={`${holeNumber}-${entry.id}`}
                type="button"
                onClick={() => onPlayPastHole(holeNumber, entry)}
                className="w-full min-h-[44px] flex items-center justify-between border-2 border-[#1A1612] bg-[#FFFDF9] px-3 py-2 text-left text-xs font-bold text-[#1A1612] hover:bg-[#E8DCC4] cursor-pointer"
              >
                <span className="tabular-nums">
                  Hole #{holeNumber} · {entry.theme}
                </span>
                <span className="font-pixel text-[9px] text-[#96281B] whitespace-nowrap">
                  Play →
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* AdSlot below stats / archive with >= 150px separation from any button */}
      <AdSlot id="end-screen-below-stats" />
    </div>
  );
};
