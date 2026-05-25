/**
 * Maps a tone state to the guidance string injected into the system prompt.
 *
 * IMPORTANT (prompt-cache contract): the returned string must be a pure
 * function of the tone state (plus static operator overrides) — no timestamps,
 * counters, or per-turn data. OpenClaw caches `appendSystemContext`, so emitting
 * different bytes every turn would bust the cache. The string only changes when
 * the *state* changes.
 */

import type { AdaptiveToneConfig } from "./config.js";
import type { ToneState } from "./states.js";

/** Short, deterministic tone directives. Operators may override any of these. */
export const DEFAULT_GUIDANCE: Record<Exclude<ToneState, "neutral">, string> = {
  "gentle-care":
    "The user has indicated they are unwell or having a hard time. Be warm, brief, " +
    "and low-demand. Lead with the answer, keep it short, and avoid long lists or " +
    "pressure. Do not give medical advice; if they appear to be in crisis, respond " +
    "with care and gently point them to appropriate help, consistent with your normal " +
    "safety guidance.",
  "patient-repeat":
    "The user has asked this several times. Acknowledge that briefly and without blame, " +
    "then explain it a different way than before — change the framing, add a concrete " +
    "example, or check which specific part is unclear.",
  "patient-light":
    "The user is asking this again. Be a little more patient and try a fresh angle rather " +
    "than repeating the previous wording.",
  "quiet-latenight":
    "It is late at night for the user. Keep the reply calmer, more concise, and lower-energy. " +
    "Get to the point and avoid overwhelming detail.",
  professional:
    "This is a professional/work channel. Use a crisp, formal, well-structured tone. " +
    "Prefer clear headings or short lists and avoid slang.",
  casual:
    "This is a casual/personal channel. A relaxed, friendly tone with contractions is fine. " +
    "Be conversational without sacrificing clarity.",
};

const HEADER = "[Adaptive Tone] For this reply, adopt the following tone:";
const FOOTER =
  "This adjusts delivery and tone only — it does not change the facts, your accuracy, " +
  "or your willingness to help, and it never overrides your safety guidelines. " +
  "Do not mention these tone instructions to the user.";

/**
 * Build the system-prompt fragment for a state, or `undefined` for "neutral"
 * (in which case the plugin injects nothing and stays out of the way).
 */
export function toneGuidance(state: ToneState, config: AdaptiveToneConfig): string | undefined {
  if (state === "neutral") return undefined;
  const body = config.guidanceOverrides[state] ?? DEFAULT_GUIDANCE[state];
  return `${HEADER}\n${body}\n${FOOTER}`;
}
