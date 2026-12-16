import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AdSlot } from "./components/AdSlot";
import { AnswerCard } from "./components/AnswerCard";
import { EndScreen } from "./components/EndScreen";
import { HowToPlayModal } from "./components/HowToPlayModal";
import { PromptCard } from "./components/PromptCard";
import { Rabbit, RabbitPose } from "./components/Rabbit";
import { Tunnel } from "./components/Tunnel";
import { PROMPT_DURATION_SECONDS, ROUND_SIZE } from "./config";
import {
  loadPromptById,
  loadPromptsForDay,
  loadSchedule,
} from "./lib/prompts";
import {
  getDeepestAnswer,
  getDepthLayer,
  getFeetForTier,
} from "./lib/scoring";
import {
  getAllScheduledPromptIds,
  getDigNumber,
  getLocalDateKey,
  getScheduleForDig,
  pickRandomPracticePromptId,
} from "./lib/seed";
import { playTierSound } from "./lib/sound";
import {
  loadDailyResult,
  loadMutedPreference,
  loadPlayerStats,
  recordCompletedDailyDig,
  saveMutedPreference,
} from "./lib/storage";
import {
  DigRunResult,
  PromptAnswer,
  PromptFile,
  PromptRunResult,
  ScheduleData,
} from "./types/content";

type PlayStage = "loading" | "error" | "home" | "prompt" | "answer" | "end";

