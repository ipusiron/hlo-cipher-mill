<!--
---
id: day137
slug: hlo-cipher-mill
title: "HLO Cipher Mill"
subtitle_ja: "手回し式紙テープ暗号機でXORと復号の仕組みを確かめる"
subtitle_en: "Explore XOR and decryption with a hand-cranked paper tape cipher machine"
description_ja: "段ボールの3D暗号機を回し、紙テープの穴と鍵ピンを比べてXORの仕組みを試せます。ピンを1本変え、二進数と文字がどう変わるかを追い、出力テープを同じ鍵で復号できます。"
description_en: "Turn a 3D cardboard cipher machine and compare paper tape holes with key pins to see XOR in action. Flip a pin, trace the bits back to a letter and feed the output tape through again to recover your message."
category_ja:
  - 古典暗号
  - データ表現
  - 可視化
category_en:
  - Classical Cryptography
  - Data Representation
  - Visualization
difficulty: 2
tags:
  - xor
  - paper-tape
  - binary
  - cipher-machine
  - symmetric-key
  - interactive-learning
repo_url: "https://github.com/ipusiron/hlo-cipher-mill"
demo_url: "https://ipusiron.github.io/hlo-cipher-mill/"
hub: true
---
-->

[English](README.en.md) · 日本語

# HLO Cipher Mill - 手回し式紙テープ暗号機でXORと復号の仕組みを確かめる

