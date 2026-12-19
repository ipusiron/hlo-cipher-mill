'use strict';

// Keyed pairs in Japanese, English order. Braces mark parameters. | surrounds a bold phrase.
const translations = {
  modelName: ["HLO Cipher Mill（HLO-137）手回し暗号機の3D模型", "3D model of the HLO Cipher Mill hand-cranked cipher machine (HLO-137)"],
  views: ["見る方向", "Viewing angle"],
  xorTools: ["XORの関連ツール", "Related XOR tools"],
  title: ["HLO Cipher Mill｜手回し式紙テープ暗号機｜Hacking Lab Online", "HLO Cipher Mill – Hand-Cranked Cipher Machine (Hacking Lab Online)"],
  sound: ["効果音", "Sound effects"],
  soundLabel: ["効果音", "Sound"],
  soundNA: ["不可", "N/A"],
  mute: ["音を消す", "Mute sound"],
  unmute: ["音を出す", "Enable sound"],
  noSound: ["この環境では効果音を再生できません", "Sound effects are unavailable in this browser"],
  configure: ["モード・入力・鍵", "Mode, input & key"],
  config: ["紙テープと鍵の設定", "Tape and key settings"],
  operation: ["動作モード", "Operation"],
  encrypt: ["暗号化", "Encrypt"],
  decrypt: ["復号", "Decrypt"],
  round: ["往復確認", "Round trip"],
  encHint: ["平文を入力し、鍵ドラムで暗号文の紙テープを作ります。", "Use the key drum to punch your plaintext into a ciphertext tape."],
  decHint: [
    "復号とは、暗号文を元の文に戻すことです。暗号化したときと同じ鍵を使います。",
    "Decryption turns ciphertext back into the original message. Use the same key you used to encrypt it."
  ],
  roundHint: [
    "紙テープ画面で暗号化し、「出力テープで復号」を押します。復号後に元の平文と比べます。",
    "Encrypt in the Tapes view, then select “Decrypt output tape” to compare the recovered text with the original."
  ],
  decKeep: [
    "出力テープを読み込み済みです。暗号文を変えずに鍵だけ変えると、元の平文との違いを調べられます。",
    "Your output tape is loaded. Keep the ciphertext and change just the key to see where the recovered text differs."
  ],
  decOutput: [
    "暗号文の欄に出力テープの文字を入れました。暗号文を変えずに鍵だけ変えると、元の平文との違いを調べられます。",
    "The ciphertext box now holds your output tape. Keep the ciphertext and change just the key to see where the recovered text differs."
  ],
  keyPresetLabel: ["鍵の例", "Key preset"],
  defaultKey: ["RDBTSHUX　初期設定", "RDBTSHUX · Default"],
  repeatedKey: ["CCCCCCCC　同じ文字", "CCCCCCCC · Repeated letter"],
  wordKey: ["MIDNIGHT　合言葉", "MIDNIGHT · Code word"],
  shortKey: ["KEY　短い鍵", "KEY · Short key"],
  randomKey: ["ランダム", "Random"],
  renewKey: ["再生成", "New key"],
  randomHint: ["ランダムに選んだ英大文字8文字です。復号には同じ鍵を使います。", "Eight random uppercase letters. Use this same key to decrypt the tape."],
  randomError: ["鍵を生成できませんでした。ほかの鍵を選ぶか、手入力してください。", "Could not generate a key. Choose another preset or enter a key."],
  presetLabel: ["例文", "Sample"],
  customText: ["自由入力", "Custom text"],
  repeatedText: ["AAAAAAAAA　同じ文字", "AAAAAAAAA"],
  directionText: ["TURN LEFT　左に曲がれ", "TURN LEFT"],
  meetingText: ["MEET AT TEN　10時集合", "MEET AT TEN"],
  plain: ["平文", "Plaintext"],
  cipher: ["暗号文", "Ciphertext"],
  keyTitle: ["鍵（1〜8文字）", "Key (1–8 characters)"],
  caseHint: [
    "テープをセットすると、英小文字は大文字に、全角の英字・空白・記号は半角になります。",
    "When you load the tape, lowercase letters become uppercase, and full-width letters, spaces and symbols become half-width."
  ],
  alphabetHint: ["使える文字は英字、空白（␣）、. , ? ! - です。", "Use letters A–Z, spaces (␣) and . , ? ! -"],
  keyHint: ["短い鍵は8段を埋めるまで繰り返します。9文字目は1段目に戻ります。", "Short keys repeat to fill the eight rows shown above. Character 9 uses row 1 again."],
  cancel: ["キャンセル", "Cancel"],
  load: ["テープをセット", "Load tape"],
  finish: ["一括処理", "Finish instantly"],
  badLength: ["{field}は1〜{max}文字で入力してください。", "The {field} must be 1 to {max} characters long."],
  badSymbol: ["{field}の{n}文字目は文字表にありません。", "Character {n} of the {field} is not in this alphabet."],
  plainField: ["平文", "plaintext"],
  cipherField: ["暗号文", "ciphertext"],
  keyField: ["鍵", "key"],
  original: ["元の平文", "Original plaintext"],
  recovered: ["復号結果", "Recovered text"],
  swap: ["出力テープで復号", "Decrypt output tape"],
  reencode: ["出力を再暗号化", "Encrypt output tape"],
  customTitle: ["{mode}　{total}文字", "{mode} · {total} characters"],
  singleTitle: ["{mode}　1文字", "{mode} · 1 character"],
  stageOne: ["① 暗号化", "① Encrypt"],
  stageTwo: ["② 復号・照合", "② Decrypt and check"],
  ready: ["1文字目の手前", "Ready for character 1"],
  loaded: ["1文字目から読み取ります。ハンドルを回すか、「最後まで」を押してください。", "Turn the crank or select Play all to start at character 1."],
  checkLoaded: [
    "出力テープを入力側に移しました。「最後まで」か「一括処理」で1段目から復号できます。",
    "Output tape loaded. Select Play all or Finish instantly to decrypt from row 1."
  ],
  loadedTapes: ["1文字目から読み取ります。「1文字進める」か「最後まで」を押してください。", "Select Next character or Play all to start at character 1."],
  startXor: ["1文字進めると演算を表示します。", "Advance one character to see the calculation."],
  passed: ["元の平文と全{total}文字が一致しました。", "All {total} characters match the original."],
  passedOne: ["元の平文と一致しました。", "The character matches the original."],
  differs: ["{total}文字中{count}文字が不一致です。最初の違いは{n}文字目です。", "Mismatches: {count} of {total}. The first is at position {n}."],
  checking: ["元の平文と照合中　{done} / {total}", "Checking against the original · {done} / {total}"],
  encrypted: [
    "暗号化完了。出力テープを同じ鍵で復号すると、元の文に戻ります。",
    "Encrypted. Feed the output tape back in with the same key to decrypt it and recover the original message."
  ],
  decrypted: ["復号完了。照合する元の平文はありません。", "Decrypted. No original plaintext was supplied for comparison."],
  readMatch: ["元の平文の「{c}」と一致しました。", "Matches the original character “{c}”."],
  readDiff: ["元の平文は「{a}」、復号結果は「{c}」です。", "The original was “{a}”. Decryption produced “{c}”."],
  pageRange: ["{from}〜{to}文字目 / 全{total}文字", "Positions {from}–{to} of {total}"],
  changeKey: [
    "「モード・入力・鍵」から暗号化、復号、往復確認を選べます。最初の例は1文字目の処理後、自由設定は1文字目を読む前から始まります。最後まで処理して「出力テープで復号」を押すと、出力の穴の並びをそのまま入力に移し、鍵を先頭に戻します。" +
      "ピンを変えると、その段を使うすべての計算結果が変わります。",
    "Choose Encrypt, Decrypt or Round trip under Mode, input & key. The example starts after character 1. Your own tapes " +
      "start before character 1. Finish the tape and choose Decrypt output tape to feed the same holes back in from row 1. " +
      "Editing pins updates every result that uses that drum row."
  ],
  display: ["表示の切り替え", "Choose a view"],
  machineMode: ["暗号機", "Machine"],
  paperMode: ["紙テープ", "Tapes"],
  tapeTitle: ["入出力の紙テープ", "Input and output tapes"],
  stripHint: ["1行が1文字です。両端の小さな送り穴は数えません。", "One row per character. Ignore the tiny edge holes."],
  inputChar: ["入力文字", "Input character"],
  outputChar: ["出力文字", "Output character"],
  rowNumber: ["文字の位置", "Position"],
  showLetters: ["文字を表示", "Show letters"],
  paperKey: ["· は未処理、␣ は空白", "· Pending ␣ Space"],
  doneCount: ["{total}文字中{done}文字を処理済み", "{done} of {total} processed"],
  pending: ["未処理", "Pending"],
  punchedBits: ["穴の並び {bits}", "Punch pattern {bits}"],
  advanceOne: ["1文字進める", "Next character"],
  badge: ["DAY 137　HLO-137", "DAY 137 · HLO-137"],
  name: ["手回し式紙テープ暗号機", "Hand-Cranked Cipher Machine"],
  alt: [
    "下のボタンで1文字ずつ進め、穴とピンの表で計算を確認できます。",
    "Advance one character at a time with the controls below. The table shows the holes, pins and output bits."
  ],
  feedHint: ["{n}文字目へ。ドラムは{row}段目へ。", "Character {n} · moving to drum row {row}"],
  singleTray: ["1文字分の紙が下の受け台に出ました。", "The tape is on the tray below."],
  trayHint: ["最後の行が出ました。全体は「紙テープ」で。", "Last row out. See all rows in Tapes."],
  viewHint: ["ドラッグで回転。赤い握りで{n}文字目へ。", "Drag to rotate. Tap the red grip for character {n}."],
  firstPunched: ["1文字目を打ちました。穴と金枠のピンを比較", "First letter done. Compare holes and pins."],
  comparePins: ["上の穴と金枠のピンを縦に比べよう", "Compare top holes and gold-framed pins."],
  oneOnly: ["穴かピンが片方だけの列に打ちます。", "Punch for a hole or a pin, never both."],
  noPunchRow: ["全列が一致。穴は開きません。", "All columns match. No holes this time."],
  inFrame: ["金枠の中はドラムの{row}段目です。", "Use row {row} in the gold frame."],
  letterSum: ["{value} → Aから{n}番目の「{c}」", "{value} → {c} (letter {n})"],
  symbolSum: ["{value} → 記号「{c}」", "{value} → symbol {c}"],
  spaceSum: ["穴なし → 0（空白）", "No holes → 0 (space)"],
  turning: ["回転中…", "Turning…"],
  advancing: ["送り中…", "Advancing…"],
  front: ["正面", "Front"],
  angle: ["斜め", "Angle"],
  right: ["右側面", "Right"],
  back: ["背面", "Back"],
  feed: ["紙と鍵を送る", "Advance"],
  compare: ["比べる", "Compare"],
  punch: ["穴を打つ", "Punch"],
  first: ["先頭へ", "Rewind"],
  tapes: ["上が入力、下が出力です。", "The top row shows the input. The bottom row shows the output."],
  rule: ["縦に見て、|片方だけが 1| なら穴を打つ", "Punch a hole if |only one bit in the column is 1|."],
  pinHint: ["1 は「あり」、0 は「なし」。鍵ピンの数字を押すと金枠のピンも動きます。", "1 means present, 0 means absent. Tap a number in the Key pin row to move that pin."],
  readRow: ["横に見て、1 の列の「足す数」を合計", "Add the values above each row’s 1s."],
  reset: ["初期設定に戻す", "Reset all"],
  lesson: ["原理解説　XOR（エックスオア）", "How XOR works (exclusive OR)"],
  xorIntro: [
    "紙テープの穴と鍵ドラムのピンを、同じ列どうしで比べます。あるときは 1、ないときは 0 です。|片方だけが 1 のときに 1 になる|計算を XOR（排他的論理和）といいます。式の ⊕ も「エックスオア」と読みます。",
    "Compare a tape hole with the pin in the same column. A hole or a raised pin counts as 1. XOR (exclusive OR) gives |1 " +
      "when exactly one input is 1|. The symbol ⊕ means XOR."
  ],
  truth: ["穴とピンの4通り", "Four ways to pair a hole and a pin"],
  hole: ["穴", "Hole"],
  pin: ["鍵ピン", "Key pin"],
  output: ["出力", "Output"],
  action: ["パンチの動き", "Action"],
  noPunch: ["打たない", "Skip"],
  yesPunch: ["打つ", "Punch"],
  xorKey: [
    "式の中央の5桁が鍵です。ピンが 0 の列はそのまま、1 の列は 0 と 1 が入れ替わります。同じ鍵でもう一度反転すると元に戻ります。",
    "The middle group of five bits is the key. A 0 leaves the input bit unchanged. A 1 flips it. Apply the same key again " +
      "to undo the flips."
  ],
  try: [
    "|試してみよう|　初期設定で、いちばん右のピンを 0 から 1 に変えてみてください。どちらも 1 になると、出力はどう変わりますか？",
    "|Try it.| On the first character with the default settings, change the rightmost pin from 0 to 1. What happens to the " +
      "output when both bits are 1?"
  ],
  related: ["関連ツール", "Related tools"],
  newTab: ["別タブで開きます", "Links open in a new tab"],
  otpIntro: [
    "この模型では8文字で鍵が一周します。Day029では、鍵を一度だけ使うワンタイムパッドを試せます。",
    "The key repeats every eight characters in this model. Day029 lets you try a one-time pad, where you use the key only once."
  ],
  otp: ["XORを1ビットずつ試す", "Try XOR one bit at a time"],
  otpTab: ["「XORの基礎」を選ぶ", "Select “XOR Basics”."],
  neural: ["神経回路でXORを作る", "Build XOR with perceptrons"],
  neuralTab: ["「③ パーセプトロンXOR」を選ぶ", "Select “③ Perceptron XOR”."],
  gates: ["XORとORを比べる", "Compare XOR and OR"],
  gatesHint: ["両方が 1 のときの違いを見る", "What if both inputs are 1?"],
  alphabet: ["穴を文字に変えるには？", "How do holes represent characters?"],
  weights: [
    "穴があれば足す数を「重み」といいます。左から 16、8、4、2、1 です。A は右端だけに穴があるので 1。S は 16、2、1 に穴があるので 19 です。小さな送り穴は数えません。",
    "The columns have weights of 16, 8, 4, 2 and 1 from left to right. Add only the weights of the punched columns. A has " +
      "one hole on the right, worth 1. S has three holes worth 16 + 2 + 1 = 19. Ignore the small feed holes along the edges."
  ],
  symbols: ["これは手回し暗号機用に決めた32種類の文字表です。␣ は空白です。", "This model uses its own 32-character alphabet. The symbol ␣ represents a space."],
  controlHelp: ["3D模型の見方と操作", "How do I rotate and operate the model?"],
  pointerHelp: [
    "機械の上を指やマウスで上下左右にドラッグできます。「正面」で紙テープとピンを見比べ、「右側面」でハンドルの回る向きを確かめます。「斜め」で最初の向きに戻ります。見る方向を変えても鍵や文字の位置は変わりません。",
    "Drag in any direction with a finger or mouse. Choose Front to compare holes and pins, Right to watch the crank turn, " +
      "or Angle to return to the initial view. Rotating the model preserves the key and your position on the tape."
  ],
  keyHelp: [
    "模型にフォーカスを移すと、左右の矢印キーで横に回し、上下の矢印キーで見下ろしたり見上げたりできます。Shiftと一緒に押すと5度ずつ動きます。Homeで斜めに戻り、Enterかスペースで1文字進みます。",
    "With the model focused, use the left and right arrow keys to rotate it and the up and down arrow keys to tilt it. " +
      "Hold Shift for 5° steps. Home restores the angled view. Enter or Space advances one character."
  ],
  oneTurn: ["ハンドルの1回転を追ってみる", "What happens in one turn?"],
  feedHelp: [
    "|送る。| 右側面から見て時計回りにハンドルを回します。下にある赤い握りは手前、上、奥の順に動いて下に戻ります。回し始めに紙を1文字分送り、ドラムの手前側が上がる向きに1段（8分の1回転）だけ進めます。金色の枠の中が今回の鍵です。",
    "|Advance.| Viewed from the right, the crank turns clockwise. The red grip moves from the bottom toward the front of " +
      "the machine, then up, back and down. The tape advances one character as the front of the drum rises one row (an " +
      "eighth of a turn). The gold frame marks the current key."
  ],
  readHelp: ["|読む。| 上のテープの穴と、金色のピンが出ている位置を読み取ります。", "|Read.| Find the holes in the top tape and the raised gold pins on the drum."],
  compareHelp: [
    "|比べる。| 各列で、穴とピンが片方だけならパンチを下ろし、紙に押し込んで穴を開けます。両方ある場合も両方ない場合も穴を打ちません。これが排他的論理和（XOR）です。",
    "|Compare.| In each column, the punch lowers and presses into the tape if exactly one bit is 1. If both bits are 1 or " +
      "both are 0, it stays up. This is XOR."
  ],
  checkHelp: [
    "|確かめる。| 出力をもう一度同じ段に通すと、同じ列が2回反転して元の文字に戻ります。",
    "|Check.| Pass the output through the same drum row again. Each flipped bit flips back, restoring the original character."
  ],
  flapHelp: [
    "右上は入力、右下は出力の反転式文字盤です。紙を送ると両方の札がいったん無地になります。紙送りが終わると入力文字がそろい、穴を打つ段階で出力文字の札がめくれます。␣ は空白を表す記号です。",
    "The upper split-flap display shows the input and the lower one shows the output. Both clear as the tape advances. The " +
      "input settles when the tape stops. The output flips into place during the punch step. The symbol ␣ represents a space."
  ],
  example: [
    "最初の例は1文字目を打ち終えた状態で始まります。最初の8段は、A を続けて入れると SECURITY と出るように配列を決めました。9文字目は1段目に戻ります。",
    "The first character has already been punched. The eight rows are set up so eight copies of A produce SECURITY. The " +
      "ninth character uses the first row again."
  ],
  limits: ["この模型で試せることと限界", "Experiments and limitations"],
  millName: [
    "HLO Cipher Mill（サイファーミル）のHLOは、Hacking Lab Onlineの頭文字です。手挽きミルのようにハンドルを回すと、暗号文を打ち抜いた紙テープが出てきます。正面の銘板にある型式「HLO-137」は、" +
      "シリーズの137本目にちなんでいます。",
    "HLO stands for Hacking Lab Online. Turn the handle of the HLO Cipher Mill as you would a hand mill. Out comes a strip " +
      "of paper punched with the ciphertext. The front plate reads HLO-137 for Day 137 of the series."
  ],
  routeHelp: [
    "上の投入口から紙を1文字分ずつ引き込みます。下の窓では、前の行を受け台に送り出してから次の行を打ちます。最後はパンチが離れたあと、出力側だけをもう1行送ります。模型には投入口と受け台に収まる部分が見えます。「紙テープ」で全行を確認できます。",
    "The top rollers draw in one row at a time. Below, the previous row slides onto the tray before the next row is " +
      "punched. After the final punch lifts, only the output advances one more row. The model shows the sections at the " +
      "rollers and tray. Choose Tapes to see every row."
  ],
  modelLimits: [
    "紙テープの穴から見える下地は、入力が紺色、出力が赤茶色です。3D模型は動作原理を示すもので、ハンドルの回転をドラムに伝える間欠送り機構は省略しています。紙送りやパンチの設計と強度は未検証です。実際の秘密を守る用途には使えません。",
    "The holes reveal a navy backing on the input tape and a reddish-brown backing on the output tape. This model " +
      "illustrates the principle. It omits the linkage that advances the drum in steps. The feed and punch mechanisms have " +
      "not been tested on a physical machine. Do not use this cipher to protect real secrets."
  ],
  projectLinks: ["プロジェクトのリンク", "Project links"],
  hubLink: ["ハッキング・ラボ・オンライン", "Hacking Lab Online"],
  authorGitHub: ["作者のGitHub（ipusiron）", "GitHub profile (ipusiron)"],
  repoGitHub: ["GitHub（ipusiron/hlo-cipher-mill）", "GitHub (ipusiron/hlo-cipher-mill)"],
  credit: ["HLO Cipher Mill　／　型式 HLO-137", "HLO Cipher Mill · Model HLO-137"],
  spec: ["5列の紙テープ　・　8段の鍵ドラム", "5-column tape · 8-row key drum"],
  language: ["EN – 英語に切り替える", "JA – Switch to Japanese"],
  orientation: ["水平 {yaw}°　上下 {pitch}°", "Turn {yaw}° · Tilt {pitch}°"],
  input: ["入力", "Input"],
  paper: ["紙テープ", "Tape"],
  key: ["鍵", "Key"],
  drum: ["ドラム", "Drum"],
  row: ["{n}段", "Row {n}"],
  rowCount: ["全8段", "of 8"],
  weight: ["足す数", "Value"],
  keyPin: ["{n}の列の鍵ピン", "Pin in the {n} column"],
  stop: ["停止", "Stop"],
  play: ["通しで再生", "Replay"],
  auto: ["最後まで", "Play all"],
  restart: ["最初から回す", "Restart"],
  next: ["ハンドルを回す", "Turn the crank"],
  binary: ["{n}文字目を2進数で見る", "Character {n} in binary"],
  forward: ["入力 {a} → 出力 {c}", "Input {a} → Output {c}"],
  again: ["同じ鍵で {c} → {a}", "{c} → {a} with the same key"],
  enc: ["暗号にする", "Encrypting"],
  dec: ["元に戻す", "Decrypting"],
  question: ["同じ A を9回打つと、9文字目はどうなる？", "With nine A’s on the tape, what comes out on turn 9?"],
  questionBack: ["同じピンの並びで、元の A に戻る？", "Will the same pins turn the output back into A?"],
  number: ["{n} 文字目　{a} → {c}", "Character {n}  ·  {a} → {c}"],
  reading: ["{n} 文字目　読取中", "Reading character {n}"],
  questionMark: ["「?」も暗号文の1文字です（文字番号{n}）。", "“?” is a ciphertext character with the value {n}."],
  feedNow: ["紙を1文字分送り、ドラムを次の段に合わせます。", "The tape advances one character and the drum turns to the next row."],
  compareNow: ["金色の枠の中を見ます。穴とピンが両方ある列、どちらもない列は 0 です。", "Look inside the gold frame. Matching bits give 0, whether both are 1 or both are 0."],
  lowerNow: ["片方だけが 1 の列で、パンチが下がり、紙に向かって動きます。", "Where the bits differ, the punches lower and move toward the tape."],
  stayUp: ["5列とも同じなので、パンチは動きません。", "All five pairs match. The punches stay up."],
  punched: ["片方だけが 1 の列に穴を打ちました。出力は {c} です。", "The punches cut holes where the bits differed. The output is {c}."],
  blank: ["穴のない行は空白を表します。", "A row with no holes represents a space."],
  recalculated: ["ドラムの{row}段目を使う{positions}文字目を再計算しました。", "Recalculated positions {positions} (key row {row})."],
  pinChange: [
    "「{n}」の列は穴 {a}、ピン {b} → 出力 {bit}。\n{was} から {c} に変わりました。",
    "Column {n} has hole {a} and pin {b} → output {bit}.\nThe character changed from {was} to {c}."
  ],
  repeat: [
    "ドラムが1周して1段目に戻りました。入力も同じ A なので、1文字目と同じ {c} が出ます。",
    "The drum is back at row 1. The input is A again, so the output repeats the first character, {c}."
  ],
  letterOrder: ["A から数えて{n}番目が {c} です。", "Counting from A, {c} is letter number {n}."],
  tryPin: ["表の「鍵ピン」で右端の 0 を押すと？", "What if you press the rightmost 0 in the Key pin row?"],
  both: ["「{n}」の列は穴もピンも 1 なので、出力は 0 です。", "In column {n}, both bits are 1, so the output bit is 0."],
};
