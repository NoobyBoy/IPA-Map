// Petites fonctions partagées par les autres scripts.

// Échappe un texte avant de l'insérer dans du HTML.
function escapeHTML(text) {
    const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(text).replace(/[&<>"']/g, character => entities[character]);
}

// « 1 vowel », « 2 vowels »
function plural(count, word) {
    return `${count} ${word}${count === 1 ? '' : 's'}`;
}
