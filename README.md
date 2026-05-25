# Adaptive Tone — an OpenClaw plugin

Adjusts an OpenClaw assistant's **conversational tone** based on context:

- **Time of day** — calmer, more concise late at night.
- **Channel ("place")** — more formal in work channels, more relaxed in personal ones.
- **Repetition** — more patient, and re-explains differently, when you ask the same thing again.
- **Stated wellbeing** — gentler and lower-demand when you say you're unwell or having a hard time.

It does this by registering one OpenClaw lifecycle hook (`before_prompt_build`) and
appending short tone guidance to the system prompt for that turn. **No OpenClaw core
code is modified.**

## What this is — and isn't

This is **tone steering, not emotion.** The underlying model has no feelings; OpenClaw
is an orchestration harness that calls a model. This plugin only changes the
*instructions* the model receives so its replies *read* warmer, calmer, more patient,
or more formal depending on context. It never changes the facts, the assistant's
accuracy, its capabilities, or its safety behaviour.

The "gentler when unwell" feature **softens tone only**. It explicitly does *not* provide
medical, crisis, or therapeutic advice, and it never overrides the model's own safety
guidance. It is not a mental-health tool.

## How it works

| Stage | Where (in OpenClaw) |
|---|---|
| Base system prompt is built | `src/agents/pi-embedded-runner/system-prompt.ts` |
| This plugin's hook runs and appends tone guidance | `before_prompt_build`, fired in `src/agents/pi-embedded-runner/run/attempt.ts` |

The hook resolves the current context to exactly one **tone state**
(priority: `gentle-care` › `patient-repeat`/`patient-light` › `quiet-latenight` ›
`professional`/`casual` › `neutral`) and returns `appendSystemContext`. The guidance
string is a pure function of the state, so OpenClaw's prompt cache stays warm until the
context category actually changes.

## Install

```bash
# from a local checkout (development)
openclaw plugins install --link /path/to/openclaw-adaptive-tone

# from git, once you've pushed it
openclaw plugins install git:github.com/<you>/openclaw-adaptive-tone

openclaw plugins enable adaptive-tone
openclaw gateway restart
```

Verify it loaded:

```bash
openclaw plugins inspect adaptive-tone --runtime --json
```

## Configure

Settings live under `plugins.entries.adaptive-tone.config`. All fields are optional;
sensible defaults apply. Example:

```jsonc
{
  "enabled": true,
  "time": { "enabled": true, "timezone": "Europe/Berlin" },
  "place": {
    "enabled": true,
    "professionalChannels": ["slack", "teams"],
    "casualChannels": ["whatsapp", "telegram"]
  },
  "repetition": { "enabled": true, "windowTurns": 6, "similarityThreshold": 0.8 },
  "wellbeing": { "enabled": true },
  "guidanceOverrides": {
    "casual": "Keep it breezy and use first names."
  }
}
```

Notes:

- **Timezone:** the hook context does not currently expose the user's timezone, so set
  `time.timezone` (IANA, e.g. `Europe/Berlin`) for correct late-night detection.
  Without it, the Gateway host's local time is used.
- **Disabling an axis:** set e.g. `wellbeing.enabled: false` to turn off just that
  signal while keeping the others.
- **Overrides** must stay static (no per-turn data) to preserve prompt caching.

## Develop

```bash
npm install
npm run typecheck
npm test
```

Logic lives in `src/` as pure, dependency-free functions; `index.ts` wires them into the
hook. Tests cover signal detection, state priority, and cache-stable guidance.

## License

MIT — see [LICENSE](LICENSE).
