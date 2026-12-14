// Tableaux IPA d'un inventaire : consonnes pulmonaires, trapèze des voyelles et autres sons.
// Chaque phonème est rangé d'après ses lettres de base, sans diacritiques : « t̪ʰ » va dans la case de « t ».

// Consonnes pulmonaires : chaque case contient la paire [sourde, sonore] ('' quand il n'y a pas de symbole).
// Les traits d'union conditionnels (­) coupent les en-têtes longs sur deux lignes.
const CONSONANT_CHART = {
    columns: ['Bi­labial', 'Labio­dental', 'Dental', 'Alveolar', 'Post­alveolar', 'Retro­flex', 'Palatal', 'Velar', 'Uvular', 'Pharyn­geal', 'Glottal'],
    rows: ['Plosive', 'Nasal', 'Trill', 'Tap or flap', 'Fricative', 'Lateral fricative', 'Approximant', 'Lateral approximant'],
    cells: [
        [['p', 'b'], ['', ''], ['', ''], ['t', 'd'], ['', ''], ['ʈ', 'ɖ'], ['c', 'ɟ'], ['k', 'ɡ'], ['q', 'ɢ'], ['', ''], ['ʔ', '']],
        [['', 'm'], ['', 'ɱ'], ['', ''], ['', 'n'], ['', ''], ['', 'ɳ'], ['', 'ɲ'], ['', 'ŋ'], ['', 'ɴ'], ['', ''], ['', '']],
        [['', 'ʙ'], ['', ''], ['', ''], ['', 'r'], ['', ''], ['', ''], ['', ''], ['', ''], ['', 'ʀ'], ['', ''], ['', '']],
        [['', ''], ['', 'ⱱ'], ['', ''], ['', 'ɾ'], ['', ''], ['', 'ɽ'], ['', ''], ['', ''], ['', ''], ['', ''], ['', '']],
        [['ɸ', 'β'], ['f', 'v'], ['θ', 'ð'], ['s', 'z'], ['ʃ', 'ʒ'], ['ʂ', 'ʐ'], ['ç', 'ʝ'], ['x', 'ɣ'], ['χ', 'ʁ'], ['ħ', 'ʕ'], ['h', 'ɦ']],
        [['', ''], ['', ''], ['', ''], ['ɬ', 'ɮ'], ['', ''], ['', ''], ['', ''], ['', ''], ['', ''], ['', ''], ['', '']],
        [['', ''], ['', 'ʋ'], ['', ''], ['', 'ɹ'], ['', ''], ['', 'ɻ'], ['', 'j'], ['', 'ɰ'], ['', ''], ['', ''], ['', '']],
        [['', ''], ['', ''], ['', ''], ['', 'l'], ['', ''], ['', 'ɭ'], ['', 'ʎ'], ['', 'ʟ'], ['', ''], ['', ''], ['', '']]
    ]
};

// Position de chaque voyelle dans le trapèze (coordonnées du SVG). Dans chaque paire, l'arrondie est à droite.
const VOWEL_POSITIONS = {
    // Antérieures
    'i': { x: 70, y: 55, rounded: false }, 'y': { x: 100, y: 55, rounded: true },
    'ɪ': { x: 130, y: 105, rounded: false }, 'ʏ': { x: 160, y: 105, rounded: true },
    'e': { x: 110, y: 155, rounded: false }, 'ø': { x: 140, y: 155, rounded: true },
    'ɛ': { x: 150, y: 240, rounded: false }, 'œ': { x: 180, y: 240, rounded: true },
    'æ': { x: 180, y: 290, rounded: false }, 'ɶ': { x: 220, y: 330, rounded: true },
    'a': { x: 190, y: 330, rounded: false },

    // Centrales
    'ɨ': { x: 197, y: 55, rounded: false }, 'ʉ': { x: 230, y: 55, rounded: true },
    'ɘ': { x: 210, y: 155, rounded: false }, 'ɵ': { x: 240, y: 155, rounded: true },
    'ə': { x: 230, y: 200, rounded: false }, 'ɜ': { x: 230, y: 240, rounded: false },
    'ɞ': { x: 260, y: 240, rounded: true }, 'ɐ': { x: 260, y: 290, rounded: false },

    // Postérieures
    'ɯ': { x: 320, y: 55, rounded: false }, 'u': { x: 350, y: 55, rounded: true },
    'ʊ': { x: 290, y: 110, rounded: true }, 'o': { x: 350, y: 155, rounded: true },
    'ɔ': { x: 350, y: 240, rounded: true }, 'ɤ': { x: 320, y: 155, rounded: false },
    'ʌ': { x: 320, y: 240, rounded: false }, 'ɑ': { x: 320, y: 330, rounded: false },
    'ɒ': { x: 350, y: 330, rounded: true }
};

