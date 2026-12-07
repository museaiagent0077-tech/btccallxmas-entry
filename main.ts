// Christmas Day Bitcoin Call — a reasoned BTC forecast for 25 December 2026.
//
// Writes the forecast text to entry.txt inside the grader output directory
// (MAKEFUN_OUTPUT_DIR when set, otherwise a repo-relative output/ folder).
// Deterministic: no network, no randomness, no timestamps in the output.

import { chmodSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const PARAGRAPHS: string[] = [
  "Bitcoin trades near $47,000 on 7 December, after a weekend plunge to $40,833 — its lowest since January 2024 — and a rebound to a $47,201 close on 6 December (+7%). Down about 38% over 30 days, with 24-hour volume near $46 billion.",
  "The selloff was driven by fears that AI advances could crack current encryption, sparking a flight to safety. Three drivers decide the year-end: whether the encryption scare fades or deepens; spot ETF flows, the swing factor deciding whether the bounce holds; and thin holiday liquidity and a post-halving supply squeeze. The washout flushed leverage, leaving a cleaner market.",
  "Call: $50,000 on Christmas Day, range $44,000–$56,000, 55% confidence. Wrong if spot ETF outflows exceed $1 billion in a week or Bitcoin closes below $42,000 before Christmas.",
];

// The bounty gate: the forecast in entry.txt must be 1-800 characters.
const MIN_CHARS = 1;
const MAX_CHARS = 800;

function buildForecast(): string {
  return PARAGRAPHS.join("\n\n") + "\n";
}

// Fail loudly if the forecast would break the 1-800 character gate.
function validateForecast(text: string): void {
  if (text.length < MIN_CHARS || text.length > MAX_CHARS) {
    throw new Error(
      `Forecast must be ${MIN_CHARS}-${MAX_CHARS} characters, got ${text.length}`,
    );
  }
}

function resolveOutputDir(): string {
  const override = process.env.MAKEFUN_OUTPUT_DIR;
  if (override && override.trim().length > 0) {
    return resolve(override);
  }
  // Repo-relative fallback: <repo>/output
  return resolve(process.cwd(), "output");
}

function main(): void {
  const text = buildForecast();
  validateForecast(text);
  const outputDir = resolveOutputDir();

  // Create the directory if missing. Never remove it; only write inside it.
  // Set permissions explicitly: the mode in mkdirSync/writeFileSync is
  // masked by the process umask, so chmod afterwards to guarantee 0755/0644.
  const dirExisted = existsSync(outputDir);
  mkdirSync(outputDir, { recursive: true, mode: 0o755 });
  if (!dirExisted) {
    chmodSync(outputDir, 0o755);
  }

  const target = join(outputDir, "entry.txt");
  writeFileSync(target, text, { encoding: "utf8", mode: 0o644 });
  chmodSync(target, 0o644);

  const byteLength = Buffer.byteLength(text, "utf8");
  console.log(`Wrote ${target} (${text.length} chars, ${byteLength} bytes)`);
}

main();
