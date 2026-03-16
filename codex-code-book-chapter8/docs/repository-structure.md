# Repository Structure

## 1. 目的

MVP実装時に、責務分離と追いやすさを両立するディレクトリ構成を定義する。

## 2. 現在の状態

- `src/` は JavaScript ベースで実装している
- React Native / Expo のMVPとして、画面とロジックの分離が細かすぎる構成から簡素化する
- `screens` を実画面の中心にし、保存境界は `storage` へ集約する
- テストは対象モジュール近傍に配置している

## 3. 現在の構成（MVP）

```text
.
├── App.js
├── app.json
├── docs/
│   ├── ideas/
│   │   └── initial-requirements.md
│   ├── product-requirements.md
│   ├── functional-design.md
│   ├── architecture.md
│   ├── repository-structure.md
│   ├── development-guidelines.md
│   └── glossary.md
├── src/
│   ├── app/
│   │   ├── navigation/
│   │   │   ├── AppNavigator.js
│   │   │   └── routes.js
│   │   └── providers/
│   │       └── AppServicesProvider.js
│   ├── components/
│   │   ├── common/
│   │   │   └── commonStyles.js
│   │   ├── map/
│   │   └── timeline/
│   ├── constants/
│   │   └── mapMarkerStyle.js
│   ├── event/
│   │   ├── hasLocation.js
│   │   └── validateEventInput.js
│   └── screens/
│       ├── HomeScreen.js
│       ├── AddEntryScreen.js
│       ├── EntryDetailScreen.js
│       └── MapScreen.js
│   ├── services/
│   │   ├── eventService.js
│   │   ├── locationService.js
│   │   ├── mediaService.js
│   │   └── permissionService.js
│   ├── storage/
│   │   ├── sqliteClient.js
│   │   ├── eventRepository.js
│   │   ├── expoEventRepository.js
│   │   └── inMemoryEventRepository.js
│   └── utils/
│       ├── formatDateTime.js
│       └── generateUuid.js
├── .steering/
│   └── [YYYYMMDD]-[task]/
│       ├── requirements.md
│       ├── design.md
│       └── tasklist.md
└── package.json
```

## 4. 配置ルール

- 実画面は `src/screens` に配置し、React Native のUI状態を持つ
- ナビゲーションとProviderは `src/app` に配置する
- 再利用UIは `src/components` に配置する
- `event` 固有の検証や判定は `src/event` に配置する
- 保存処理は `src/storage` に閉じ込める
- イベント作成やExpo API利用は `src/services` に配置する
- 汎用関数は `src/utils`、UIや地図の定数は `src/constants` に配置する

## 5. テスト配置ルール

- 単体テストは対象ファイル近傍に `*.test.js` で配置する
- テスト名は「期待される振る舞い」が分かる日本語または英語で統一する
- 保存層は保存・復元・降順・再起動復元を最低限カバーする
- ディレクトリ移動時は import 修正だけでなく、画面とserviceの責務が適切かも確認する

## 6. 運用メモ

1. 仕様変更時は `docs/` を先に更新する
2. 実装時は `.steering/.../tasklist.md` のチェックを進める
3. 実装完了時は `npm run lint` と `npm test` を必ず実行する
4. 大きな構成変更は `architecture.md` と `repository-structure.md` を同時に更新する
