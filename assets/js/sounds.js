// Sons des symboles IPA (fichiers de assets/ipa_sounds/), joués au clic sur un symbole.

// Consonnes : symbole -> fichier dans assets/ipa_sounds/consonants/
const CONSONANT_SOUNDS = {
    "p": "p.ogg",
    "b": "b.ogg",
    "t": "t.ogg",
    "d": "d.ogg",
    "ʈ": "u0288.ogg",
    "ɖ": "u0256.ogg",
    "c": "c.ogg",
    "ɟ": "u025f.ogg",
    "k": "k.ogg",
    "ɡ": "u0261.ogg",
    "q": "q.ogg",
    "ɢ": "u0262.ogg",
    "ʔ": "u0294.ogg",
    "m": "m.ogg",
    "ɱ": "u0271.ogg",
    "n": "n.ogg",
    "ɳ": "u0273.ogg",
    "ɲ": "u0272.ogg",
    "ŋ": "u014b.ogg",
    "ɴ": "u0274.ogg",
    "m̥": "Voiceless_Bilabial_Nasal.ogg",
    "n̥": "Voiceless_Alveolar_Nasal.ogg",
    "ɳ̊": "u0273u030a.wav",
    "ɲ̊": "u0272u030a.ogg",
    "ŋ̊": "u014bu030a.wav",
    "ʙ": "u0299.ogg",
    "r": "r.ogg",
    "ʀ": "u0280.ogg",
    "ɾ": "u027e.ogg",
    "ɽ": "u027d.ogg",
    "ɸ": "u0278.ogg",
    "β": "u03b2.ogg",
    "f": "f.ogg",
    "v": "v.ogg",
    "ⱱ": "Labiodental_flap.ogg",
    "θ": "u03b8.ogg",
    "ð": "xf0.ogg",
    "s": "s.ogg",
    "z": "z.ogg",
    "ʃ": "u0283.ogg",
    "ʒ": "u0292.ogg",
    "ʂ": "u0282.ogg",
    "ʐ": "u0290.ogg",
    "ç": "xe7.ogg",
    "ʝ": "u029d.ogg",
    "x": "x.ogg",
    "ɣ": "u0263.ogg",
    "χ": "u03c7.ogg",
    "ʁ": "u0281.ogg",
    "ħ": "u0127.ogg",
    "ʕ": "u0295.ogg",
    "h": "h.ogg",
    "ɦ": "u0266.ogg",
    "ɬ": "u026c.ogg",
    "ɮ": "u026e.ogg",
    "ʋ": "u028b.ogg",
    "ɹ": "u0279.ogg",
    "ɻ": "u027b.ogg",
    "j": "j.ogg",
    "ɰ": "Voiced_velar_approximant.ogg",
    "l": "l.ogg",
    "ɭ": "u026d.ogg",
    "ʎ": "u028e.ogg",
    "ʟ": "u029f.ogg"
};

// Voyelles : symbole -> fichier dans assets/ipa_sounds/vowels/
const VOWEL_SOUNDS = {
    "i": "Close_front_unrounded_vowel.ogg",
    "y": "Close_front_rounded_vowel.ogg",
    "ɨ": "Close_central_unrounded_vowel.ogg",
    "ʉ": "Close_central_rounded_vowel.ogg",
    "ɯ": "Close_back_unrounded_vowel.ogg",
    "u": "Close_back_rounded_vowel.ogg",
    "ɪ": "Near-close_near-front_unrounded_vowel.ogg",
    "ʏ": "Near-close_near-front_rounded_vowel.ogg",
    "ʊ": "Near-close_near-back_rounded_vowel.ogg",
    "e": "Close-mid_front_unrounded_vowel.ogg",
    "ø": "Close-mid_front_rounded_vowel.ogg",
    "ɘ": "Close-mid_central_unrounded_vowel.ogg",
    "ɵ": "Close-mid_central_rounded_vowel.ogg",
    "ɤ": "Close-mid_back_unrounded_vowel.ogg",
    "o": "Close-mid_back_rounded_vowel.ogg",
    "e̞": "Mid_front_unrounded_vowel.ogg",
    "ø̞": "Mid_front_rounded_vowel.ogg",
    "ə": "Mid-central_vowel.ogg",
    "ɤ̞": "Mid_back_unrounded_vowel.ogg",
    "o̞": "Mid_back_rounded_vowel.ogg",
    "ɛ": "Open-mid_front_unrounded_vowel.ogg",
    "œ": "Open-mid_front_rounded_vowel.ogg",
    "ɜ": "Open-mid_central_unrounded_vowel.ogg",
    "ɞ": "Open-mid_central_rounded_vowel.ogg",
    "ʌ": "Open-mid_back_unrounded_vowel.ogg",
    "ɔ": "Open-mid_back_rounded_vowel.ogg",
    "æ": "Near-open_front_unrounded_vowel.ogg",
    "ɐ": "Near-open_central_vowel.ogg",
    "a": "Open_front_unrounded_vowel.ogg",
    "ɶ": "Open_front_rounded_vowel.ogg",
    "ä": "Open_central_unrounded_vowel.ogg",
    "ɑ": "Open_back_unrounded_vowel.ogg",
    "ɒ": "Open_back_rounded_vowel.ogg"
};

// Symbole -> chemin du fichier. Les symboles sont comparés sous forme décomposée (NFD) :
// les données écrivent « ä » en deux caractères (a + tréma), ce fichier en un seul.
const SOUND_FILES = new Map([
    ...Object.entries(CONSONANT_SOUNDS).map(([symbol, file]) => [symbol.normalize('NFD'), 'assets/ipa_sounds/consonants/' + file]),
    ...Object.entries(VOWEL_SOUNDS).map(([symbol, file]) => [symbol.normalize('NFD'), 'assets/ipa_sounds/vowels/' + file])
]);

function hasIPASound(symbol) {
    return SOUND_FILES.has(symbol.normalize('NFD'));
}

function playIPASound(symbol) {
    const path = SOUND_FILES.get(symbol.normalize('NFD'));
    if (path) {
        // Le navigateur peut refuser la lecture (ex. avant toute interaction) : on l'ignore.
        new Audio(path).play().catch(() => {});
    }
}