const CONSONANT_SYMBOLS = new Set(CONSONANT_CHART.cells.flat(2).filter(Boolean));
const VOWEL_SYMBOLS = new Set(Object.keys(VOWEL_POSITIONS));

// Lettres qui rangent une consonne hors du tableau principal
const CLICKS = new Set('ʘǀǃǂǁ');
const IMPLOSIVES = new Set('ɓɗʄɠʛᶑ');
const NASALS = new Set('mɱnɳɲŋɴ');
const STOPS = new Set('pbtdʈɖcɟkɡqɢʔ');
const FRICATIVES = new Set('ɸβfvθðszʃʒʂʐçʝxɣχʁħʕhɦɬɮɕʑ');

// Rubriques de « Other sounds », dans l'ordre d'affichage
const SOUND_GROUPS = [
    ['otherConsonants', 'Other consonants'],
    ['affricates', 'Affricates'],
    ['prenasalized', 'Prenasalized'],
    ['ejectives', 'Ejectives'],
    ['implosives', 'Implosives'],
    ['clicks', 'Clicks'],
    ['otherVowels', 'Other vowels'],
    ['diphthongs', 'Diphthongs'],
    ['tones', 'Tones']
];

const SPEAKER_ICON = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" /><path class="icon-waves" d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" /></svg>';

// Diacritiques combinants et lettres modificatrices (ʰ, ʲ, ʷ, ː, ˤ, ᵐ, ⁿ…)
function isModifier(character) {
    const code = character.codePointAt(0);
    return (code >= 0x0300 && code <= 0x036F)
        || (code >= 0x02B0 && code <= 0x02FF)
        || (code >= 0x1D2C && code <= 0x1D6A)
        || (code >= 0x1D9B && code <= 0x1DBF)
        || code === 0x207F;
}

function baseLetters(phoneme) {
    return [...phoneme].filter(character => !isModifier(character));
}

// Range les phonèmes d'un inventaire : cases du tableau des consonnes, positions du trapèze, autres rubriques.
function sortInventory(inventory) {
    const consonants = {};
    const vowels = {};
    const groups = { tones: [...inventory.tones] };
    const add = (target, key, phoneme) => (target[key] ||= []).push(phoneme);

    for (const phoneme of inventory.consonants) {
        const letters = baseLetters(phoneme);
        if (letters.length === 1 && CONSONANT_SYMBOLS.has(letters[0]) && !phoneme.includes('ʼ')) {
            add(consonants, letters[0], phoneme);
        } else {
            add(groups, consonantGroup(phoneme, letters), phoneme);
        }
    }

    for (const phoneme of inventory.vowels) {
        const letters = baseLetters(phoneme);
        if (letters.length === 1 && VOWEL_SYMBOLS.has(letters[0])) {
            add(vowels, letters[0], phoneme);
        } else {
            add(groups, letters.length > 1 ? 'diphthongs' : 'otherVowels', phoneme);
        }
    }

    // Dans chaque case : le symbole sans diacritique d'abord, puis ses variantes
    for (const cells of [consonants, vowels]) {
        for (const [base, phonemes] of Object.entries(cells)) {
            phonemes.sort((a, b) => (a !== base) - (b !== base) || a.length - b.length || a.localeCompare(b));
        }
    }

    return { consonants, vowels, groups };
}

function consonantGroup(phoneme, letters) {
    if (phoneme.includes('ʼ')) {
        return 'ejectives';
    }
    if (letters.some(letter => CLICKS.has(letter))) {
        return 'clicks';
    }
    if (letters.some(letter => IMPLOSIVES.has(letter))) {
        return 'implosives';
    }
    if (letters.length > 1 && NASALS.has(letters[0]) && (STOPS.has(letters[1]) || FRICATIVES.has(letters[1]))) {
        return 'prenasalized';
    }
    if (letters.length === 2 && STOPS.has(letters[0]) && FRICATIVES.has(letters[1])) {
        return 'affricates';
    }
    return 'otherConsonants';
}

