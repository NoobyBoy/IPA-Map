// Fiche d'un pays (drapeau, boutons de langue, tableaux IPA), affichée dans une fenêtre <dialog>.

const countryDialog = document.getElementById('country-dialog');
const countryDetail = document.getElementById('country-detail');
const infoPanel = document.getElementById('info-panel');

let currentInventories = [];
let pressedOutsideDetail = false;

// Inventaires des langues d'un pays, lus dans IPA_DATA (assets/data/ipa-data.js, généré par scripts/build_data.py).
function getCountryInventories(countryCode) {
    return (IPA_DATA.countries[countryCode] || []).map(id => IPA_DATA.inventories[id]);
}

function showCountry(countryCode, countryName) {
    currentInventories = getCountryInventories(countryCode);
    infoPanel.innerHTML = renderCountry(countryCode, countryName, currentInventories);
    openCountryDialog();
    if (currentInventories.length > 0) {
        selectLanguage(0);
    }
}

function renderCountry(countryCode, countryName, inventories) {
    const flagUrl = `https://flagcdn.com/${countryCode.toLowerCase()}.svg`;
    const title = `<h2 id="country-name" class="country-title"><img class="country-flag" src="${flagUrl}" alt="${countryName} Flag"> ${countryName}</h2>`;
    if (inventories.length === 0) {
        return title;
    }

    const buttons = inventories
        .map((inventory, index) => `<button type="button" class="language-btn" data-language-index="${index}">${inventory.name}</button>`)
        .join('');

    return `${title}<div class="language-buttons">${buttons}</div><div id="ipa-display"><div id="ipa-content"></div></div>`;
}

function selectLanguage(index) {
    infoPanel.querySelectorAll('.language-btn').forEach((button, i) => {
        button.classList.toggle('is-active', i === index);
    });
    const inventory = currentInventories[index];
    document.getElementById('ipa-content').innerHTML =
        buildIPAChart([...inventory.consonants, ...inventory.vowels, ...inventory.tones]);
}

function openCountryDialog() {
    if (countryDialog.open) {
        return;
    }
    countryDialog.showModal();
    countryDetail.focus(); // plutôt que le bouton de fermeture, qui afficherait son contour de focus
    // Une entrée d'historique, pour que le bouton « retour » ferme la fiche
    history.pushState({ countryDialog: true }, '');
}

// Vrai si le pointeur est autour de la fiche, et pas sur la barre de défilement de la fenêtre.
function isOutsideDetail(event) {
    const insideScrollArea = event.clientX < countryDialog.getBoundingClientRect().left + countryDialog.clientWidth;
    return event.target === countryDialog && insideScrollArea;
}

countryDialog.addEventListener('pointerdown', event => {
    pressedOutsideDetail = isOutsideDetail(event);
});

countryDialog.addEventListener('click', event => {
    if (isOutsideDetail(event) && pressedOutsideDetail) {
        countryDialog.close();
        return;
    }
    if (event.target.closest('.close')) {
        countryDialog.close();
        return;
    }
    const languageButton = event.target.closest('.language-btn');
    if (languageButton) {
        selectLanguage(Number(languageButton.dataset.languageIndex));
        return;
    }
    const symbol = event.target.closest('.clickable-symbol');
    if (symbol) {
        playIPASound(symbol.dataset.symbol);
    }
});

// Fermeture (croix, clic autour, Échap) : on retire l'entrée d'historique ajoutée à l'ouverture.
countryDialog.addEventListener('close', () => {
    if (history.state && history.state.countryDialog) {
        history.back();
    }
});

window.addEventListener('popstate', () => {
    if (countryDialog.open) {
        countryDialog.close();
    }
});
