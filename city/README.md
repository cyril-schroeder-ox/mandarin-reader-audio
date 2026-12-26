# Jiē (街)

A small life game for learning to read Chinese: one street, a flat, a noodle shop, a supermarket, a pharmacy and a metro, all labelled in Chinese. Tap any word for pinyin and meaning. It runs in the browser, works offline after the first visit and installs as an app.

Live: https://cyril-schroeder-ox.github.io/mandarin-reader-audio/city/

It sits in this repository, not under /mandarin-reader/, because Android only offers to install a web app whose path is outside that of one already installed. It shares no data with Dú, apart from playing Dú's recorded clips when they are already on the device.

- `src/js/00-content.js`: dishes, goods, messages, stations. Chinese is written with a space between words.
- `src/data/gloss.json`: words missing from Dú's dictionary, or used here in another sense.
- `src/build.mjs`: builds `city/` and `dist/city/` (Claude artifact). Do not edit the built files by hand.

      node city/src/build.mjs          # rebuild
      node city/src/build.mjs --dict   # after adding words; needs mandarin-reader next to this repository
      sh city/src/assets.sh            # after adding characters: fonts and icons
      npm install playwright && node city/tests/run.mjs

Fonts: Noto Sans SC and Zhi Mang Xing (SIL Open Font License), subset. Meanings from CC-CEDICT (CC BY-SA 4.0), characters from Make Me a Hanzi.
