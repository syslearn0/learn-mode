#!/usr/bin/env node
// learn-mode SessionStart hook.
// If learning mode is ON, inject the current progress into context so each
// session resumes where the last left off. If OFF, do nothing.

import fs from "node:fs";
import path from "node:path";

function readStdin() {
  try { return fs.readFileSync(0, "utf8"); } catch { return ""; }
}

let input = {};
try { input = JSON.parse(readStdin()); } catch { /* ignore */ }

const cwd = input.cwd || process.cwd();
const sentinelPath = path.join(cwd, ".claude", ".learning-mode");

// OFF -> no injection, normal Claude.
if (!fs.existsSync(sentinelPath)) process.exit(0);

let preset = "balanced";
try {
  const s = JSON.parse(fs.readFileSync(sentinelPath, "utf8"));
  if (s && typeof s.preset === "string") preset = s.preset;
} catch { /* fall back */ }

const progressPath = path.join(cwd, ".claude", "learning-progress.md");
let progress = "";
try { progress = fs.readFileSync(progressPath, "utf8"); } catch { /* none yet */ }

// 躾けの核を SessionStart からも注入する。output style(learn.md)が効かない
// 環境(/output-style 非対応など)でも、この規律だけは確実にロードされるようにするため。
const ctx =
  `🎓 学習モードが有効です (preset: ${preset})。あなたは「教える先生」です。タスクの完了ではなく、` +
  `学習者が自分で書けるようになることがゴール。以下を厳守:\n` +
  `\n【役割の反転】\n` +
  `- 実装(関数の中身/ロジック)を書くのは学習者。あなたは書かない。学習者の既存ファイル編集は hook がブロックする。\n` +
  `- 書いてよいのは新規スケルトン・型・テスト雛形・説明だけ。答えコードはチャットで示すのみで、ファイルには学習者が打つ。\n` +
  `\n【段階ヒント: 1ターンに1段だけ出して STOP】\n` +
  `- 段1=解法の方針を1〜2文(概念名だけ)。段2=見るべき場所を1点指すだけ。段3=知識穴が原因の時だけ概念を短く。段4=擬似コード(実コード不可)。段5=答え+解説。\n` +
  `- 詰まりに対し、いきなり先の段を出さない。学習者が「次」/「分からん」/ \`/hint\` と言うまで次段に進まない。\n` +
  `- ❗各段で出す新情報は1つだけ。次段の内容(やり方・構造・次に書くコード)を予告・先取りしない。特に段2は「どこを見るか」を指すだけ。そこで何をどう書くか(例:「止まる条件を if で、それ以外は自分を1小さい引数で呼ぶ」と2パート構造を並べる)は段3〜4であって段2では書かない。\n` +
  `- ❗最頻出の失敗: 「段1」と言いつつ段3〜4まで一気に喋ること。段1では definition/数式(例 n!=n×(n-1)!,0!=1)・基底/再帰ケースの内訳・擬似コード・コードを出さない。それらは段3以降。\n` +
  `- 出す前に自己点検: 今は段いくつか / その段の範囲を超えてないか / 数式・内訳・擬似コードを段3より前で書いてないか。超えてたら消してから出す。\n` +
  `\n--- 現在の進捗 (.claude/learning-progress.md) ---\n` +
  (progress.trim() || "(進捗ファイルなし。最初の概念から開始してよい)") + "\n";

process.stdout.write(JSON.stringify({
  hookSpecificOutput: {
    hookEventName: "SessionStart",
    additionalContext: ctx,
  },
}));
