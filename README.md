# デザインクエスト　育つハーネス

AIシステムのうちモデル以外のすべてをハーネスと呼びます。デザインを任せるときは、利用者やチームの知見をAIが参照できる形で渡し、検査や承認のガードレールを敷きます。実際に使って分かったことを次の手本や検査に戻すと、仕事をしながらハーネスが育ちます。

## 発表用PowerPoint「デザインハーネスの育て方」

ゲームを使わずに話せる全12枚、約15分の資料です。申込フォームの修正例とクラシル、LayerXの事例を通して、レビューで得た知見を次の仕事に生かす方法を説明します。

- [PowerPointをダウンロード](https://github.com/orimoaides/orimo-harness/raw/refs/heads/main/docs/design-harness.pptx)
- [スライドと発表原稿、出典を読む](docs/presentation.md)

## ゲーム版

オレンジ髪のおりも先生の授業、赤髪の冒険者が歩く町、他社の事例図書館、AIフクロウとの四択クイズがある発表用RPGです。

- [HTMLを手元で遊ぶ](dist/index.html)。保存したファイルをブラウザで開くと、画像・フォント・音楽を含めてオフラインで遊べます。出典リンクを開くときはネット接続が必要です。
- [発表原稿、全問題と出典](docs/talk.md)
- [遊び方](docs/play.md)
- [会社のGoogle Apps Scriptで試す手順](docs/gas.md)

![レビューで得た知見を次に残す授業スライド](docs/preview/lecture.png)

[町のマップを見る](docs/preview/town.jpg)

本編は初級・中級・上級を各10問、7問正解で合格。事例図書館の変化級は3問の寄り道です。回答前にヒントを開けます。回答後は解説と出典を確認できます。

## ファイル構成

| ファイル | 役割 |
|---|---|
| `dist/index.html` | ブラウザで開く1ファイル版 |
| `gas/` | Google Apps ScriptのWebアプリ用 |
| `source/game/lesson.html` | 授業スライド7枚 |
| `source/game/questions.js` | 4択問題、ヒント、事例、参照元 |
| `source/game/game.js` | 授業・歩行・戦闘・記録の進行 |
| `docs/` | 発表と設置の資料 |

進捗と知見帳は、遊んでいるブラウザの保存領域に保持します。AIサービスへの接続やAPIキーは不要です。知見帳はMarkdownで書き出せます。

## 再生成

Python 3とPillowを使います。問題の文章を変更して未収録の文字が増えた場合は、Google Fontsから書体のサブセットを取得します。

```sh
python3 -m pip install -r requirements.txt
python3 source/game/build.py --html dist/index.html --gas gas
```

`dist/index.html` と `gas/` は生成物です。更新する場合は `source/` を編集してから再生成します。組み込んだフォントのライセンスは `source/licenses/` にあります。
