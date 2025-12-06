# 3D Hand Gesture Application

Three.jsとNext.jsを使った、ハンドトラッキングによるインタラクティブな3Dアプリケーションです。

## 機能

- ウェブカメラを使用したリアルタイムハンドトラッキング
- 手のジェスチャーで3Dオブジェクトを掴んで動かせる
- 美しい3Dアニメーションとビジュアルエフェクト
- MediaPipe Handsによる高精度な手の検出

## 技術スタック

- **Next.js 14** - Reactフレームワーク
- **TypeScript** - 型安全な開発
- **Three.js** - 3Dグラフィックス
- **React Three Fiber** - ReactでThree.jsを使うためのレンダラー
- **@react-three/drei** - React Three Fiberのヘルパーコンポーネント集
- **MediaPipe Hands** - Googleの手の検出ライブラリ

## セットアップ

### 依存関係のインストール

```bash
npm install
```

### 開発サーバーの起動

```bash
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開きます。

### ビルド

```bash
npm run build
npm start
```

## 使い方

1. アプリケーションを起動すると、ウェブカメラへのアクセス許可を求められます
2. カメラに手を映すと、右上に手の骨格が表示されます
3. 手を動かすと、3D空間に緑色（または金色）のカーソルが表示されます
4. オブジェクトに近づいて手を握る（親指と人差し指をくっつける）とオブジェクトを掴めます
5. 手を開くとオブジェクトを離します

## プロジェクト構造

```
/home/user/kugaku/
├── app/
│   ├── layout.tsx          # アプリケーションレイアウト
│   ├── page.tsx            # メインページ
│   └── globals.css         # グローバルスタイル
├── components/
│   ├── Scene3D.tsx         # 3Dシーンのメインコンポーネント
│   └── InteractiveObject.tsx # 掴めるオブジェクトのコンポーネント
├── hooks/
│   └── useHandTracking.ts  # ハンドトラッキングのカスタムフック
└── package.json
```

## 主な機能の説明

### ハンドトラッキング

`hooks/useHandTracking.ts` でMediaPipe Handsを使用して、手の21個のランドマーク（骨格ポイント）を検出しています。親指の先端と人差し指の先端の距離を測定することで、「掴む」ジェスチャーを認識しています。

### 3Dインタラクション

`components/InteractiveObject.tsx` では、手の位置とオブジェクトの距離を計算し、近くで掴むジェスチャーをすると物理演算的にオブジェクトが手に追従します。離すと重力で元の位置に戻ります。

### ビジュアルエフェクト

- 星空背景
- 動的ライティング（環境光、方向光、ポイントライト）
- メタリックな質感のオブジェクト
- 掴んだときの発光エフェクト

## ライセンス

MIT
