import { Tier } from "../types/content";

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  durationMs: number,
  type: OscillatorType = "square",
  gainValue: number = 0.05,
  delayMs: number = 0
): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delayMs / 1000;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainValue, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationMs / 1000 + 0.02);
  } catch {
    // ignore audio errors
  }
}

export function playTierSound(tier: Tier | "miss", muted: boolean): void {
  if (muted) return;
  if (tier === "gem") {
    playTone(587.33, 90, "square", 0.05, 0);
    playTone(880, 90, "square", 0.05, 90);
    playTone(1174.66, 180, "triangle", 0.06, 180);
  } else if (tier === "deep") {
    playTone(440, 90, "square", 0.05, 0);
    playTone(659.25, 160, "square", 0.05, 95);
  } else if (tier === "rare") {
    playTone(392, 85, "square", 0.045, 0);
    playTone(523.25, 120, "square", 0.045, 90);
  } else if (tier === "uncommon" || tier === "common") {
    playTone(329.63, 100, "triangle", 0.05, 0);
  } else {
    playTone(170, 140, "sawtooth", 0.04, 0);
  }
}
