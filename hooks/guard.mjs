#!/usr/bin/env node
// learn-mode PreToolUse guard.
//
// Singular job: while learning mode is ON, Claude must not modify the
// learner's existing implementation files. Everything else is deferred to the
// normal permission flow, so installing the plugin changes nothing until the
// learner explicitly runs /learn-on (which creates the sentinel).
//
// Decision logic (DENYLIST model — unknown file types fail CLOSED / protected):
//   - No sentinel (.claude/.learning-mode)   -> defer (normal Claude, no effect)
//   - Safe file (md/json/yaml/txt/lock/...)  -> defer (docs/config/data, never the impl)
//   - Write to a NEW file                     -> defer (skeleton/scaffold allowed)
//   - Edit/overwrite/NotebookEdit of EXISTING -> BLOCK (this is the learner's work)
//                                               deny (strict/balanced) | ask (gentle)
//
// Why a denylist: a previous allowlist silently let unknown source types
// (.sh, .ipynb via NotebookEdit, Makefile, Perl, assembly, ...) through with no
// enforcement. Protecting everything that is not a known docs/config/data file
// makes new/unusual languages fail safe (protected) instead of fail open.

import fs from "node:fs";
import path from "node:path";

// File types that are NEVER the learner's implementation -> always editable.
const SAFE_EXT = new Set([
  ".md", ".markdown", ".mdx", ".rst", ".txt", ".text", ".adoc",
  ".json", ".jsonc", ".json5", ".yaml", ".yml", ".toml", ".ini",
  ".cfg", ".conf", ".properties", ".csv", ".tsv", ".lock", ".log",
]);

// Extension-less names that are docs/config, not implementation.
const SAFE_BASENAMES = new Set([
  "license", "licence", "readme", "changelog", "contributing", "authors",
  "notice", "codeowners", ".gitignore", ".gitattributes", ".editorconfig",
  ".npmrc", ".env", ".env.local", ".env.example",
]);

function readStdin() {
  try { return fs.readFileSync(0, "utf8"); } catch { return ""; }
}

function defer() {
  // Emit nothing -> harness uses the normal permission flow.
  process.exit(0);
}

function decide(decision, reason) {
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: decision, // "deny" | "ask"
      permissionDecisionReason: reason,
    },
  }));
  process.exit(0);
}

let input = {};
try { input = JSON.parse(readStdin()); } catch { defer(); }

const cwd = input.cwd || process.cwd();
const sentinelPath = path.join(cwd, ".claude", ".learning-mode");

// Gate 1: learning mode OFF -> behave like the plugin isn't there.
if (!fs.existsSync(sentinelPath)) defer();

let preset = "balanced";
let malformed = false;
try {
  const s = JSON.parse(fs.readFileSync(sentinelPath, "utf8"));
  if (s && typeof s.preset === "string") preset = s.preset;
} catch { malformed = true; /* fall back to balanced (deny = fail safe) */ }

const tool = input.tool_name || "";
const ti = input.tool_input || {};
const rawPath = ti.file_path || ti.path || ti.notebook_path || "";
if (!rawPath) defer();

// Resolve relative paths against cwd so fs.existsSync is reliable.
const absPath = path.isAbsolute(rawPath) ? rawPath : path.join(cwd, rawPath);
const ext = path.extname(absPath).toLowerCase();
const base = path.basename(absPath).toLowerCase();

// Allowed: docs / config / data. Everything else is treated as source.
if (SAFE_EXT.has(ext)) defer();
if (!ext && SAFE_BASENAMES.has(base)) defer();
// Note: extension-less SOURCE (Makefile, Dockerfile, shell scripts without
// extension, ...) intentionally falls through and stays protected.

const exists = fs.existsSync(absPath);
const isWrite = tool === "Write";

// Allowed: scaffolding a brand-new file (skeleton). The output style restricts
// it to a skeleton. Editing/overwriting an existing file means touching the
// learner's work -> blocked. Edit/MultiEdit/NotebookEdit always target an
// existing file, so they never qualify as a scaffold and are correctly caught.
if (isWrite && !exists) defer();

const name = path.basename(absPath);
const noun = exists ? `既存ファイル「${name}」` : `「${name}」`;
const malformedNote = malformed
  ? "（注: sentinel の JSON が不正なため balanced で動作中。/learn-on で再設定してください）"
  : "";
const reason =
  `🎓 学習モード(${preset}): 実装はあなた(学習者)が書く番です。Claude は${noun}を直接編集しません。` +
  `代わりに、どこを見るべきか・何が原因かをチャットでヒントしてください。詰まったら /hint で次の1段を要求できます。${malformedNote}`;

if (preset === "gentle") {
  // gentle = confirm rather than hard block. Do NOT coach the bypass.
  decide("ask", reason + "（gentle: 続行は確認制です。まず自分の手で直すのが学びになります）");
} else {
  // strict / balanced: hard block. The verbal hint gradient (how far Claude
  // reveals in chat) is what differs between these presets, not file access.
  decide("deny", reason);
}
