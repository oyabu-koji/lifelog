# Architecture

## 1. 設計方針

- 写真中心の体験を最優先し、入力負荷を最小化する
- ローカルファーストで実装し、将来同期へ拡張可能な境界を先に作る
- 初学者が追える単純なディレクトリ構成を維持する
- React Native / Expo の非同期処理は画面から追いやすい位置に置く
- MVP段階では interface / adapter / device layer の増やしすぎを避ける

## 2. 想定技術スタック（MVP）

- アプリ基盤: Expo + React Native + JavaScript
- 画面遷移: `@react-navigation/native` + stack/tab
- 写真: `expo-image-picker`
- 位置情報: `expo-location`
- 音声: `expo-av` または `expo-audio`
- 地図: `react-native-maps`
- 永続化: `expo-sqlite`（採用決定）

## 3. アーキテクチャ構成

### 3.1 ディレクトリ構成

1. `app`
   - ナビゲーションとProviderを置く
   - アプリ起動時の配線だけを担当する
2. `screens`
   - React Native の実画面を置く
   - loading / error / permission などのUI状態を管理する
3. `components`
   - タイムラインカード、Mapマーカー表示などの再利用UIを置く
4. `services`
   - `event` の作成・取得・保存、permission文言整形、Expo API呼び出しを置く
   - UI状態は持たない
5. `storage`
   - SQLite とテスト用 repository を置く
   - 永続化だけを担当する
6. `event`
   - `event` 固有の検証や判定ロジックを置く
7. `utils` / `constants`
   - 日付整形、UUID、Map marker style などの汎用定義を置く

### 3.2 依存方向

- `app -> screens / services`
- `screens -> services / components / utils / constants / event`
- `services -> storage / event / utils`
- `storage` は他のアプリ層へ依存しない
- `components` は `services` や `storage` に依存しない

## 4. モジュール責務

- `EventService`
  - `createEvent(input)`
  - `listEvents()`
  - `getEventById(id)`
  - `event` 生成と保存の中心
- `PermissionService`
  - カメラ/写真/位置/録音の権限結果整形
- `MediaService`
  - 写真取得・音声録音・Expo File URI返却
- `LocationService`
  - 現在地取得と住所文字列の組み立て
- `EventRepository`
  - `save(event)`
  - `findAll()`
  - `findById(id)`

注記:

- permission の取得状態や loading は `screens` 側で管理する
- 写真と音声の実体は DB に保存せず、Expo File URI のみを保存する
- `trip` エンティティは導入せず、すべて `event` として扱う

## 5. データ保存設計

### 5.1 event テーブル案

- `id TEXT PRIMARY KEY`
- `photo_uri TEXT NOT NULL`
- `audio_uri TEXT`
- `latitude REAL`
- `longitude REAL`
- `created_at TEXT NOT NULL`
- `has_audio INTEGER NOT NULL`
- `address_text TEXT`

`id` は UUID v4 を使用する。

### 5.2 インデックス

- `idx_event_created_at` (`created_at DESC`)

### 5.3 保存ポリシー

- 写真・音声実体はファイルURI参照とし、DBにはメタデータのみ保存する
- 写真/音声ファイルは Expo File URI を保持し、DBにはURIのみを保存する
- 保存失敗時はUIへ即時通知し、再試行導線を提供する

注記: アプリ実行時は `ExpoEventRepository`（`expo-sqlite`）を利用し、Nodeテストでは互換の repository 実装を利用する。

## 6. 代表シーケンス

### 6.1 記録追加

1. AddEntryScreenが写真選択を要求する
2. 画面が写真必須ルールと保存可否を確認する
3. `LocationService` が現在地取得を試みる
4. 取得できれば緯度経度を付与し、不可なら空のまま進める
5. `EventService` が `event` を組み立てる
6. `EventRepository` が保存する
7. HomeScreenが再読込し先頭に表示する

### 6.2 一覧表示

1. HomeScreenが `EventService.listEvents()` を呼ぶ
2. Repositoryが `created_at DESC` で返す
3. 画面がカード形式で描画する

## 7. 品質特性

- 保守性: 保存層を `storage` に集約し、同期実装時の差し替えを局所化する
- 可用性: 権限拒否や位置取得失敗でも主要フローを継続する
- 性能: 一覧取得を降順インデックスで高速化する
- プライバシー: MVPで外部送信を行わず端末ローカルに限定する

## 8. 将来拡張ポイント

- `SyncService` を追加し、`storage` と同期キューを分離
- `event` に `synced`, `remote_photo_url`, `transcript` を追加
- 家族共有時に認証・アクセス制御層を追加
