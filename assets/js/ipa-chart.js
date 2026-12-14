// Tableau des consonnes et trapèze des voyelles d'un inventaire, générés en HTML.

// Consonnes pulmonaires : chaque case contient la paire [sourde, sonore] ('' quand il n'y a pas de symbole).
const CONSONANT_CHART = {
    columns: ['Bilabial', 'Labiodental', 'Dental', 'Alveolar', 'Post alveolar', 'Retroflex', 'Palatal', 'Velar', 'Uvular', 'Pharyngeal', 'Glottal'],
    rows: ['Plosive', 'Nasal', 'Trill', 'Tap or Flap', 'Fricative', 'Lateral Fricative', 'Approximant', 'Lateral Approximant'],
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

// Position de chaque voyelle dans le trapèze (coordonnées du SVG de 400 × 400).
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
    'ə': { x: 230, y: 200, rounded: false }, 'ɜ': { x: 230, y: 240, rounded: true },
    'ɞ': { x: 260, y: 240, rounded: true }, 'ɐ': { x: 260, y: 290, rounded: false },

    // Postérieures
    'ɯ': { x: 320, y: 55, rounded: false }, 'u': { x: 350, y: 55, rounded: true },
    'ʊ': { x: 290, y: 110, rounded: false }, 'o': { x: 350, y: 155, rounded: true },
    'ɔ': { x: 350, y: 240, rounded: false }, 'ɤ': { x: 320, y: 155, rounded: true },
    'ʌ': { x: 320, y: 240, rounded: false }, 'ɑ': { x: 320, y: 330, rounded: false },
    'ɒ': { x: 350, y: 330, rounded: true }
};

const CONSONANT_SYMBOLS = new Set(CONSONANT_CHART.cells.flat(2).filter(Boolean));
const VOWEL_SYMBOLS = new Set(Object.keys(VOWEL_POSITIONS));

// Regroupe les phonèmes de plusieurs caractères (tʰ, mʲ, aː…) sous le symbole du tableau par lequel ils commencent.
function groupVariants(phonemes, baseSymbols) {
    const variants = {};
    for (const phoneme of phonemes) {
        const base = phoneme[0];
        if (phoneme.length > 1 && baseSymbols.has(base)) {
            (variants[base] ||= []).push(phoneme);
        }
    }
    return variants;
}

function buildIPAChart(phonemes) {
    const present = new Set(phonemes);
    return '<div class="ipa-chart-container">'
        + '<h3 class="ipa-category">Pulmonic Consonants</h3>'
        + buildConsonantTable(present, groupVariants(phonemes, CONSONANT_SYMBOLS))
        + '<h3 class="ipa-category">Vowels</h3>'
        + buildVowelTrapezoid(present, groupVariants(phonemes, VOWEL_SYMBOLS))
        + '</div>';
}

function buildConsonantTable(present, variants) {
    const header = '<tr><th></th>'
        + CONSONANT_CHART.columns.map(column => `<th class="ipa-subcategory" colspan="2">${column}</th>`).join('')
        + '</tr>';

    const rows = CONSONANT_CHART.cells.map((row, index) => {
        const cells = row.flat().map(symbol => buildConsonantCell(symbol, present, variants)).join('');
        return `<tr><td class="ipa-row-label">${CONSONANT_CHART.rows[index]}</td>${cells}</tr>`;
    }).join('');

    return `<div class="ipa-table-wrapper"><table class="ipa-table">${header}${rows}</table></div>`;
}

function buildConsonantCell(symbol, present, variants) {
    if (!symbol) {
        return '<td class="ipa-symbol empty"></td>';
    }

    const badge = variants[symbol]
        ? `<span class="multi-consonant-indicator" data-variants="${variants[symbol].join(', ')}">+</span>`
        : '';

    return `<td class="ipa-symbol ${present.has(symbol) ? 'present' : 'absent'}">`
        + `<div class="consonant-cell-wrapper clickable-symbol" title="${symbol}" data-symbol="${symbol}">`
        + `<span class="base-symbol">${symbol}</span>${badge}`
        + '</div></td>';
}

function buildVowelTrapezoid(present, variants) {
    const vowels = Object.entries(VOWEL_POSITIONS);

    const symbols = vowels.map(([symbol, { x, y }]) => `
        <g class="vowel-symbol ${present.has(symbol) ? 'present' : 'absent'} clickable-symbol" data-symbol="${symbol}" transform="translate(${x}, ${y})">
            <circle cx="0" cy="0" r="15" stroke-width="2"/>
            <text x="0" y="5" text-anchor="middle" font-size="16" font-weight="bold">${symbol}</text>
        </g>`).join('');

    // Pastille « + » seulement sur les voyelles présentes qui ont des variantes
    const badges = vowels
        .filter(([symbol]) => present.has(symbol) && variants[symbol])
        .map(([symbol, { x, y }]) => `
        <span class="multi-vowel-indicator" data-variants="${variants[symbol].join(', ')}" style="left: ${x + 12}px; top: ${y - 12}px;">
            <span class="multi-vowel-badge">+</span>
        </span>`).join('');

    return `
    <div class="vowel-trapezoid-container">
        <svg width="400" height="400" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
            <g>
                <path d="M 70 60 L 330 60 L 330 330 L 200 330 L 70 60 M 197 60 L 268 329 M 115 153 L 330 153 M 160 246 L 330 246" fill="none" stroke="#fff" stroke-width="1.5"/>
                <text x="10" y="60" font-size="12" fill="#fff">Close</text>
                <text x="10" y="160" font-size="12" fill="#fff">Close-mid</text>
                <text x="10" y="250" font-size="12" fill="#fff">Open-mid</text>
                <text x="10" y="340" font-size="12" fill="#fff">Open</text>
                <text x="70" y="25" font-size="12" fill="#fff" text-anchor="middle">Front</text>
                <text x="200" y="25" font-size="12" fill="#fff" text-anchor="middle">Central</text>
                <text x="330" y="25" font-size="12" fill="#fff" text-anchor="middle">Back</text>
            </g>
            ${symbols}
        </svg>
        ${badges}
    </div>`;
}
