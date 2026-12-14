# IPA Map

An interactive world map of the sounds of human languages. Click a country to see the consonants and vowels of its official languages, written in the International Phonetic Alphabet (IPA), and listen to them.

**Try it: [noobyboy.github.io/IPA-Map](https://noobyboy.github.io/IPA-Map/)**

## Using the map

- **Find a country**: click it on the map, or type its name in the search box at the top. Drag to move the map; scroll or use the + and − buttons to zoom.
- **Pick a language**: the panel shows one button per official language. The line under the buttons gives the number of phonemes and, when PHOIBLE describes a specific variety, its name (for example *Lisbon* for Portuguese in Portugal).
- **Read the charts**:
  - *Pulmonic consonants*: the standard IPA table, with places of articulation as columns and manners as rows. The sounds the language has are highlighted, with their diacritics (`tʰ`, `t̪`, `bː`); the others stay greyed out.
  - *Vowels*: the IPA vowel chart. A `+` on a vowel means the language has several vowels at that spot (long, nasal…). They are all listed under *Vowel variants*.
  - *Other sounds*: what the two charts cannot hold: affricates, prenasalized consonants, ejectives, implosives, clicks, diphthongs, tones, and other consonants such as `w`.
  - Symbols with a dashed outline are marginal: rare, or found only in loanwords.
- **Listen**: click a symbol, or reach it with Tab and press Enter or Space. A symbol with no recording of its own plays the one of its base symbol (`tʰ` plays `t`), and its tooltip says so. A few rare symbols have no recording at all.
- **Close**: the × button, Escape, or the browser's Back button.

## The data

The phonemes come from [PHOIBLE](https://phoible.org), a database of the sound inventories of more than 2,000 languages. The official languages of each country come from [mledoze/countries](https://github.com/mledoze/countries).

`scripts/build_data.py` combines both into a single file, `assets/data/ipa-data.js`, which the page loads like any other script: the site makes no data request while it runs. The file covers 249 countries and territories and 120 languages.

Good to know when reading the charts:

- **One description per language.** PHOIBLE often has several descriptions of the same language, from different sources, and they do not always agree. The script keeps one: a general or standard description rather than a regional one, preferably from a source with a readable notation, and among those the one closest to the others.
- **National varieties** are used where PHOIBLE has them: American, Australian and New Zealand English, Brazilian and European Portuguese.
- **Official languages only.** Regional and minority languages are not shown, and a few official languages are missing or replaced. Each adjustment is listed, with a comment, at the top of the script.

## Running it locally

There is nothing to install and no build step.

```bash
git clone https://github.com/NoobyBoy/IPA-Map.git
cd IPA-Map
python -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly from disk works too: the scripts are plain `<script>` files, not ES modules.

An internet connection is still needed: amCharts, the fonts and the flags are loaded from CDNs.

## Updating the data

`assets/data/ipa-data.js` is generated: don't edit it by hand. To rebuild it (Python 3.8+, standard library only):

```bash
python scripts/build_data.py            # downloads PHOIBLE and the country list, writes the data file
python scripts/build_data.py --details  # also lists the inventory chosen for each language
```

The script reports the languages it could not find in PHOIBLE. To change what a country shows, edit the tables at the top of the script:

| Table | Use it to |
| --- | --- |
| `LANGUAGE_SUBSTITUTIONS` | Replace a generic language code everywhere (e.g. Arabic → Standard Arabic) |
| `COUNTRY_LANGUAGES` | Set the full list of languages of a country |
| `PINNED_INVENTORIES` | Choose the inventory of a language everywhere |
| `COUNTRY_INVENTORIES` | Choose the inventory of a language in one country (national varieties) |

Inventory IDs are PHOIBLE's `InventoryID`s, as printed by `--details`.

## How it is built

Plain HTML, CSS and JavaScript, with no framework. The map is drawn with [amCharts 5](https://www.amcharts.com/). IPA symbols are set in [Charis SIL](https://software.sil.org/charis/), a typeface designed for phonetic transcription, and the rest of the page in [Source Sans 3](https://github.com/adobe-fonts/source-sans).

```
index.html                  Page: header with search, map, country panel, footer
assets/css/main.css         All styles; colors are CSS variables at the top
assets/data/ipa-data.js     Generated data: languages per country and their phonemes
assets/js/utils.js          Small shared helpers
assets/js/sounds.js         Which recording goes with which symbol, and playback
assets/js/ipa-chart.js      Sorts an inventory and builds the consonant table, vowel chart and other sounds
assets/js/country-panel.js  Country panel: language buttons, opening and closing, Back button
assets/js/map.js            The amCharts world map
assets/js/app.js            Entry point: connects the map, the panel and the search box
assets/images/              The logo, and the browser and iOS icons made from it
assets/ipa_sounds/          Recordings of consonants and vowels (.ogg)
scripts/build_data.py       Builds assets/data/ipa-data.js from PHOIBLE and mledoze/countries
```

## Contributing

Issues and pull requests are welcome on [GitHub](https://github.com/NoobyBoy/IPA-Map/issues). To correct the data, change `scripts/build_data.py` and regenerate `assets/data/ipa-data.js` rather than editing the generated file.

## Credits and licenses

- **Phoneme inventories**: PHOIBLE, Moran, Steven & McCloy, Daniel (eds.), [phoible.org](https://phoible.org), licensed under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). `assets/data/ipa-data.js` is derived from it and shared under the same license.
- **Languages by country**: [mledoze/countries](https://github.com/mledoze/countries), licensed under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- **Map**: [amCharts 5](https://www.amcharts.com/), under its free license, which keeps the amCharts logo on the map.
- **Flags**: [flagcdn.com](https://flagcdn.com).
- **Fonts**: Charis SIL (SIL International) and Source Sans 3 (Adobe), served by Google Fonts, both under the SIL Open Font License.
- The first version of the page was built on **Dimension** by [HTML5 UP](https://html5up.net), licensed under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). `LICENSE.txt` is that template's license.
