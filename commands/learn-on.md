---
description: 学習モードを起動する(契約制)。センチネル設置・進捗ファイル作成・output style 適用。引数でプリセット指定可 (strict|balanced|gentle)。
argument-hint: "[strict|balanced|gentle]"
---

学習モードを起動します。次を順に、過不足なく実行してください。

1. 引数 `$ARGUMENTS` をプリセットとして解釈する。空なら `balanced`。`strict` / `balanced` / `gentle` 以外が指定されたら `balanced` にフォールバックし、その旨を一言伝える。

2. `.claude/.learning-mode` を作成し、内容を `{"preset":"<手順1で確定したプリセット>"}` にする。
   - ⚠️ **`<...>` は手順1で確定した実際の値(strict / balanced / gentle)に置き換えること。`balanced` 固定で書かない。**
   - 例: `/learn-on gentle` なら `{"preset":"gentle"}`、引数なしなら `{"preset":"balanced"}`。
   - この値が hook の挙動(gentle=確認制 / strict・balanced=ブロック)を決めるので、ここを間違えるとプリセットが効かない。

3. 学習者のカレントにある `.claude/learning-progress.md` が **存在しなければ**、このプラグイン同梱の
   `${CLAUDE_PLUGIN_ROOT}/templates/progress.md` を読んで、それを基に**カレントの** `.claude/learning-progress.md` を作成する。
   **既に存在する場合は絶対に上書きしない**(学習者の記録が消えるため)。
   ※「読む」テンプレはプラグイン本体(`${CLAUDE_PLUGIN_ROOT}`)、「作る」進捗は学習者のカレント。カレントに `templates/` を探さないこと。

4. `.claude/settings.local.json` の `outputStyle` を `"learn-mode:learn"` に設定する。**既存設定を壊さない手順で**:
   - ファイルが在れば Read → JSON パース → `outputStyle` キーだけ追加/更新 → 書き戻す(他のキーは保持)。
   - ファイルが無ければ `{"outputStyle":"learn-mode:learn"}` を新規作成。
   - パースに失敗した場合は上書きせず、ユーザーに手動で `/output-style` 選択を促す。

5. 学習者に伝える(簡潔に):
   - 「学習モード(選んだプリセット)を起動した。これ以降、実装を書くのはあなた。Claude はレビューと段階ヒントだけ。」
   - 「詰まったら `/hint` で次の1段。解除は `/learn-off`。」
   - 「もし応答の口調がまだ通常のままなら、`/output-style` を開いて **Learn Mode (teacher)** を選ぶと確実に切り替わる(このセッションで反映されない場合があるため)。」

6. これ以降、あなたの役割は反転します。**学習者の実装には手を出さない。** output style「Learn Mode」の指示に従ってください。