![GitHub Repo stars](https://img.shields.io/github/stars/ipusiron/hlo-cipher-mill?style=social)
![GitHub forks](https://img.shields.io/github/forks/ipusiron/hlo-cipher-mill?style=social)
![GitHub last commit](https://img.shields.io/github/last-commit/ipusiron/hlo-cipher-mill)
![GitHub license](https://img.shields.io/github/license/ipusiron/hlo-cipher-mill)
[![GitHub Pages](https://img.shields.io/badge/demo-GitHub%20Pages-blue?logo=github)](https://ipusiron.github.io/hlo-cipher-mill/?lang=ja)

**Day137 - 生成AIで作るセキュリティツール200**

同じAを9回入力すると、なぜ9文字目は1文字目と同じ文字になるのでしょうか？
ハンドルを回し、紙テープの穴と鍵ドラムのピンを見比べてみましょう。

HLO Cipher Mill（サイファーミル）は、Hacking Lab Onlineの手回し暗号機です。
コーヒーミルのように赤いハンドルを回すと、暗号文を打ち抜いた紙テープが出てきます。
正面の銘板には、Day137にちなんだ型式「HLO-137」を刻みました。[背面の刻印](assets/ja/nameplate.png)も見てみてください。

## 🌐 デモページ

[HLO Cipher Millを開く](https://ipusiron.github.io/hlo-cipher-mill/?lang=ja) · [音付きの操作動画を見る](https://ipusiron.github.io/hlo-cipher-mill/assets/ja/hand-crank.mp4)

手元で動かす場合は、[ZIPファイル](https://github.com/ipusiron/hlo-cipher-mill/archive/refs/heads/main.zip)を展開し、index.htmlをブラウザーで開きます。
右上の「EN」で英語に、「JA」で日本語に切り替わります。
鍵の設定、処理中の文字、模型の向きは変わりません。

## 📸 スクリーンショット

![1文字目のAをSに変換した直後。下のテープには左端と右の2列に穴がある](assets/ja/first-letter.png)

[スマートフォン幅の画面](assets/ja/mobile.png) · [3方向から見た模型](assets/ja/views.png) · [右側面から見たハンドルの動き](assets/ja/crank-motion.png)

[正面と背面の刻印を見比べる](assets/ja/letterpress.png) · [上下の反転式文字盤を1/3倍速で見る](https://ipusiron.github.io/hlo-cipher-mill/assets/ja/split-flap.mp4)

紙を送ると、いったん上下の文字が消えます。
右上に入力文字がそろい、穴を打つ段階で右下に出力文字が現れます。
計算中の無地の札と、空白を表す「␣」を見比べてください。

## 📖 使い方

赤い握りを1回押して、2文字目の穴と計算結果を見比べます。次に、出力の紙テープを使って元の文に戻します。

### 2文字目の穴はどこに開くか

1. 「正面」を選ぶ。すでに1文字目のAがSに変換されている。
2. 「ハンドルを回す」を1回押す。ドラムが2段目に進み、下のテープの中央と右端に穴が開く。
3. 模型のすぐ下を読む。中央の4と右端の1を足すと5。出力はAから5番目のEになる。「回転中…」が「ハンドルを回す」に戻ったら、次の文字に進める。
4. 「最後まで」を押す。8段のドラムが1周し、9文字目で1段目の鍵をもう一度使う。出力はSECURITYS。
5. 「出力テープで復号」を押し、もう一度「最後まで」を押す。鍵が同じなら9文字すべてがAに戻る。

2文字目を打った時点で「原理解説」を開くと、同じ計算を2進数の式（00001 ⊕ 00100 = 00101）で確認できます。
[1文字目のXORの計算](assets/ja/xor.png)も確認できます。
「初期設定に戻す」を押して、[1文字目の計算](assets/ja/calculation.png)を見てみましょう。
穴と鍵ピンを縦に比べ、片方だけが1の列に穴を打ちます。次に、各行を横に読み、1の列にある「足す数」を合計します。

| 行 | 2進数 | 足し算の結果 | 文字 |
|---|---|---|---|
| 穴 | 00001 | 1 | A |
| 鍵ピン | 10010 | 16＋2＝18 | R |
| 出力 | 10011 | 16＋2＋1＝19 | S |

Aから数えて19番目がSです。表の「鍵ピン」で、右端の0を押してみてください。
右端の穴とピンが両方とも1になり、この列の出力は0になります。[変更後の計算](assets/ja/pin-change.png)では、出力の式から「＋1」が消え、16＋2＝18でRに変わります。

今度は「初期設定に戻す」→「一括処理」の順に押し、9文字目で「鍵ピン」の右端の0を押します。
暗号文は「SECURITYS」から「RECURITYR」に変わります。
1文字目と9文字目はどちらもドラムの1段目を使うため、この模型では[両方の文字を計算し直します](assets/ja/recalculated.png)。

## 🔁 暗号文の紙テープを入力に戻す

右上の「モード・入力・鍵」で、暗号化、復号、往復確認を選べます。
「暗号化」では平文から紙テープを作り、「復号」では手元の暗号文を入力します。
「往復確認」では、暗号化した紙テープを自分で入力側に移し、復号結果を元の平文と照合します。

「暗号化」と「往復確認」では、[平文の上の「例文」](assets/ja/setup.png)から3つの文を選べます。鍵はそのままです。平文は選んだ後も編集できます。書きかけの文を残して例文を試したときは、設定画面を閉じる前に「自由入力」を選ぶと、その文に戻れます。

| 例文 | 既定の鍵で比べるところ |
|---|---|
| AAAAAAAAA | 同じAが、ドラムの段ごとにどの文字に変わるか。 |
| TURN LEFT（左に曲がれ） | 1文字目と9文字目のTが、どちらもFになるのはなぜか。 |
| MEET AT TEN（10時集合） | 2文字目と3文字目のEは違う文字に変わる。10文字目のEはどちらと同じになるか。 |

「鍵の例」は暗号化、復号、往復確認のどのモードでも使えます。平文をAAAAAAAAAにそろえて、鍵だけを変えてみましょう。

| 鍵の例 | ドラムの8段 | Aを9文字入れた結果 |
|---|---|---|
| 初期設定 | RDBTSHUX | SECURITYS |
| 同じ文字 | CCCCCCCC | BBBBBBBBB |
| 合言葉 | MIDNIGHT | LHEOHFIUL |
| 短い鍵 | KEYKEYKE | JDXJDXJDJ |

「[ランダム](assets/ja/random-key.png)」を選ぶと、英大文字8文字の鍵ができます。ほかの鍵を選んでから「ランダム」に戻しても、同じ鍵が出ます。新しい鍵に替えるのは「再生成」を押したときだけです。復号するときは、暗号化に使った鍵をそのまま使います。ランダムでも9文字目でドラムが1周します。

選んだ鍵は手で書き換えられます。手入力の途中でほかの鍵を試したら、設定画面を閉じる前に「自由入力」を選ぶと書きかけの鍵に戻れます。ランダムの鍵でセットしたテープなら、「自由入力」を選んでもその鍵が残ります。
例文と同じ「TURN LEFT」、鍵の例と同じ「KEY」を手で入力した場合も、[平文と鍵を最後の文字まで復元](assets/ja/draft-restored.png)できます。

### 同じ鍵で戻るか確かめる

1. 「往復確認」を選ぶ。平文にHELLO!、鍵にKEYを入力して「テープをセット」を押す。
2. 「最後まで」を押す。右の紙テープにC␣UGJGと出る。2文字目は空白なので、大きな穴が1つもない。
3. 「出力テープで復号」を押す。右にあった穴の並びが左の入力に移り、鍵ドラムが先頭に戻る。
4. もう一度「最後まで」を押す。HELLO!に戻り、全6文字が一致する。

同じ鍵で同じ位置から読み直すと、同じ列が2回反転して元の並びに戻ります。
今度は「モード・入力・鍵」を開き、暗号文をそのままにして鍵だけをKEZに変えます。
「テープをセット」→「一括処理」と進むと、復号結果はHEOLO?です。
3文字目と6文字目が変わった理由を、金色の8段の鍵の並びで確かめてください。

- 平文と暗号文は1〜64文字、鍵は1〜8文字です。英字、空白、ピリオド、コンマ、疑問符、感嘆符、ハイフンを使えます。平文・暗号文・鍵の[英小文字](assets/ja/lowercase.png)は、テープをセットすると大文字になります。全角の英字・空白・記号は半角として読みます。復号しても大文字のままです。
- [暗号文の「?」](assets/ja/question-mark.png)は文字番号29の疑問符です。復号するときは「?」もそのまま入力します。
- 鍵が短い場合は8段を埋めるまで繰り返します。KEYならKEYKEYKEとなり、9文字目には先頭のKを使います。
- 「␣」は空白1文字、「·」は未処理です。平文や鍵の先頭と末尾の空白も1文字ずつ数えます。
- 「一括処理」は回転のアニメーションを省いて最後まで進めます。元の平文が分からない暗号文を直接復号したときは、一致の判定は出ません。

[往復確認の操作動画](https://ipusiron.github.io/hlo-cipher-mill/assets/ja/round-trip.mp4) · [設定画面](assets/ja/setup.png) · [空白を含む10文字の照合例](assets/ja/round-trip.png)

## 🎞️ 2本の紙テープの見比べ方

上部の「紙テープ」を押すと、[入力と出力の紙テープ](https://ipusiron.github.io/hlo-cipher-mill/?lang=ja&view=tapes)が左右に並びます。
1行が1文字です。
左から16、8、4、2、1の順に、大きな穴のある列の数を足してください。
両端の小さな穴は、紙を送るためのものです。

「最後まで」を押してから、「文字を表示」のチェックを外します。
右のテープで、1行目と同じ位置に穴が開いているのは何行目ですか？
「暗号機」に戻って、ドラムの段数を確かめてみましょう。

長い紙テープでも、文字の表示や言語を切り替えたときに[読んでいた行](assets/ja/tape-position.png)がそのまま残ります。

[9文字分の表示](assets/ja/paper-tapes.png) · [穴だけの表示](assets/ja/holes-only.png) · [スマートフォン幅の表示](assets/ja/paper-tapes-mobile.png)

## 🎛️ 模型を動かす

ドラッグで見る方向を変え、赤い握りを押すと1文字進みます。
模型にフォーカスがあるときは矢印キーで回転し、Shiftを併用すると5度ずつ動きます。
Homeで斜めの向きに戻り、Enterまたはスペースで1文字進みます。

「斜め」で「ハンドルを回す」を押し、上のローラーと下の受け台を見比べてください。
上の投入口に紙が1行分ずつ入り、下の窓で打った穴が次の回転で受け台に現れます。
最後の1行は、パンチが上がると出力側のローラーだけが回って送り出します。
[1文字だけのとき](assets/ja/single-row.png)も、出力の窓を通り過ぎた紙は下の受け台に出てきます。

「出力テープで復号」を押すと、今度は同じ穴の並びが上の投入口に入ります。
長いテープの全行を見比べるには「紙テープ」を選びます。

[紙を通して暗号化し、同じテープで復号する動画](https://ipusiron.github.io/hlo-cipher-mill/assets/ja/paper-feed.mp4) · [5文字目を打ったところ](assets/ja/paper-feed.png)

## 🔊 パンチの音を聞き比べる

ハンドルを回すと、軸がこすれる音に歯車がかみ合う音が重なります。
文字盤の札が止まると「パタッ」、紙に穴が開くと「ガチャン」と鳴ります。
[2回分の音を聞く（約5秒）](https://ipusiron.github.io/hlo-cipher-mill/assets/punch-or-blank.wav)と、2回目はパンチの音だけが抜けています。

1. 「初期設定に戻す」を押し、ハンドルを1回回す。2文字目はEになり、1回の打ち抜きで穴が2つ開く。
2. 表の「鍵ピン」で、重み4のピンを0に、重み1のピンを1に変える。入力とピンがどちらも00001になる。
3. 「先頭へ」を押し、もう一度回す。今度は出力が空白（␣）になり、パンチは動かない。

操作欄の右端にある効果音スイッチで、[ON](assets/ja/sound-on.png)と[OFF](assets/ja/sound-off.png)を切り替えます。
初期設定はONです。再生中でも、ハンドルの動きを止めずに音を消せます。
「暗号機」と「紙テープ」で設定は共通です。画面が狭いときは、スピーカーの下にONかOFFが表示されます。
端末で動きを減らす設定にすると、回転音を省き、結果だけを短い音で知らせます。
効果音はブラウザー内で合成します。Web Audioが使えない環境でも無音で操作できます。

## 🎯 ユースケース

### この暗号機で試せること

- 穴を1つ減らす。見本の右端の鍵ピンを出すと、入力の穴と重なる。出力の穴が3つから2つに減り、SがRに変わる。
- 紙の送り穴とデータの穴を見分ける。平文Aと鍵Aをセットすると、出力の5列はすべて0になる。両端の小さな送り穴は残る。
- 鍵の繰り返しを探す。平文をAの9文字、鍵をKEYにすると、暗号文はJDXJDXJDJになる。7文字目から9文字目を読むと、8段のドラムがどこで先頭に戻ったかがわかる。

### 授業や自習での使い方

「文字を表示」のチェックを外し、片方が穴の位置を読み上げ、もう片方が文字に戻します。
次に、鍵を1文字変えて復号し、どの位置で元の平文と違ったかを記録します。
[Day029のワンタイムパッド](https://ipusiron.github.io/otp-animation/?lang=ja)と比べると、同じ鍵の段を何度も使う場合と、鍵を一度だけ使う場合の違いを考えられます。

## 🔒 入力した文と鍵の扱い

文と鍵の計算はブラウザー内で完結します。文や鍵はURLやローカルストレージに保存しません。
画面のスクリプトとスタイルは同じ配信元から読み込みます。外部リンクを開くと、リンク先に移動します。

## 🧪 テスト

Node.js 22以上で、フォルダーの直下から次のコマンドを実行します。追加のパッケージは不要です。

```sh
npm test
```

入力32通りと鍵32通りの全1,024組について、穴の位置と復号結果を調べます。日英の表に載せた値も計算し直します。
GitHub Actionsではプッシュとプルリクエストのときに同じテストを実行します。

## 📁 ディレクトリー構造

```text
hlo-cipher-mill/                   # 教材のルート
├── index.html                     # 暗号機と紙テープの画面
├── style.css                      # レイアウト、色、フォーカス表示
├── core.js                        # 文字表、入力検査、鍵の展開、XOR
├── messages.js                    # 日本語と英語の表示文
├── machine.js                     # 3D描画、紙送り、反転式文字盤
├── sound.js                       # ハンドル、歯車、文字盤、パンチの効果音
├── app.js                         # 設定、操作、計算表示と進捗
├── favicon.svg                    # 紙テープのアイコン
├── assets/                        # 説明用の資料
│   ├── screenshot.png             # 共有用の画像（1200×630）
│   ├── punch-or-blank.wav         # 打ち抜く音と空白の比較
│   ├── ja/                        # 日本語の画像と操作動画
│   └── en/                        # 英語の画像と操作動画
├── tests/                         # Node.jsの自動テスト
│   ├── core.test.cjs              # 5ビットの全組み合わせと往復
│   ├── page.test.cjs              # 画面の構造、日英、配色とCSP
│   ├── ui.test.cjs                # 設定画面の鍵・案内・エラー文と全角入力
│   ├── harness.cjs                # ui.test.cjs用の簡易DOM
│   └── readme.test.cjs            # 両言語の表、リンクと識別情報
├── .github/workflows/test.yml     # GitHub Actionsの自動テスト
├── .gitattributes                 # 改行とバイナリーファイルの扱い
├── .gitignore                     # ローカル作業用ファイルの除外
├── .nojekyll                      # GitHub Pagesでの静的配信用の指定
├── package.json                   # テストコマンドと動作環境
├── CLAUDE.md                      # 開発時の注意事項
├── README.md                      # 日本語の使い方
├── README.en.md                   # 英語の使い方
└── LICENSE                        # MITライセンス
```

## 💻 動作環境

フォルダーを展開し、index.htmlをブラウザーで開きます。JavaScriptとCanvasが必要です。
ローカルサーバーを使う場合は、フォルダーの直下で次のコマンドを実行し、ブラウザーで http://127.0.0.1:8000/ を開きます。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

## 📄 ライセンス

[MITライセンス](LICENSE)です。

## 🛠️ このツールについて

「生成AIで作るセキュリティツール200」のDay137です。[プロジェクトの紹介とツール一覧](https://akademeia.info/?page_id=44607)もご覧ください。

画面下部のリンクから、[ハッキング・ラボ・オンライン](https://hackinglab.online/?lang=ja)と[GitHubリポジトリー](https://github.com/ipusiron/hlo-cipher-mill)を別タブで開けます。手元で開いた場合は、GitHubのリンク先が[作者のプロフィール](https://github.com/ipusiron)に変わります。

刻印には端末の書体を使うため、文字の形は環境によって少し変わります。
言語はURLのlang指定、前回の選択、ブラウザーの言語の順に決まります。
ブラウザーの言語が日本語以外なら英語です。
ブラウザーが保存を許可している場合に限り、言語と効果音の設定を端末に保存します。

この模型では5ビットの独自の文字表を使います。
8文字で鍵が繰り返されるため、実際の秘密を守る用途には使えません。
実物の紙送りやパンチの機構は検証していません。

学習の進捗は、[ハッキング・ラボ・オンラインのDay137](https://hackinglab.online/?lang=ja#day137)で記録できます。
