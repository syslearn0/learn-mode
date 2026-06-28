---
description: 学習モードを解除して通常の Claude Code に戻す。進捗ファイルは残す。
---

学習モードを解除します。次を実行してください。

1. `.claude/.learning-mode` を削除する。これで hook のガードは即座に無効化され、通常どおり実装を書けるようになる。

2. `.claude/settings.local.json` を Read → JSON パース → `outputStyle` キーだけ削除 → 書き戻す。他の設定キーは触らない。パースに失敗したら触らず、`/output-style` で Default に戻すようユーザーに促す。

3. `.claude/learning-progress.md` は **削除しない**。学習記録として残す。

4. 学習者に伝える: 「通常モードに戻した。進捗は `.claude/learning-progress.md` に残してある。output style がまだ Learn のままなら `/output-style` で Default に戻して。」