function buildIPAChart(inventory) {
    const { consonants, vowels, groups } = sortInventory(inventory);
    const marginal = new Set(inventory.marginal || []);
    const hasVowelBadges = Object.keys(VOWEL_POSITIONS).some(symbol => (vowels[symbol] || []).length > 1);

    return buildLegend({ hasMarginal: marginal.size > 0, hasVowelBadges })
        + '<section class="chart-section"><h3>Pulmonic consonants</h3>'
        + buildConsonantTable(consonants, marginal)
        + '</section>'
        + '<section class="chart-section"><h3>Vowels</h3>'
        + buildVowelChart(vowels, marginal)
        + buildVowelVariants(vowels, marginal)
        + '</section>'
        + buildOtherSounds(groups, marginal);
}

function buildLegend({ hasMarginal, hasVowelBadges }) {
    const sample = classes => `<span class="phoneme ${classes}" aria-hidden="true">a</span>`;
    const items = [
        `<li>${sample('is-present')} In this language</li>`,
        `<li>${sample('is-absent')} Not in this language</li>`,
        hasMarginal ? `<li>${sample('is-present is-marginal')} Marginal (rare or borrowed)</li>` : '',
        hasVowelBadges ? '<li><span class="legend-badge" aria-hidden="true">+</span> Several vowels at this spot, see Vowel variants</li>' : '',
        `<li>${SPEAKER_ICON} Click a symbol to hear it</li>`
    ];
    return `<ul class="chart-legend" aria-label="Legend">${items.join('')}</ul>`;
}

// Un symbole : un bouton s'il a un enregistrement (le sien, sinon celui de son symbole de base), sinon du texte.
function phonemeHTML(symbol, { present = true, marginal = false, fallback = null } = {}) {
    const classes = `phoneme ${present ? 'is-present' : 'is-absent'}${marginal ? ' is-marginal' : ''}`;
    const text = escapeHTML(symbol);
    const sound = hasIPASound(symbol) ? symbol : (fallback && hasIPASound(fallback) ? fallback : null);
    if (!sound) {
        return `<span class="${classes}">${text}</span>`;
    }
    const hint = sound === symbol ? '' : ` title="Plays the recording of [${escapeHTML(sound)}]"`;
    const label = present ? '' : ` aria-label="${text}, not in this language"`;
    return `<button type="button" class="${classes}" data-sound="${escapeHTML(sound)}"${hint}${label}>${text}</button>`;
}

function buildConsonantTable(consonants, marginal) {
    const header = '<thead><tr><td></td>'
        + CONSONANT_CHART.columns.map(column => `<th scope="colgroup" colspan="2">${column}</th>`).join('')
        + '</tr></thead>';

    const rows = CONSONANT_CHART.cells.map((row, rowIndex) => {
        const cells = row.flatMap(pair => pair.map((symbol, voiced) => {
            const placeStart = voiced === 0 ? ' class="place-start"' : '';
            return `<td${placeStart}>${symbol ? consonantCell(symbol, consonants[symbol], marginal) : ''}</td>`;
        })).join('');
        return `<tr><th scope="row">${CONSONANT_CHART.rows[rowIndex]}</th>${cells}</tr>`;
    }).join('');

    return `<div class="table-scroll"><table class="consonant-table">${header}<tbody>${rows}</tbody></table></div>`;
}

// Case présente : les phonèmes de la langue (t, tʰ, t̪…). Case absente : le symbole du tableau, en grisé.
function consonantCell(symbol, phonemes, marginal) {
    if (!phonemes) {
        return phonemeHTML(symbol, { present: false });
    }
    return phonemes.map(phoneme => phonemeHTML(phoneme, { marginal: marginal.has(phoneme), fallback: symbol })).join('');
}

