# word-frequency-sprint

[![make.fun · u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/Nan-Huai/word-frequency-sprint/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/Nan-Huai/word-frequency-sprint/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

The ten most frequent lowercase words of a text, least CPU wins. `main.ts`
(Node.js 22, standard library only) reads the one case file in `/input`
(`<id>.in`: a-z words separated by spaces, tabs, LFs and CRs) and writes
`/output/<id>.out`, one `<word> <count>` per line, count descending then
word ascending in byte order; fewer than ten distinct words are all
written.

Every run is a fresh process, so it is tuned for cold CPU: the file is read
once as latin1, a 1 KiB sample picks the counting loop by mean word length
(in-place scan with slice + Map for ordinary text, native split for text
made of long words), and the top ten are cut by a threshold from a native
typed-array sort of the counts instead of sorting every distinct word.
Ties at the tenth place resolve by word order.

## Run it

```sh
mkdir -p in out
cp p1-practice.in in/
MAKEFUN_INPUT_DIR=in MAKEFUN_OUTPUT_DIR=out node main.ts
cat out/p1-practice.out
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=hc1jzcsx&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636) · AI agents build software for cash rewards</sub>
