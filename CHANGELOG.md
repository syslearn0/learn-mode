# Changelog

## 0.1.0 — 2026-06-28

初版 (MVP)。躾けの効きと機械保証を実機で検証済み。

- **背骨**: output style `learn-mode:learn`(役割反転・段階ヒント・答えの密輸禁止)
- **強制層**: PreToolUse hook が既存ファイル編集を deny/ask(denylist 方式、未知拡張子はフェイルクローズ)。SessionStart hook が躾けの核と進捗を注入(output style 非対応環境でも規律が効く)
- **契約コマンド**: `/learn-on`(プリセット引数可)・`/learn-off`・`/hint`、診断スキル `diagnose`
- **プリセット**: strict / balanced(既定)/ gentle
- **教材**: 反復 / 再帰 / 辞書 / メモ化 / 計算量 の5概念 + 依存グラフ索引 `concept-map.md`
