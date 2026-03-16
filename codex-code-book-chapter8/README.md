# codex-code-book-chapter8

Codex向けのエージェント駆動開発テンプレートです。
`claude-code-book-chapter8` の構成をベースに、Codex運用（`AGENTS.md` と `.agents/`）に合わせて整理しています。

## 目的

- スペック駆動開発をドキュメント中心で運用する
- 作業単位ごとの計画を `.steering/` で管理する
- Codexのスキルと計画機能を活用して実装品質を安定させる

## 使い方

1. このディレクトリを開く
2. `AGENTS.md` を起点に進める
3. 必要に応じて `.agents/commands/` の手順をチャットで実行する
4. 実装時は `.steering/` を更新しながら進める

## ローカル環境セットアップ（非Docker）

このテンプレートは Docker なしでも利用できます。

### 前提

- Node.js 22.x
- npm 10.x

### 初回セットアップ

```bash
nvm use
npm ci
```

### 動作確認

```bash
npm run typecheck
npm run lint
npm test
```

### Expoアプリ起動

```bash
npm run start
```

`App.js` が Expo エントリーポイントです。

## 補足

- Codex CLI やエディタ拡張の導入は利用環境側で実施してください
- このテンプレートは「プロンプト・構成・運用ルール」を提供します
