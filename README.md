# Market Time Clock

東京を基準に、世界主要都市の現在時刻、日付、時差、夏時間の状態を一覧表示するWebアプリです。

## 公開ページ

https://tetsupower01-prog.github.io/market-time-clock/

## 主な機能

- 東京、台北、ロンドン、ニューヨーク、シドニーの現在時刻を表示
- 東京を基準とした時差を表示
- 夏時間、標準時間、夏時間なしの状態を自動判定
- スマートフォンとデスクトップに対応
- PWAとしてホーム画面への追加とオフライン表示に対応

## 使用技術

- HTML
- CSS
- JavaScript
- Web App Manifest
- Service Worker

外部ライブラリやビルドツールは使用していません。

## ローカルでの起動

Service Workerを含む機能を確認する場合は、ローカルサーバーから配信してください。

```powershell
cd market-time-clock
python -m http.server 8000
```

ブラウザで `http://localhost:8000` を開きます。

## 都市の変更

表示都市は `app.js` の `CITIES` 配列で管理しています。都市を追加する場合は、IANAタイムゾーン名を指定してください。

```javascript
{ id: 'paris', name: 'パリ', name_en: 'Paris', timeZone: 'Europe/Paris' }
```

## 注意事項

- 表示時刻は利用端末の時計を基準にしています。
- タイムゾーンと夏時間の判定には、ブラウザの `Intl.DateTimeFormat` とタイムゾーンデータを使用しています。

## ライセンス

[MIT License](LICENSE)
