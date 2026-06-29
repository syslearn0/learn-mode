# Changelog

## 0.1.1 — 2026-06-28

バグ修正: コマンド/スキルがプラグイン同梱ファイルを相対パス(`materials/...`, `templates/...`)で
参照しており、実行カレント(学習者のプロジェクト)基準で解決されるため、別フォルダで `/learn-on` や
`diagnose` を使うと同梱ファイルが見つからなかった。

- プラグイン同梱ファイルの参照を `${CLAUDE_PLUGIN_ROOT}/...` に変更(`learn-on` の進捗テンプレ、
  `diagnose` の概念マップ/教材、`hint` の段階台本)。`${CLAUDE_PLUGIN_ROOT}` は skill 内で
  実パスへインライン置換される。
- 「**読む**=プラグイン同梱(`${CLAUDE_PLUGIN_ROOT}`)/ **作る**=学習者のカレント」を各コマンドに明記。
- 学習者状態(`.claude/.learning-mode` ほか)は従来どおりカレント基準(変更なし)。

## 0.1.0 — 2026-06-28

初版 (MVP)。躾けの効きと機械保証を実機で検証済み。

- **背骨**: output style `learn-mode:learn`(役割反転・段階ヒント・答えの密輸禁止)
- **強制層**: PreToolUse hook が既存ファイル編集を deny/ask(denylist 方式、未知拡張子はフェイルクローズ)。SessionStart hook が躾けの核と進捗を注入(output style 非対応環境でも規律が効く)
- **契約コマンド**: `/learn-on`(プリセット引数可)・`/learn-off`・`/hint`、診断スキル `diagnose`
- **プリセット**: strict / balanced(既定)/ gentle
- **教材**: 反復 / 再帰 / 辞書 / メモ化 / 計算量 の5概念 + 依存グラフ索引 `concept-map.md`
