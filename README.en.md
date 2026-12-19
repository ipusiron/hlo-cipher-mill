English · [日本語](README.md)

# HLO Cipher Mill - Explore XOR and decryption with a hand-cranked paper tape cipher machine

![GitHub Repo stars](https://img.shields.io/github/stars/ipusiron/hlo-cipher-mill?style=social)
![GitHub forks](https://img.shields.io/github/forks/ipusiron/hlo-cipher-mill?style=social)
![GitHub last commit](https://img.shields.io/github/last-commit/ipusiron/hlo-cipher-mill)
![GitHub license](https://img.shields.io/github/license/ipusiron/hlo-cipher-mill)
[![GitHub Pages](https://img.shields.io/badge/demo-GitHub%20Pages-blue?logo=github)](https://ipusiron.github.io/hlo-cipher-mill/?lang=en)

**Day137 - 200 Security Tools with Generative AI**

Feed nine copies of A into the machine. Why does the ninth output match the first?
Turn the crank and compare the holes in the tape with the pins on the key drum.

The HLO Cipher Mill takes its initials from Hacking Lab Online.
Turn the red handle as you would on a coffee grinder. A paper tape emerges with the ciphertext punched into it.
The model number on the front plate, HLO-137, marks Day 137 of the series. [See the lettering on the back](assets/en/nameplate.png).

## 🌐 Demo

[Open HLO Cipher Mill](https://ipusiron.github.io/hlo-cipher-mill/?lang=en) · [Watch the walkthrough with sound](https://ipusiron.github.io/hlo-cipher-mill/assets/en/hand-crank.mp4)

To run it locally, extract the [ZIP archive](https://github.com/ipusiron/hlo-cipher-mill/archive/refs/heads/main.zip) and open index.html in a browser.
Use **EN** or **JA** in the top right to switch languages.
The machine keeps your pin settings, position on the tape and viewing angle.

## 📸 Screenshots

![The first A becomes S. The output tape has one hole on the left and two on the right.](assets/en/first-letter.png)

[Mobile layout](assets/en/mobile.png) · [Three views](assets/en/views.png) · [Crank motion from the right](assets/en/crank-motion.png)

[Compare the front and back lettering](assets/en/letterpress.png) · [Watch both split-flap displays at one-third speed](https://ipusiron.github.io/hlo-cipher-mill/assets/en/split-flap.mp4)

Both windows clear as the tape advances.
The input appears in the upper window first. The lower window reveals the output during the punch step.
A blank panel means the result is pending. The symbol ␣ represents a space.

## 📖 How to Use

Turn the red handle once and compare the holes in the second row with the calculation. Then use the output tape to recover the original message.

### Where will the next holes appear?

1. Select **Front**. The machine has already turned the first A into S.
2. Select **Turn the crank** once. The drum advances to row 2. Watch the punches cut two holes in the lower tape, one in the middle and one on the right.
3. Look just below the model. The holes give 4 + 1 = 5, so the output is E, the fifth letter. When **Turning…** changes back to **Turn the crank**, you can advance again.
4. Select **Play all**. The drum has eight rows, so the ninth character uses row 1 again. The output reads SECURITYS.
5. Select **Decrypt output tape**, then **Play all**. If the pins stay the same, all nine characters return to A.

With the second character selected, **How XOR works** shows the same calculation in binary, 00001 ⊕ 00100 = 00101.
Look at the [XOR calculation for the first character](assets/en/xor.png).
Select **Reset all** and look at the [first calculation](assets/en/calculation.png).
Read down each column. Punch a hole when exactly one of the two bits is 1.
Now read across each row and add the values above the 1s.

| Row | Binary | Calculation | Letter |
|---|---|---|---|
| Hole | 00001 | 1 | A |
| Key pin | 10010 | 16 + 2 = 18 | R |
| Output | 10011 | 16 + 2 + 1 = 19 | S |

S is the 19th letter of the alphabet. Press the rightmost 0 in the **Key pin** row.
The hole and pin now both read 1, so the output bit in that column becomes 0. In the [updated calculation](assets/en/pin-change.png), the output loses the final +1. That leaves 16 + 2 = 18, which gives R.

Select **Reset all**, then **Finish instantly**. At character 9, press the rightmost 0 in the **Key pin** row.
The ciphertext changes from SECURITYS to RECURITYR. Characters 1 and 9 both use the first row of the drum, so the model [recalculates both letters](assets/en/recalculated.png).

## 🔁 Feed the output tape back in

Select **Mode, input & key**. **Encrypt** takes plaintext and **Decrypt** takes ciphertext.
**Round trip** lets you feed the punched tape back into the reader and compare the recovered text with your original.

In **Encrypt** or **Round trip**, choose a [sample above the plaintext field](assets/en/setup.png). You can edit the text without changing the key. If you typed a draft before trying a sample, choose **Custom text** before closing the dialog to bring it back.

| Sample | What to look for with the default key |
|---|---|
| AAAAAAAAA | Watch how the same A changes as the drum advances. |
| TURN LEFT | Why do both the first and ninth letters turn into F? |
| MEET AT TEN | The E at position 2 and the E at position 3 produce different letters. Which one will the E at position 10 repeat? |

**Key preset** works in all three modes. Keep the message at nine copies of A and change just the key.

| Key preset | Eight drum rows | Output for AAAAAAAAA |
|---|---|---|
| Default | RDBTSHUX | SECURITYS |
| Repeated letter | CCCCCCCC | BBBBBBBBB |
| Code word | MIDNIGHT | LHEOHFIUL |
| Short key (KEY) | KEYKEYKE | JDXJDXJDJ |

Select [**Random**](assets/en/random-key.png) for eight random uppercase letters. If you choose another preset and then **Random** again, the same key returns. Only **New key** generates another set. To decrypt, keep the key you used to encrypt the tape. Even with a random key, the drum returns to row 1 at character 9.

You can edit any key. If you typed a key before trying a preset, choose **Custom text** before closing the dialog to restore your draft. If the tape was loaded with a random key, **Custom text** keeps that key.
You can [restore both fields](assets/en/draft-restored.png) even if you typed TURN LEFT and KEY exactly as they appear in the menus.

### Check the round trip

1. Choose **Round trip**, enter HELLO! and the key KEY, then select **Load tape**.
2. Select **Play all**. The right tape reads C␣UGJG. The second character is a space, so its row has no large holes.
3. Select **Decrypt output tape**. The same holes move to the left tape. The key drum returns to its starting position.
4. Select **Play all** again. The result is HELLO! and all six characters match.

Using the same key from the same starting position flips each affected bit twice.
Try **Mode, input & key** again. Leave the ciphertext in place and change the key to KEZ.
Select **Load tape**, then **Finish instantly**. The result is HEOLO?.
Look at the eight gold key positions to see why only the third and sixth characters changed.

- Enter 1–64 characters for the message and 1–8 for the key. Use letters, spaces, periods, commas, question marks, exclamation marks and hyphens. When you load the tape, [lowercase letters](assets/en/lowercase.png) in the message and key become uppercase. Full-width letters, spaces and symbols are read as half-width. Decryption keeps them uppercase.
- [A question mark in the ciphertext](assets/en/question-mark.png) represents the value 29. Keep it in place when decrypting.
- A short key repeats to fill eight rows. KEY becomes KEYKEYKE, so the ninth character uses K again.
- ␣ represents one space. The dot · marks a pending row. Leading and trailing spaces count in the message and the key.
- **Finish instantly** skips the animation. If you enter ciphertext without a known original, the machine shows the decoded text without a match verdict.

[Watch a round trip](https://ipusiron.github.io/hlo-cipher-mill/assets/en/round-trip.mp4) · [Settings](assets/en/setup.png) · [Compare ten characters including a space](assets/en/round-trip.png)

## 🎞️ Compare the two paper tapes

Select **Tapes** at the top to see the [input and output tapes](https://ipusiron.github.io/hlo-cipher-mill/?lang=en&view=tapes) side by side.
Each row represents one character.
The five columns are worth 16, 8, 4, 2 and 1 from left to right. Add the values of the columns with large holes.
The tiny holes along the edges feed the tape through the machine.

Select **Play all**, then clear **Show letters**.
On the right tape, which other row has holes in the same positions as the first row?
Switch back to **Machine** and check the row number on the drum.

On a long tape, you can [keep your place](assets/en/tape-position.png) while you toggle **Show letters** or switch languages.

[All nine characters](assets/en/paper-tapes.png) · [Holes only](assets/en/holes-only.png) · [Mobile view](assets/en/paper-tapes-mobile.png)

## 🎛️ Moving the model

Drag to rotate the model. Select the red handle to advance one character.
With the model focused, use the arrow keys to rotate it. Hold Shift for 5° steps.
Press Home to restore the angled view. Enter or Space advances one character.

Choose **Angle** and select **Turn the crank**. Watch the rollers at the top draw in one row.
The holes punched in the lower window slide onto the tray on the next turn.
After the last punch lifts, the output rollers turn once more to deliver the final row.
Even a [single character](assets/en/single-row.png) moves past the output window onto the tray below.

Select **Decrypt output tape** to see the same hole patterns go back into the top slot.
Choose **Tapes** to compare every row on a long tape.

[Watch the tape go through the machine twice](https://ipusiron.github.io/hlo-cipher-mill/assets/en/paper-feed.mp4) · [See the fifth row just after punching](assets/en/paper-feed.png)

## 🔊 Listen for the punch

As you turn the crank, listen for the rubbing of the shaft and the clicks of the gear teeth.
The flaps snap into place. The punch makes a heavier clunk as it cuts the paper.
[Listen to two turns (5 seconds)](https://ipusiron.github.io/hlo-cipher-mill/assets/punch-or-blank.wav). Only the first has a punch sound.

1. Select **Reset all** and turn the crank once. The second letter is E. One stroke cuts two holes.
2. In the **Key pin** row, turn off the pin under 4 and turn on the pin under 1. Both the input and the pins now read 00001.
3. Select **Rewind** and turn the crank again. The output is a space (␣). The punch stays up.

Use the sound switch on the right to toggle between [ON](assets/en/sound-on.png) and [OFF](assets/en/sound-off.png).
Sound starts on. You can mute it mid-turn without stopping the crank.
Machine and Tapes share the setting. On narrow screens, look for ON or OFF below the speaker icon.
With reduced motion enabled, you hear only a short cue for the result.
The browser synthesizes the sounds locally. The machine still works silently without Web Audio.

## 🎯 Use cases

### Experiments with the mill

- Add a pin and lose a hole. Raise the rightmost key pin in the first example. It lines up with an input hole. The output drops from three holes to two, turning S into R.
- Tell feed holes from data holes. Load A with the key A. All five data positions in the output are zero. The small holes along the edges remain.
- Find the repeat. Nine copies of A with the key KEY produce JDXJDXJDJ. Look at positions 7 through 9 to see where the eight-row drum resets.

### In a classroom or on your own

Turn off **Show letters**. One person calls out the positions of the holes while a partner recovers the letters.
Next, change a single letter of the key before you decrypt and record which positions differ from the original.
Compare these repeating drum rows with the single-use key in [Day029, OTP Animation](https://ipusiron.github.io/otp-animation/?lang=en).

## 🔒 Handling your input

The browser processes the message and key locally. The tool keeps both out of the URL and local storage.
All scripts and styles load from the same origin. Following an external link opens the linked site.

## 🧪 Tests

With Node.js 22 or later, run the following command from the project root. No additional packages are required.

```sh
npm test
```

The tests check hole patterns and decryption for all 1,024 pairs of five-bit inputs and keys. They also recalculate the examples in both guides.
The GitHub Actions workflow runs the same tests on pushes and pull requests.

## 📁 Directory layout

```text
hlo-cipher-mill/                   # Tool root
├── index.html                     # Machine and Tapes views
├── style.css                      # Layout, colors and focus indicators
├── core.js                        # Alphabet, validation, key expansion and XOR
├── messages.js                    # Japanese and English labels and messages
├── machine.js                     # 3D rendering, tape feed and split flaps
├── sound.js                       # Crank, gear, flap and punch sounds
├── app.js                         # Settings, controls, calculations and progress
├── favicon.svg                    # Paper tape icon
├── assets/                        # Illustrations and recordings
│   ├── screenshot.png             # Social preview (1200 × 630)
│   ├── punch-or-blank.wav         # Punch versus blank audio sample
│   ├── ja/                        # Japanese screenshots and walkthroughs
│   └── en/                        # English screenshots and walkthroughs
├── tests/                         # Node.js test suite
│   ├── core.test.cjs              # All five-bit pairs and round trips
│   ├── page.test.cjs              # Page structure, languages, colors and CSP
│   ├── ui.test.cjs                # Key drafts, hints, error messages and full-width input
│   ├── harness.cjs                # Minimal DOM for ui.test.cjs
│   └── readme.test.cjs            # Examples, links and catalog metadata
├── .github/workflows/test.yml     # GitHub Actions test workflow
├── .gitattributes                 # Line endings and binary formats
├── .gitignore                     # Local file exclusions
├── .nojekyll                      # Static hosting on GitHub Pages
├── package.json                   # Test command and engine requirement
├── CLAUDE.md                      # Development notes
├── README.md                      # Japanese guide
├── README.en.md                   # English guide
└── LICENSE                        # MIT license
```

## 💻 Requirements

Extract the folder and open index.html in a browser with JavaScript and Canvas enabled.
To use a local server, run this command from the project root and open http://127.0.0.1:8000/ in your browser.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

## 📄 License

[MIT License](LICENSE).

## 🛠️ About this tool

This is Day137 of [200 Security Tools with Generative AI](https://akademeia.info/?page_id=44607).
The project overview is in Japanese.

The footer links open [Hacking Lab Online](https://hackinglab.online/?lang=en) and the [GitHub repository](https://github.com/ipusiron/hlo-cipher-mill) in new tabs. In a local copy, the GitHub link opens [the author’s profile](https://github.com/ipusiron).

The lettering uses local fonts, so it may look slightly different on your device.
The machine checks the lang parameter in the URL first, then your saved choice, then the browser language.
Japanese browsers default to Japanese. All others default to English.
The machine remembers your language and sound settings on this device if your browser allows local storage.

This model uses a custom five-bit alphabet.
The key repeats every eight characters. Do not use it to protect real secrets.
The tape feed and punch mechanisms have not been tested on a physical machine.

[Record your progress on the Day137 card in Hacking Lab Online](https://hackinglab.online/?lang=en#day137).
