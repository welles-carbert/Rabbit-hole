import React, { useEffect, useMemo, useState } from "react";
import { TIER_LABELS } from "../lib/scoring";
import {
  formatCountdown,
  getMsUntilNextLocalMidnight,
} from "../lib/seed";
import { buildShareText } from "../lib/share";
import {
  loadAnswerTelemetry,
  loadPendingSuggestions,
} from "../lib/storage";
import { DailyResult, PlayerStats, Tier } from "../types/content";
import { AdSlot } from "./AdSlot";
import { Tunnel } from "./Tunnel";

interface EndScreenProps {
  result: DailyResult;
  stats: PlayerStats;
  onReplayPractice: () => void;
  onPlayNextFile: () => void;
  isPracticeRun?: boolean;
}

export const EndScreen: React.FC<EndScreenProps> = ({
  result,
  stats,
  onReplayPractice,
  onPlayNextFile,
  isPracticeRun = false,
}) => {
  const [copiedToast, setCopiedToast] = useState(false);
  const [dataExportToast, setDataExportToast] = useState(false);
  const [showDataVault, setShowDataVault] = useState(false);
  const [countdown, setCountdown] = useState(() =>
    formatCountdown(getMsUntilNextLocalMidnight())
  );

  const telemetryEvents = useMemo(
    () => loadAnswerTelemetry(),
    [result, showDataVault]
  );
  const pendingSuggestions = useMemo(
    () => loadPendingSuggestions(),
    [result, showDataVault]
  );

  const tierBreakdown = useMemo(() => {
    const counts: Record<Tier | "miss", number> = {
      common: 0,
      uncommon: 0,
      rare: 0,
      deep: 0,
      miss: 0,
    };
    for (const r of result.results) {
      counts[r.tier] = (counts[r.tier] ?? 0) + 1;
    }
    return counts;
  }, [result.results]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(formatCountdown(getMsUntilNextLocalMidnight()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handleShare = async () => {
    const shareText = buildShareText(result);

    const isMobileViewport =
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 640px)").matches;

    if (
      isMobileViewport &&
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function"
    ) {
      try {
        await navigator.share({ text: shareText });
        return;
      } catch {
        // Fallback to clipboard copy if user cancels or share fails
      }
    }

    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedToast(true);
      window.setTimeout(() => setCopiedToast(false), 2400);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = shareText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopiedToast(true);
      window.setTimeout(() => setCopiedToast(false), 2400);
    }
  };

  const handleExportCollectedData = async () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      stats,
      pendingSuggestions,
      telemetryEvents,
    };
    const jsonStr = JSON.stringify(payload, null, 2);
    try {
      await navigator.clipboard.writeText(jsonStr);
      setDataExportToast(true);
      window.setTimeout(() => setDataExportToast(false), 2500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="w-full space-y-5">
      {/* Big Result Banner + Rabbit sitting at that layer */}
      <div className="border-2 border-[#1A1612] bg-[#F4EBD9] p-4 text-[#1A1612] shadow-[4px_4px_0px_#1A1612]">
        <div className="text-xs font-semibold text-[#5C3D24] mb-1">
          {isPracticeRun
            ? `File #${result.fileNumber} Practice Dig`
            : `File #${result.fileNumber} Complete`}
        </div>
        <h2 className="font-pixel text-lg sm:text-xl leading-snug text-[#1A1612] mb-3 tabular-nums">
          {result.totalFeet} ft — {result.layer}
        </h2>

        <Tunnel totalFeet={result.totalFeet} pose="idle" compact={true} />

        {/* 4-Tier Run Distribution Pills */}
        <div className="mt-3 grid grid-cols-5 gap-1.5 text-center text-[11px] tabular-nums">
          <div className="border border-[#1A1612] bg-[#6E492D] text-[#F4EBD9] p-1.5">
            <div className="font-pixel text-xs">{tierBreakdown.common}</div>
            <div className="text-[10px]">Common</div>
          </div>
          <div className="border border-[#1A1612] bg-[#B8860B] text-[#1A1612] p-1.5">
            <div className="font-pixel text-xs">{tierBreakdown.uncommon}</div>
            <div className="text-[10px] font-semibold">Uncommon</div>
          </div>
          <div className="border border-[#1A1612] bg-[#C0392B] text-[#F4EBD9] p-1.5">
            <div className="font-pixel text-xs">{tierBreakdown.rare}</div>
            <div className="text-[10px]">Rare</div>
          </div>
          <div className="border border-[#1A1612] bg-[#1A1612] text-[#F4EBD9] p-1.5">
            <div className="font-pixel text-xs">{tierBreakdown.deep}</div>
            <div className="text-[10px]">Deep</div>
          </div>
          <div className="border border-[#1A1612] bg-[#D4C5A9] text-[#1A1612] p-1.5">
            <div className="font-pixel text-xs">{tierBreakdown.miss}</div>
            <div className="text-[10px]">Miss</div>
          </div>
        </div>

        {/* Share + Replay + New File Dossier buttons */}
        <div className="mt-4 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={handleShare}
            className="w-full min-h-[48px] border-2 border-[#1A1612] bg-[#C0392B] px-5 py-3 font-pixel text-xs text-[#F4EBD9] shadow-[3px_3px_0px_#1A1612] hover:bg-[#A52F23] active:translate-y-0.5 cursor-pointer whitespace-nowrap"
          >
            {copiedToast ? "Copied!" : "Share"}
          </button>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={onReplayPractice}
              className="flex-1 min-h-[44px] border-2 border-[#1A1612] bg-[#E8DCC4] px-4 py-2.5 font-pixel text-[10px] text-[#1A1612] shadow-[3px_3px_0px_#1A1612] hover:bg-[#D4C5A9] active:translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              Replay Same File
            </button>

            <button
              type="button"
              onClick={onPlayNextFile}
              className="flex-1 min-h-[44px] border-2 border-[#1A1612] bg-[#362213] px-4 py-2.5 font-pixel text-[10px] text-[#E6B85C] shadow-[3px_3px_0px_#1A1612] hover:bg-[#442C1A] active:translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              Pull New File
            </button>
          </div>

          {copiedToast && (
            <div
              role="status"
              aria-live="polite"
              className="text-center text-xs font-bold text-[#3B5E2B]"
            >
              Copied result to clipboard!
            </div>
          )}
        </div>
      </div>

      {/* Per-prompt summary rows */}
      <div className="border-2 border-[#1A1612] bg-[#F4EBD9] p-4 text-[#1A1612] shadow-[4px_4px_0px_#1A1612]">
        <h3 className="font-pixel text-xs text-[#1A1612] mb-3 uppercase">
          File #{result.fileNumber} Log
        </h3>
        <div className="divide-y divide-[#D4C5A9]">
          {result.results.map((item, idx) => (
            <div
              key={`${item.promptId}-${idx}`}
              className="py-2.5 flex items-start justify-between gap-3 text-sm"
            >
              <div className="min-w-0 flex-1">
                <div className="text-xs text-[#5C3D24] leading-snug">
                  {idx + 1}. {item.promptText}
                </div>
                <div className="font-bold text-[#1A1612] mt-0.5 truncate">
                  {item.matchedAnswer
                    ? item.matchedAnswer.text
                    : item.playerInput
                    ? `"${item.playerInput}" (Miss)`
                    : "Skipped (Miss)"}
                </div>
              </div>
              <div className="shrink-0 text-right tabular-nums">
                <div className="font-pixel text-xs text-[#1A1612]">
                  +{item.feet} ft
                </div>
                <div className="text-[11px] font-semibold text-[#5C3D24]">
                  {TIER_LABELS[item.tier]}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Collected Answer & Suggestion Data Vault */}
      <div className="border-2 border-[#1A1612] bg-[#F4EBD9] p-4 text-[#1A1612] shadow-[4px_4px_0px_#1A1612]">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-pixel text-xs text-[#1A1612] uppercase">
              Collected Answer Data
            </h3>
            <p className="text-xs text-[#5C3D24] mt-0.5 tabular-nums">
              {telemetryEvents.length} logged answers ·{" "}
              {pendingSuggestions.length} unmatched suggestions queued
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowDataVault((v) => !v)}
            className="min-h-[40px] border-2 border-[#1A1612] bg-[#E8DCC4] px-3 py-1.5 font-pixel text-[9px] text-[#1A1612] hover:bg-[#D4C5A9] cursor-pointer whitespace-nowrap"
          >
            {showDataVault ? "Hide Data" : "Inspect Data"}
          </button>
        </div>

        {showDataVault && (
          <div className="mt-3 border-t-2 border-[#D4C5A9] pt-3 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#5C3D24]">
                Unmatched Suggestions (`pendingSuggestions`):
              </span>
              <button
                type="button"
                onClick={handleExportCollectedData}
                className="border border-[#1A1612] bg-[#362213] px-2.5 py-1 font-pixel text-[9px] text-[#E6B85C] hover:bg-[#442C1A] cursor-pointer whitespace-nowrap"
              >
                {dataExportToast ? "Copied JSON!" : "Copy JSON"}
              </button>
            </div>

            {pendingSuggestions.length === 0 ? (
              <div className="text-[#5C3D24] italic">
                No unmatched inputs recorded yet.
              </div>
            ) : (
              <div className="max-h-36 overflow-y-auto border border-[#1A1612] bg-[#FFFDF9] divide-y divide-[#D4C5A9]">
                {pendingSuggestions.map((s, i) => (
                  <div
                    key={i}
                    className="px-2.5 py-1.5 flex items-center justify-between gap-2"
                  >
                    <span className="font-bold text-[#96281B]">
                      &ldquo;{s.inputText}&rdquo;
                    </span>
                    <span className="text-[11px] text-[#5C3D24] truncate">
                      {s.promptId} · {s.date}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="font-bold text-[#5C3D24]">
              Recent Answer Telemetry Log ({telemetryEvents.length}):
            </div>
            <div className="max-h-44 overflow-y-auto border border-[#1A1612] bg-[#FFFDF9] divide-y divide-[#D4C5A9]">
              {telemetryEvents
                .slice()
                .reverse()
                .map((ev, i) => (
                  <div
                    key={i}
                    className="px-2.5 py-1.5 flex items-center justify-between gap-2 tabular-nums"
                  >
                    <div className="min-w-0 flex-1 truncate">
                      <span className="font-bold text-[#1A1612]">
                        {ev.inputText || "(Skipped)"}
                      </span>
                      <span className="text-[#5C3D24] ml-1.5">
                        → {ev.matchedAnswerText ?? "Unmatched"}
                      </span>
                    </div>
                    <span className="shrink-0 font-pixel text-[9px] text-[#5C3D24] uppercase">
                      {TIER_LABELS[ev.tier]} (+{ev.feet}ft)
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Stats Grid: current streak, best streak, games played, deepest dig ever */}
      <div className="border-2 border-[#1A1612] bg-[#2B1C12] p-4 text-[#F4EBD9] shadow-[4px_4px_0px_#1A1612]">
        <h3 className="font-pixel text-xs text-[#E6B85C] mb-3 uppercase">
          Digger Record
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="border border-[#5C3D24] bg-[#21150D] p-2.5">
            <div className="font-pixel text-base text-[#F4EBD9] tabular-nums">
              {stats.currentStreak}
            </div>
            <div className="text-[11px] text-[#D4C5A9] mt-1">
              Current Streak
            </div>
          </div>
          <div className="border border-[#5C3D24] bg-[#21150D] p-2.5">
            <div className="font-pixel text-base text-[#F4EBD9] tabular-nums">
              {stats.bestStreak}
            </div>
            <div className="text-[11px] text-[#D4C5A9] mt-1">Best Streak</div>
          </div>
          <div className="border border-[#5C3D24] bg-[#21150D] p-2.5">
            <div className="font-pixel text-base text-[#F4EBD9] tabular-nums">
              {stats.gamesPlayed}
            </div>
            <div className="text-[11px] text-[#D4C5A9] mt-1">Games Played</div>
          </div>
          <div className="border border-[#5C3D24] bg-[#21150D] p-2.5">
            <div className="font-pixel text-base text-[#E6B85C] tabular-nums">
              {stats.deepestDigEver} ft
            </div>
            <div className="text-[11px] text-[#D4C5A9] mt-1">Deepest Dig</div>
          </div>
        </div>

        {/* Countdown to next file */}
        <div className="mt-4 border-t border-[#5C3D24] pt-3 flex items-center justify-between text-xs">
          <span className="text-[#D4C5A9]">Next file unlocks in</span>
          <span className="font-pixel text-xs text-[#E6B85C] tabular-nums">
            {countdown}
          </span>
        </div>
      </div>

      {/* AdSlot below the stats */}
      <AdSlot id="end-screen-below-stats" />
    </div>
  );
};