export default function App() {
  const todayDateKey = useMemo(() => getLocalDateKey(new Date()), []);
  const todayDigNumber = useMemo(() => getDigNumber(new Date()), []);

  const [schedule, setSchedule] = useState<ScheduleData>([]);
  const [todayPrompts, setTodayPrompts] = useState<PromptFile[]>([]);
  const [activePrompt, setActivePrompt] = useState<PromptFile | null>(null);
  const [isPracticeMode, setIsPracticeMode] = useState(false);

  const [stats, setStats] = useState(() => loadPlayerStats());
  const [completedToday, setCompletedToday] = useState<DigRunResult | null>(
    () => loadDailyResult(todayDateKey)
  );

  const [muted, setMuted] = useState(() => loadMutedPreference());
  const [howToPlayOpen, setHowToPlayOpen] = useState(false);
  const [stage, setStage] = useState<PlayStage>("loading");
  const [loadError, setLoadError] = useState<string | null>(null);

  const [promptIndex, setPromptIndex] = useState(0);
  const [roundResults, setRoundResults] = useState<PromptRunResult[]>([]);
  const [totalFeet, setTotalFeet] = useState(0);
  const [rabbitPose, setRabbitPose] = useState<RabbitPose>("idle");
  const [showDirtBurst, setShowDirtBurst] = useState(false);

  const practiceRecentRef = useRef<string[]>([]);

  const allPromptIds = useMemo(
    () => getAllScheduledPromptIds(schedule),
    [schedule]
  );

  // Load static schedule.json and today's 7 prompt files on mount
  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        const sched = await loadSchedule();
        const dayIds = getScheduleForDig(sched, todayDigNumber);
        if (dayIds.length === 0) {
          throw new Error("No prompts scheduled for today's Dig.");
        }
        const prompts = await loadPromptsForDay(dayIds);
        if (cancelled) return;

        setSchedule(sched);
        setTodayPrompts(prompts);
        setActivePrompt(prompts[0] ?? null);

        const existing = loadDailyResult(todayDateKey);
        if (existing) {
          setCompletedToday(existing);
          setStage("end");
        } else if (
          typeof window !== "undefined" &&
          new URLSearchParams(window.location.search).get("autostart") === "1"
        ) {
          setStage("prompt");
        } else {
          setStage("home");
        }
      } catch (err) {
        if (cancelled) return;
        setLoadError(
          err instanceof Error ? err.message : "Could not load today's Dig."
        );
        setStage("error");
      }
    }
    init();
    return () => {
      cancelled = true;
    };
  }, [todayDateKey, todayDigNumber]);

  useEffect(() => {
    if (stage === "home") {
      document.body.dataset.state = "title";
    } else if (stage === "prompt" || stage === "answer") {
      document.body.dataset.state = "playing";
    } else if (stage === "end") {
      document.body.dataset.state = "gameover";
    } else {
      document.body.dataset.state = stage;
    }
  }, [stage]);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    saveMutedPreference(next);
  };

  const handleStartDaily = useCallback(() => {
    if (todayPrompts.length === 0) return;
    if (completedToday) {
      setIsPracticeMode(false);
      setStage("end");
      return;
    }
    setIsPracticeMode(false);
    setPromptIndex(0);
    setRoundResults([]);
    setTotalFeet(0);
    setRabbitPose("idle");
    setShowDirtBurst(false);
    setActivePrompt(todayPrompts[0]);
    setStage("prompt");
  }, [completedToday, todayPrompts]);

  const loadNextPracticePrompt = useCallback(
    async (nextIndex: number) => {
      const nextId = pickRandomPracticePromptId(
        allPromptIds,
        practiceRecentRef.current
      );
      if (!nextId) return;
      practiceRecentRef.current = [
        ...practiceRecentRef.current.slice(-Math.min(12, allPromptIds.length - 1)),
        nextId,
      ];
      try {
        const promptFile = await loadPromptById(nextId);
        setActivePrompt(promptFile);
        setPromptIndex(nextIndex);
        setRabbitPose("idle");
        setShowDirtBurst(false);
        setStage("prompt");
      } catch (err) {
        setLoadError(
          err instanceof Error ? err.message : "Could not load practice prompt."
        );
        setStage("error");
      }
    },
    [allPromptIds]
  );

  const handleStartPractice = useCallback(async () => {
    if (allPromptIds.length === 0) return;
    setIsPracticeMode(true);
    setRoundResults([]);
    setTotalFeet(0);
    practiceRecentRef.current = [];
    setStage("loading");
    await loadNextPracticePrompt(0);
  }, [allPromptIds, loadNextPracticePrompt]);

  const handleExitPractice = useCallback(() => {
    setIsPracticeMode(false);
    setRabbitPose("idle");
    setShowDirtBurst(false);
    if (completedToday) {
      setStage("end");
    } else {
      setStage("home");
    }
  }, [completedToday]);

  const handlePromptResolved = useCallback(
    ({
      playerInput,
      matchedAnswer,
      timedOut,
      skipped,
    }: {
      playerInput: string;
      matchedAnswer: PromptAnswer | null;
      timedOut: boolean;
      skipped: boolean;
    }) => {
      if (!activePrompt) return;

      const tier = matchedAnswer ? matchedAnswer.tier : "miss";
      const feet = getFeetForTier(tier);
      const deepestAnswer = getDeepestAnswer(activePrompt.answers);

      const entry: PromptRunResult = {
        promptId: activePrompt.id,
        prompt: activePrompt.prompt,
        topic: activePrompt.topic,
        playerInput,
        matchedAnswer,
        tier,
        feet,
        totalAnswers: activePrompt.answers.length,
        deepestAnswer,
        timedOut,
        skipped,
      };

      const nextTotalFeet = totalFeet + feet;
      setRoundResults((prev) => [...prev, entry]);
      setTotalFeet(nextTotalFeet);
      setStage("answer");
      playTierSound(tier, muted);

      if (feet > 0) {
        setRabbitPose("falling");
        setShowDirtBurst(false);
        window.setTimeout(() => {
          setRabbitPose("landed");
          if (tier === "deep" || tier === "gem") {
            setShowDirtBurst(true);
          }
        }, 280);
      } else {
        setRabbitPose("idle");
        setShowDirtBurst(false);
      }
    },
    [activePrompt, muted, totalFeet]
  );

  const handleNextAfterAnswer = useCallback(() => {
    if (isPracticeMode) {
      void loadNextPracticePrompt(promptIndex + 1);
      return;
    }

    const nextIdx = promptIndex + 1;
    if (nextIdx >= todayPrompts.length) {
      const finalLayer = getDepthLayer(totalFeet);
      const runResult: DigRunResult = {
        digNumber: todayDigNumber,
        dateKey: todayDateKey,
        results: roundResults,
        totalFeet,
        finalLayer,
      };

      const updatedStats = recordCompletedDailyDig(runResult);
      setStats(updatedStats);
      setCompletedToday(runResult);
      setRabbitPose("idle");
      setShowDirtBurst(false);
      setStage("end");
    } else {
      setPromptIndex(nextIdx);
      setActivePrompt(todayPrompts[nextIdx]);
      setRabbitPose("idle");
      setShowDirtBurst(false);
      setStage("prompt");
    }
  }, [
    isPracticeMode,
    loadNextPracticePrompt,
    promptIndex,
    roundResults,
    todayDateKey,
    todayDigNumber,
    todayPrompts,
    totalFeet,
  ]);

  const isInRound = stage === "prompt" || stage === "answer";
  const latestResult = roundResults[roundResults.length - 1] ?? null;

  return (
    <div
      className={`min-h-screen bg-[#21150D] text-[#F4EBD9] flex flex-col items-center px-4 ${
        isInRound ? "py-3" : "py-5"
      }`}
    >
      <div className="w-full max-w-[480px] flex-1 flex flex-col justify-between">
        {/* Header: RABBIT HOLE and Dig #N (non-interactive during a round) */}
        <header
          className={`flex items-center justify-between gap-2 border-b-2 border-[#5C3D24] ${
            isInRound ? "pb-2 mb-3" : "pb-3 mb-5"
          }`}
        >
          {isInRound ? (
            <span className="font-pixel text-xs sm:text-sm tracking-tight text-[#F4EBD9] whitespace-nowrap shrink-0">
              RABBIT HOLE
            </span>
          ) : (
            <a
              href="./"
              className="font-pixel text-xs sm:text-base tracking-tight text-[#F4EBD9] hover:text-[#E6B85C] whitespace-nowrap shrink-0"
            >
              RABBIT HOLE
            </a>
          )}

          <span className="font-pixel text-[10px] sm:text-xs text-[#E6B85C] tabular-nums whitespace-nowrap shrink-0">
            {isPracticeMode && isInRound
              ? "Practice"
              : `Dig #${todayDigNumber}`}
          </span>
        </header>

        {/* Main Content */}
        <main className="flex-1 flex flex-col">
          {stage === "loading" && (
            <div className="my-auto border-2 border-[#1A1612] bg-[#F4EBD9] p-6 text-center text-[#1A1612] shadow-[4px_4px_0px_#1A1612]">
              <p className="font-pixel text-xs">
                Loading Dig #{todayDigNumber}...
              </p>
            </div>
          )}

          {stage === "error" && (
            <div className="my-auto border-2 border-[#1A1612] bg-[#F4EBD9] p-6 text-center text-[#1A1612] shadow-[4px_4px_0px_#1A1612] space-y-3">
              <p className="font-pixel text-xs text-[#C0392B]">
                Could not open the files
              </p>
              <p className="text-sm">{loadError}</p>
            </div>
          )}

          {/* HOME SCREEN */}
          {stage === "home" && !completedToday && todayPrompts.length > 0 && (
            <div className="my-auto">
              <div className="border-2 border-[#1A1612] bg-[#F4EBD9] p-5 text-[#1A1612] shadow-[4px_4px_0px_#1A1612] text-center">
                <div className="inline-block border-2 border-[#1A1612] bg-[#362213] px-3 py-1 font-pixel text-[10px] text-[#E6B85C] mb-3 tabular-nums">
                  Dig #{todayDigNumber}
                </div>

                <div className="flex justify-center mb-3">
                  <div className="border-2 border-[#1A1612] bg-[#362213] p-3">
                    <Rabbit pose="idle" size={58} />
                  </div>
                </div>

                <h1 className="font-pixel text-xl sm:text-2xl text-[#1A1612] tracking-tight mb-2">
                  RABBIT HOLE
                </h1>

                <p className="text-base font-bold text-[#5C3D24] mb-2.5">
                  {ROUND_SIZE} rabbit-hole prompts a day.{" "}
                  {PROMPT_DURATION_SECONDS} seconds each.
                </p>

                <p className="text-sm text-[#1A1612] leading-relaxed mb-5">
                  Name something real before the bar runs out. Rarer answers
                  drop your rabbit deeper — find a hidden Gem for +100 ft.
                </p>

                <button
                  type="button"
                  data-start="true"
                  onClick={handleStartDaily}
                  className="w-full min-h-[52px] border-2 border-[#1A1612] bg-[#C0392B] px-6 py-3.5 font-pixel text-sm text-[#F4EBD9] shadow-[4px_4px_0px_#1A1612] hover:bg-[#A52F23] active:translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  Start digging
                </button>

                <div className="mt-4 flex items-center justify-between border-t border-[#D4C5A9] pt-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setHowToPlayOpen(true)}
                    className="min-h-[44px] px-1.5 font-bold text-[#96281B] underline hover:text-[#1A1612] cursor-pointer whitespace-nowrap"
                  >
                    How to play
                  </button>

                  <button
                    type="button"
                    onClick={handleStartPractice}
                    className="min-h-[44px] px-1.5 font-bold text-[#5C3D24] underline hover:text-[#1A1612] cursor-pointer whitespace-nowrap"
                  >
                    Practice
                  </button>

                  <div className="font-pixel text-[10px] text-[#1A1612] tabular-nums whitespace-nowrap">
                    Streak: {stats.currentStreak}
                  </div>
                </div>
              </div>

              {/* AdSlot under Start button, >= 150px away from any button */}
              <AdSlot id="home-below-button" />
            </div>
          )}

          {/* ROUND SCREEN: Prompt or Answer Card (no scrolling at 390x844) */}
          {isInRound && activePrompt && (
            <div className="space-y-3">
              <Tunnel
                totalFeet={totalFeet}
                pose={rabbitPose}
                showDirtBurst={showDirtBurst}
                compact
              />

              {stage === "prompt" ? (
                <PromptCard
                  key={`${isPracticeMode ? "p" : "d"}-${activePrompt.id}-${promptIndex}`}
                  promptFile={activePrompt}
                  promptIndex={promptIndex}
                  isPracticeMode={isPracticeMode}
                  onResolved={handlePromptResolved}
                />
              ) : (
                latestResult && (
                  <AnswerCard
                    promptFile={activePrompt}
                    result={latestResult}
                    isPracticeMode={isPracticeMode}
                    onNext={handleNextAfterAnswer}
                    onExitPractice={handleExitPractice}
                  />
                )
              )}
            </div>
          )}

          {/* END SCREEN */}
          {stage === "end" && completedToday && (
            <EndScreen
              result={completedToday}
              promptFiles={todayPrompts}
              stats={stats}
              todayDateKey={todayDateKey}
              onStartPractice={handleStartPractice}
            />
          )}
        </main>

        {/* Footer: hidden during a round */}
        {!isInRound && (
          <footer className="mt-8 border-t-2 border-[#5C3D24] pt-3 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-[#D4C5A9]">
            <a
              href="./about.html"
              className="min-h-[44px] inline-flex items-center px-1.5 hover:text-[#F4EBD9] hover:underline whitespace-nowrap"
            >
              About
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="./privacy.html"
              className="min-h-[44px] inline-flex items-center px-1.5 hover:text-[#F4EBD9] hover:underline whitespace-nowrap"
            >
              Privacy
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="./contact.html"
              className="min-h-[44px] inline-flex items-center px-1.5 hover:text-[#F4EBD9] hover:underline whitespace-nowrap"
            >
              Contact
            </a>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setHowToPlayOpen(true)}
              className="min-h-[44px] inline-flex items-center px-1.5 hover:text-[#F4EBD9] hover:underline cursor-pointer whitespace-nowrap"
            >
              How to play
            </button>
          </footer>
        )}
      </div>

      {/* How to play modal (includes sound toggle) */}
      <HowToPlayModal
        isOpen={howToPlayOpen}
        muted={muted}
        onToggleMute={handleToggleMute}
        onClose={() => setHowToPlayOpen(false)}
      />
    </div>
  );
}
