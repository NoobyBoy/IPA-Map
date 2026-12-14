// Point d'entrée : police des symboles, carte, panneau du pays et recherche de pays.

document.addEventListener('DOMContentLoaded', () => {
    loadIPAFont();

    const map = initMap(showCountry);
    initCountryPanel(code => map.selectCountry(code));

    const countriesWithData = map.countries.filter(country => getCountryInventories(country.id).length > 0);
    initCountrySearch(countriesWithData, (code, name) => {
        showCountry(code, name);
        map.zoomToCountry(code);
    });
});

// Champ « Find a country » : suggestions tirées de la liste des pays, validation par Entrée ou par une suggestion.
function initCountrySearch(countries, onSelect) {
    const form = document.querySelector('.country-search');
    const input = document.getElementById('country-search-input');
    document.getElementById('country-list').innerHTML = countries
        .map(country => `<option value="${escapeHTML(country.name)}"></option>`)
        .join('');

    // Nom exact d'abord, sinon le premier pays dont le nom commence par le texte saisi
    function findCountry(text) {
        const query = text.trim().toLocaleLowerCase();
        if (!query) {
            return null;
        }
        return countries.find(country => country.name.toLocaleLowerCase() === query)
            || countries.find(country => country.name.toLocaleLowerCase().startsWith(query))
            || null;
    }

    function submit() {
        const country = findCountry(input.value);
        if (country) {
            input.value = '';
            onSelect(country.id, country.name);
        }
    }

    form.addEventListener('submit', event => {
        event.preventDefault();
        submit();
    });

    // Choix d'une suggestion : le navigateur remplace tout le texte d'un coup (pas de inputType « insertText »)
    input.addEventListener('input', event => {
        const isSuggestion = event.inputType === 'insertReplacementText' || event.inputType === undefined;
        const query = input.value.trim().toLocaleLowerCase();
        if (isSuggestion && countries.some(country => country.name.toLocaleLowerCase() === query)) {
            submit();
        }
    });
}
