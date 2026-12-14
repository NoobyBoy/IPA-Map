// Point d'entrée : la carte, et la fin de l'animation d'entrée une fois la page chargée.

document.addEventListener('DOMContentLoaded', () => initMap(showCountry));

window.addEventListener('load', () => {
    setTimeout(() => document.body.classList.remove('is-preload'), 100);
});
