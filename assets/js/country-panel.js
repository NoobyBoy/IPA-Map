// Fiche d'un pays (drapeau, langues, tableaux IPA) dans un panneau à droite de la carte,
// en plein écran sur les petits écrans. Le bouton « retour » du navigateur la ferme.

const countryPanel = document.getElementById('country-panel');
const countryTitle = document.getElementById('country-name');
const panelBody = document.getElementById('panel-body');

let currentInventories = [];
let onSelectionChange = () => {};

// callback(code du pays affiché, ou null quand le panneau se ferme)
function initCountryPanel(selectionCallback) {
    onSelectionChange = selectionCallback;
}

// Inventaires des langues d'un pays, lus dans IPA_DATA (assets/data/ipa-data.js, généré par scripts/build_data.py).
function getCountryInventories(countryCode) {
    return (IPA_DATA.countries[countryCode] || []).map(id => IPA_DATA.inventories[id]);
}

function showCountry(countryCode, countryName, { fromHistory = false } = {}) {
    currentInventories = getCountryInventories(countryCode);
    countryTitle.innerHTML = `<img class="country-flag" src="https://flagcdn.com/${countryCode.toLowerCase()}.svg" alt=""> ${escapeHTML(countryName)}`;
    panelBody.innerHTML = renderLanguages(currentInventories);
    panelBody.scrollTop = 0;
    if (currentInventories.length > 0) {
        selectLanguage(0);
    }

    // Une entrée d'historique à l'ouverture, pour que « retour » ferme le panneau ; ensuite on la met à jour.
    const state = { country: countryCode, name: countryName };
    if (countryPanel.hidden) {
        countryPanel.hidden = false;
        if (!fromHistory) {
            history.pushState(state, '');
        }
    } else if (!fromHistory) {
        history.replaceState(state, '');
    }

    document.body.classList.add('map-explored');
    onSelectionChange(countryCode);
    countryTitle.focus({ preventScroll: true });
}

function renderLanguages(inventories) {
    if (inventories.length === 0) {
        return '<p class="empty-state">No language data for this territory.</p>';
    }
    const buttons = inventories
        .map((inventory, index) => `<button type="button" class="language-btn" data-language-index="${index}" aria-pressed="false">${escapeHTML(inventory.name)}</button>`)
        .join('');
    return `<div class="language-buttons" role="group" aria-label="Languages">${buttons}</div>`
        + '<p id="inventory-info" class="inventory-info"></p>'
        + '<div id="ipa-content"></div>';
}

function selectLanguage(index) {
    panelBody.querySelectorAll('.language-btn').forEach((button, i) => {
        button.setAttribute('aria-pressed', String(i === index));
    });
    const inventory = currentInventories[index];
    document.getElementById('inventory-info').textContent = describeInventory(inventory);
    document.getElementById('ipa-content').innerHTML = buildIPAChart(inventory);
}

// Ex. « 34 phonemes (20 consonants, 14 vowels) · Source: PHOIBLE, EA »
function describeInventory(inventory) {
    const counts = [plural(inventory.consonants.length, 'consonant'), plural(inventory.vowels.length, 'vowel')];
    if (inventory.tones.length > 0) {
        counts.push(plural(inventory.tones.length, 'tone'));
    }
    const total = inventory.consonants.length + inventory.vowels.length + inventory.tones.length;
    const parts = [`${plural(total, 'phoneme')} (${counts.join(', ')})`];
    if (inventory.dialect) {
        parts.push(`Variety: ${inventory.dialect}`);
    }
    parts.push(`Source: PHOIBLE, ${inventory.source.toUpperCase()}`);
    return parts.join(' · ');
}

function closeCountryPanel() {
    if (countryPanel.hidden) {
        return;
    }
    if (history.state && history.state.country) {
        history.back(); // l'événement popstate cache le panneau
    } else {
        hideCountryPanel();
    }
}

function hideCountryPanel() {
    countryPanel.hidden = true;
    onSelectionChange(null);
}

countryPanel.addEventListener('click', event => {
    if (event.target.closest('.panel-close')) {
        closeCountryPanel();
        return;
    }
    const languageButton = event.target.closest('.language-btn');
    if (languageButton) {
        selectLanguage(Number(languageButton.dataset.languageIndex));
        return;
    }
    const symbol = event.target.closest('[data-sound]');
    if (symbol) {
        playIPASound(symbol.dataset.sound);
    }
});

// Les voyelles du trapèze sont des éléments SVG (role="button") : Entrée et Espace les jouent aussi.
countryPanel.addEventListener('keydown', event => {
    const vowel = event.target.closest('g[data-sound]');
    if (vowel && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        playIPASound(vowel.dataset.sound);
    }
});

document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !countryPanel.hidden && !event.target.closest('input')) {
        closeCountryPanel();
    }
});

// Retour : ferme le panneau. Suivant : rouvre le pays qui était affiché.
window.addEventListener('popstate', event => {
    const state = event.state;
    if (state && state.country) {
        showCountry(state.country, state.name, { fromHistory: true });
    } else if (!countryPanel.hidden) {
        hideCountryPanel();
    }
});
