# learn-mode

**Claude Code を「代わりに書くエージェント」から「教える先生」へ反転する学習モード。**

普段の Claude Code は *Claude が書き、あなたがレビューする*。
learn-mode はこれを反転し、*あなたが書き、Claude がレビューする* にします。
Claude は実装本体に手を出さず、つまずきを診断して**一度に1段だけ**ヒントを出します。

> Claude Code 組み込みの "Learning" output style（`TODO(human)` を挿すやつ）の、
> **厳密で・設定可能で・進捗が残る**版だと思ってください。

---

## 3つの設計原則

1. **反転は契約制** — デフォルトは通常の Claude。`/learn-on` を明示的に叩いた時だけ反転します。
   入れただけでは挙動はゼロ変化。
2. **「既存ファイルを書き換えさせない」は機械保証** — output style(プロンプト)だけに頼らず、
   **hook**が学習者の*既存*ファイルへの編集を物理的にブロックします(strict/balanced は deny、
   gentle は確認制)。新規スケルトンの作成は通します。Claude が親切心で学習者のコードを
   上書き・修正してしまう事故を防ぎます。
3. **その他の規律はモデル遵守** — 「答えの密輸をしない」「ヒントは1ターン1段、段飛ばししない」
   は output style がモデルに守らせる規律であり、hook の機械強制ではありません。進捗は
   `.claude/learning-progress.md` に残り、弱点(深い段まで毎回使う概念)を可視化します。

## アーキテクチャ(三層)

| 層 | 機構 | 役割 |
|----|------|------|
| 背骨(躾け) | `output-styles/learn.md` | 反転思想・段階ヒント・1ターン1段・密輸禁止 |
| 鉄の掟(強制) | `hooks/` (PreToolUse) | センチネルが在る時だけ、既存ソース編集を deny/ask |
| 契約と操作 | `commands/` | `/learn-on` `/learn-off` `/hint` |
| 診断(任意) | `skills/diagnose` | 実タスクに要る概念を進捗と照合して提示 |
| 参照棚 | `materials/` | 概念ごとの診断＆段階ヒント台本。`concept-map.md` が依存グラフ索引 |

## 必要環境

- **Node.js 18+** — hook(`guard.mjs` / `session.mjs`)が node で動きます。`node` が PATH に
  無いと hook はフェイルオープン(編集が通ってしまう)するので、学習用途では node が確実に
  通る環境で使ってください。
- Claude Code(plugin / hooks / output-styles 対応版)。

## インストール

### マーケットプレイス経由

このリポジトリは単一プラグインのマーケットプレイスを兼ねています(`.claude-plugin/marketplace.json`)。

```
/plugin marketplace add syslearn0/learn-mode
/plugin install learn-mode@syslearn0
/reload-plugins          # 反映(無ければアプリ/CLI を再起動)
```

### ローカルで試す(開発・お試し)

- **CLI**: `claude --plugin-dir /path/to/learn-mode` で起動。
- **アプリ**: `~/.claude/skills/learn-mode` にこのフォルダを置く(またはリンク)と、次回起動時に
  `learn-mode@skills-dir` として個人スコープで自動ロードされる(`/output-style` や `/plugin install`
  が無い環境でも動く)。hook の変更を反映するにはアプリの再起動が必要。

## 使い方

```
/learn-on              # balanced で起動(契約)
/learn-on strict       # 答えコードに降りない規律で(モデル遵守)
/hint                  # 詰まったら次の1段だけもらう
/learn-off             # 通常の Claude に戻る(進捗は残る)
```

> 注: プラグイン名前空間つきで `/learn-mode:learn-on` のようにも呼べます(短縮形が曖昧でなければ `/learn-on` で可)。

## 厳しさプリセット

`strict` / `balanced`(既定)/ `gentle`。詳細は [config.md](config.md)。
hook の deny/ask とヒント到達上限の2軸で機械的に定義しています。

## 仕組み(なぜ事故らないか)

- **二重ゲート**: 背骨は output style を選んだ時だけ、掟は `.claude/.learning-mode`
  センチネルが在る時だけ効く。両方 off が既定 = 普通の Claude。
- **編集ブロックの判定(denylist 方式)**: md/json/yaml/txt 等の「明らかに非ソース」だけを許可し、
  それ以外(.py/.js/.sh/Makefile/.ipynb/未知の言語…)は**既定で保護**。既存ファイルの
  Edit/上書き/NotebookEdit はブロック、新規ファイル作成は通す。未知の拡張子はフェイルクローズ
  (保護)側に倒れます。
- **答えはチャット止まり(規律)**: 最も緩い段5でも、答えコードはチャットで示すだけ・ファイルには
  学習者が打ち込む — これは output style がモデルに守らせる規律です。
  なお hook は「新規ファイル作成」と「md 等」は通すため、*新規ファイルに完成コードを書く*・
  *チャットに答えを丸出しする*といった密輸は機械的には防げません。そこは output style の
  禁止ルールでカバーしています(MVP の既知の限界)。

## ステータス

MVP (v0.1.0)。背骨 + 強制 + 契約 + 進捗 + 概念マップ + 教材5概念
(反復 / 再帰 / 辞書 / メモ化 / 計算量、依存グラフ付き)。躾けの効きと機械保証は
実機検証済み。言語別展開・概念のさらなる網羅は今後。

## ライセンス

MIT
