# IPA Map

An interactive world map displaying the International Phonetic Alphabet (IPA) symbols used in languages across different countries.

**🌐 Try it online:** [https://noobyboy.github.io/IPA-Map/](https://noobyboy.github.io/IPA-Map/)


[![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)](https://html5.org/)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)](https://www.w3.org/Style/CSS/)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

## Overview

IPA Map is a web-based visualization tool that explores the phonetic diversity of languages worldwide. By clicking on any country, users can discover the specific IPA phonemes used in that country's official languages, providing insights into how speech sounds vary across different regions and cultures.

## Features

- **🗺️ Interactive World Map**: Built with amCharts, featuring zoom, pan, and hover effects, plus a country search box
- **🔤 Country-Specific Phonetic Data**: Displays IPA symbols for each country's official languages
- **📊 Readable Charts**:
  - Consonant table and vowel chart showing the phonemes exactly as the language has them (`tʰ`, `t̪`, `ɑ̃`…)
  - An "Other sounds" section for everything outside the main chart: `w`, affricates, clicks, ejectives, diphthongs, tones…
  - Symbols set in Charis SIL, a typeface designed for IPA
- **📦 Bundled Data**: 
  - Phoneme inventories from the PHOIBLE database, preprocessed into a small local file (no download at runtime)
  - One representative inventory per language, with national varieties where PHOIBLE has them (e.g. American, Australian, New Zealand English)
  - Special handling for multilingual countries and language variants
- **🎨 Visual Design**: Dark interface; the country panel opens beside the map, full screen on small screens
- **🔊 Sounds**: Click a symbol (or press Enter on it) to hear it. Symbols with diacritics play the recording of their base symbol
- **🏳️ Country Flags**: Displays national flags alongside country information
- **🌍 Comprehensive Coverage**: All recognized countries and territories with accurate linguistic data

## How It Works

### Data Sources
- **PHOIBLE Database**: Provides comprehensive phoneme inventories for thousands of languages
- **mledoze/countries** (`world-countries` package): Supplies official language information by country
- **Custom Language Mapping**: Special handling for multilingual countries and language variants

All of this is combined by `scripts/build_data.py` into `assets/data/ipa-data.js`, which the page loads like any other script. The site itself never calls an external data API.

### Updating the Data
The data file is generated, not edited by hand. To refresh it (Python 3.8+, no dependencies):
```bash
python scripts/build_data.py
```
The script downloads PHOIBLE and the country list, picks one inventory per language, writes `assets/data/ipa-data.js` and reports languages missing from PHOIBLE. Add `--details` to list the inventory chosen for each language.

Per-country language lists and pinned inventories are set at the top of the script (`COUNTRY_LANGUAGES`, `PINNED_INVENTORIES`, `COUNTRY_INVENTORIES`).

### Technical Implementation
- **Frontend**: Plain HTML, CSS and JavaScript: no framework, no jQuery, no build step
- **Mapping**: amCharts 5 with GeoJSON world data
- **Data Processing**: Python build script (`scripts/build_data.py`), run once to generate the data file
- **Styling**: A single hand-written stylesheet, colors as CSS variables at the top of `main.css`

### Project Structure
```
index.html                 Page skeleton: header with search, map, country panel, footer
assets/css/main.css        All styles
assets/data/ipa-data.js    Generated data: languages per country and their phonemes
assets/js/utils.js         Small shared helpers
assets/js/sounds.js        Symbol-to-audio mapping and playback
assets/js/ipa-chart.js     Sorts an inventory and builds the consonant table, vowel chart and other sounds
assets/js/country-panel.js Country panel: language buttons, opening and closing, back button
assets/js/map.js           amCharts world map
assets/js/app.js           Entry point: wires the map, the panel and the country search
assets/ipa_sounds/         Audio recordings of consonants and vowels
scripts/build_data.py      Builds assets/data/ipa-data.js from PHOIBLE
```
The scripts are plain `<script>` files (not ES modules), so the page also works when `index.html` is opened directly from disk.

## Language Coverage

The map covers all recognized countries and territories, including:
- Major world languages and their regional variants
- Indigenous languages where officially recognized
- Special handling for multilingual countries (e.g., Switzerland, Belgium, Canada)
- Accurate IPA representation using standardized phonetic symbols

## Quick Start

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Internet connection (amCharts, fonts and flags are loaded from CDNs)

### Installation
1. Clone this repository:
   ```bash
   git clone https://github.com/NoobyBoy/IPA-Map.git
   ```

2. Navigate to the project directory:
   ```bash
   cd IPA-Map
   ```

3. Open `index.html` in your web browser:
   ```bash
   # Simply open the file in your preferred browser
   # or use a local server for better development experience
   python -m http.server 8000
   # then visit http://localhost:8000
   ```

### Usage
1. **Explore the Map**: Drag to pan, scroll or use the zoom buttons to zoom
2. **Find a Country**: Click it on the map, or type its name in the search box
3. **Discover Phonetics**: The panel shows each official language's phonemes; switch languages with the buttons at the top
4. **Listen**: Click a symbol to hear it
5. **Close**: Use the × button, Escape or the browser's back button

## Credits

- **PHOIBLE**: Moran, Steven & McCloy, Daniel (eds.), [phoible.org](https://phoible.org). Licensed under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). `assets/data/ipa-data.js` is derived from it and shared under the same license.
- **mledoze/countries**: [github.com/mledoze/countries](https://github.com/mledoze/countries), licensed under ODbL 1.0.
- **Charis SIL** (SIL International) and **Source Sans 3** (Adobe), served by Google Fonts, both under the SIL Open Font License.
- The first version of the page was built on **Dimension** by [HTML5 UP](https://html5up.net), licensed under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) (see `LICENSE.txt`).

## Contributing

Contributions are welcome! Please consider the following:

### Areas for Contribution
- **Language Data**: Help improve phoneme inventories and language mappings
- **UI/UX**: Enhance the user interface and experience

### Guidelines
1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and test thoroughly
4. Submit a pull request with a clear description

### Support

For questions, issues, or suggestions:
1. Check existing [GitHub Issues](https://github.com/NoobyBoy/IPA-Map/issues)
2. Create a new issue with detailed information
3. Join discussions in the repository

---

**Explore the world of phonetics with IPA Map! 🌍🔤**
