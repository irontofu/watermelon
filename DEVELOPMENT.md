# 🍉 スイカゲーム開発記録

## 📝 プロジェクト概要

このドキュメントは、スイカゲーム（Watermelon Game）の開発過程と実装内容をまとめたものです。

## 🚀 開発の流れ

### 1. 初期実装
- **基本構造の作成**
  - HTML5 Canvas を使用したWebゲームとして実装
  - Matter.js 物理演算ライブラリを導入
  - index.html, style.css, game.js の3ファイル構成

### 2. ゲームメカニクスの実装
- **フルーツシステム**
  - 11種類のフルーツ（さくらんぼ → スイカ）
  - 同じフルーツが接触すると次のレベルに進化
  - マウス/タッチで位置を決めてドロップ

- **物理演算**
  - Matter.js による落下と衝突判定
  - 重力、摩擦、反発係数の調整
  - 壁と床の設定

### 3. 主要な修正と改善

#### 🐛 バグ修正1: ゲームオーバー判定の問題
**問題**: フルーツを落とした瞬間にゲームオーバーになる
**解決策**:
```javascript
// 修正前
if (fruit.position.y < dangerLine && fruit.velocity.y < 0.1) {
    this.endGame();
}

// 修正後
const gracePeriod = 1500; // 1.5秒の猶予時間
const fruitAge = currentTime - (fruit.dropTime || 0);
if (fruitAge < gracePeriod) continue;
if (fruit.position.y < dangerLine && Math.abs(fruit.velocity.y) < 0.5) {
    this.endGame();
}
```
- 新しく落としたフルーツに1.5秒の猶予時間を設定
- マージ後のフルーツにも猶予時間を適用
- 速度判定を緩和（0.1 → 0.5）

#### 🎮 改善1: 次のフルーツ表示の修正
**問題**: 「次のフルーツ」欄に現在落とすフルーツが表示されていた
**解決策**:
```javascript
// currentFruitIndex と nextFruitIndex を分離
this.currentFruitIndex = 0;  // 今落とすフルーツ
this.nextFruitIndex = 0;     // 次に落とすフルーツ

generateNextFruit() {
    this.currentFruitIndex = this.nextFruitIndex;
    this.nextFruitIndex = Math.floor(Math.random() * 5);
    this.drawNextFruit();
}
```

#### 🎨 改善2: フルーツのビジュアル進化

**第1段階: Canvas描画による基本的なフルーツ**
- グラデーション効果
- 各フルーツの特徴（茎、葉、縞模様など）

**第2段階: 画像システムの検討**
- 外部画像URLの使用を試みる
- ローカル画像ファイルの生成ツール作成
- 最終的に画像依存を避ける方針に変更

**第3段階: 顔付きフルーツの実装（最終版）**
```javascript
const FRUITS = [
    { name: 'さくらんぼ', face: 'happy' },     // 😊 幸せそうな笑顔
    { name: 'いちご', face: 'cute' },          // 💕 ハート目
    { name: 'ぶどう', face: 'cool' },          // 😎 サングラス
    { name: 'みかん', face: 'wink' },          // 😉 ウィンク
    { name: 'かき', face: 'sleepy' },          // 😪 眠そう
    { name: 'りんご', face: 'happy' },         // 😊 幸せそう
    { name: 'なし', face: 'surprised' },       // 😲 驚き
    { name: 'もも', face: 'love' },            // 😍 ラブラブ
    { name: 'パイナップル', face: 'cool' },    // 😎 クール
    { name: 'メロン', face: 'rich' },          // 🤑 お金持ち（¥マーク）
    { name: 'スイカ', face: 'big' }            // 👀 大きな目
];
```

#### 🔧 その他の改善
- フルーツが画面外に落ちないよう制限
- タッチムーブイベント追加（モバイル対応）
- マウス位置の適切なリセット
- リスタート時の状態初期化改善

### 4. デプロイメント設定

#### GitHub Actions ワークフロー作成
```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [ main ]
  workflow_dispatch:

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/configure-pages@v4
      - uses: actions/upload-pages-artifact@v3
      - uses: actions/deploy-pages@v4
```

#### ファイル構成の最適化
- 不要なファイルの削除（画像生成ツール、画像管理ファイル）
- .gitignore の追加
- README.md の作成

## 🛠️ 技術的な選択

### なぜMatter.jsを選んだか
- 軽量で高性能な2D物理演算
- 円形の衝突判定が正確
- CDN経由で簡単に導入可能

### なぜCanvas描画にこだわったか
- 画像ファイル不要で配布が簡単
- カスタマイズが容易
- ロード時間の短縮
- オフライン環境でも動作

### 顔システムの実装理由
- オリジナルのスイカゲームらしさ
- 各フルーツに個性を付与
- プレイヤーの感情移入を促進

## 📊 パフォーマンス最適化

1. **描画の最適化**
   - requestAnimationFrame による60FPS維持
   - 必要な部分のみ再描画

2. **物理演算の最適化**
   - 適切な重力値（1.0）
   - 摩擦係数と反発係数の調整

3. **メモリ管理**
   - マージ時の古いフルーツを確実に削除
   - アニメーション配列の適切なクリーンアップ

## 🎯 今後の改善案

- [ ] サウンドエフェクトの追加
- [ ] ハイスコアの保存（LocalStorage）
- [ ] SNSシェア機能
- [ ] 難易度設定
- [ ] フルーツの追加（新種類）
- [ ] マルチプレイヤー対応
- [ ] アチーブメントシステム

## 📝 学んだこと

1. **ゲーム開発における猶予時間の重要性**
   - プレイヤーの操作直後の判定は避ける
   - 適切な遅延とバッファの設定

2. **シンプルな実装の価値**
   - 画像依存を避けることで配布が簡単に
   - Canvas描画で十分な表現力を実現

3. **段階的な改善アプローチ**
   - まず動くものを作る
   - フィードバックを受けて改善
   - 不要な複雑さを避ける

## 🙏 謝辞

このプロジェクトは、オリジナルのスイカゲームにインスパイアされて作成されました。
Matter.js の開発者に感謝します。

---

最終更新: 2024年