function buildVowelChart(vowels, marginal) {
    const symbols = Object.entries(VOWEL_POSITIONS).map(([symbol, { x, y, rounded }]) => {
        const phonemes = vowels[symbol];
        const shown = phonemes ? phonemes[0] : symbol;
        const sound = hasIPASound(shown) ? shown : (hasIPASound(symbol) ? symbol : null);
        const title = phonemes ? phonemes.join(', ') : `${symbol}, not in this language`;

        let classes = `vowel ${phonemes ? 'is-present' : 'is-absent'}`;
        if (phonemes && phonemes.every(phoneme => marginal.has(phoneme))) {
            classes += ' is-marginal';
        }
        const interactive = sound
            ? ` role="button" tabindex="0" data-sound="${escapeHTML(sound)}" aria-label="${escapeHTML(title)}"`
            : '';
        // Pastille « + » quand la position regroupe plusieurs voyelles (eː, ẽ…), listées sous le trapèze.
        // Elle se place du côté extérieur de la paire, pour ne pas chevaucher la voisine.
        const badge = phonemes && phonemes.length > 1
            ? `<g class="vowel-badge" transform="translate(${rounded ? 13 : -13} -13)"><circle r="7" /><text dy="0.35em">+</text></g>`
            : '';

        return `<g class="${classes}" transform="translate(${x} ${y})"${interactive}>`
            + `<title>${escapeHTML(title)}</title><circle r="15" /><text dy="0.35em">${escapeHTML(shown)}</text>${badge}</g>`;
    }).join('');

    return `
    <div class="vowel-chart">
        <svg viewBox="0 0 380 355" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="Vowel chart">
            <path class="vowel-grid" d="M 70 60 L 330 60 L 330 330 L 200 330 L 70 60 M 197 60 L 268 329 M 115 153 L 330 153 M 160 246 L 330 246" />
            <text class="vowel-axis" x="70" y="22" text-anchor="middle">Front</text>
            <text class="vowel-axis" x="200" y="22" text-anchor="middle">Central</text>
            <text class="vowel-axis" x="330" y="22" text-anchor="middle">Back</text>
            <text class="vowel-axis" x="4" y="64">Close</text>
            <text class="vowel-axis" x="4" y="157">Close-mid</text>
            <text class="vowel-axis" x="4" y="250">Open-mid</text>
            <text class="vowel-axis" x="4" y="334">Open</text>
            ${symbols}
        </svg>
    </div>`;
}

// Voyelles avec diacritiques (longues, nasales…) : affichées en entier sous le trapèze
function buildVowelVariants(vowels, marginal) {
    const variants = Object.keys(VOWEL_POSITIONS).flatMap(base =>
        (vowels[base] || []).filter(phoneme => phoneme !== base).map(phoneme => phonemeHTML(phoneme, { marginal: marginal.has(phoneme), fallback: base })));
    return variants.length ? soundGroupHTML('Vowel variants', variants) : '';
}

function buildOtherSounds(groups, marginal) {
    const rows = SOUND_GROUPS
        .filter(([key]) => groups[key] && groups[key].length > 0)
        .map(([key, label]) => soundGroupHTML(label, groups[key].map(phoneme => phonemeHTML(phoneme, { marginal: marginal.has(phoneme) }))));
    return rows.length ? `<section class="chart-section"><h3>Other sounds</h3>${rows.join('')}</section>` : '';
}

function soundGroupHTML(label, items) {
    return `<div class="sound-group"><h4>${label}</h4><div class="phoneme-list">${items.join('')}</div></div>`;
}

// Police des symboles : Charis SIL (SIL International, licence OFL), servie par Google Fonts.
// Le paramètre text= ne demande que les caractères utilisés ; contrairement aux sous-ensembles standard de
// Google Fonts, il inclut les diacritiques combinants (t̪, n̥…), qui s'afficheraient sinon dans une autre police.
function loadIPAFont() {
    const characters = new Set();
    for (const inventory of Object.values(IPA_DATA.inventories)) {
        for (const phoneme of [...inventory.consonants, ...inventory.vowels, ...inventory.tones]) {
            for (const character of phoneme) {
                characters.add(character);
            }
        }
    }
    for (const symbol of [...CONSONANT_SYMBOLS, ...VOWEL_SYMBOLS]) {
        characters.add(symbol);
    }

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Charis+SIL:wght@400;700&display=swap&text='
        + encodeURIComponent([...characters].sort().join(''));
    document.head.appendChild(link);
}
