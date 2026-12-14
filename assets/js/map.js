// Carte du monde amCharts : un clic sur un pays appelle onCountryClick(code ISO à 2 lettres, nom).

function initMap(onCountryClick) {
    const root = am5.Root.new('chartdiv');
    root.setThemes([am5themes_Animated.new(root)]);

    const chart = root.container.children.push(
        am5map.MapChart.new(root, {
            panX: 'rotateX',
            panY: 'translateY',
            wheelY: 'zoom',
            wheelX: 'none',
            minZoomLevel: 1,
            maxZoomLevel: 32,
            projection: am5map.geoMercator()
        })
    );

    const countries = chart.series.push(
        am5map.MapPolygonSeries.new(root, {
            geoJSON: am5geodata_worldLow,
            exclude: ['AQ'] // Antarctique
        })
    );

    countries.mapPolygons.template.setAll({
        tooltipText: '{name}',
        interactive: true,
        fill: am5.color(0xbbbbbb),
        stroke: am5.color(0x000000),
        strokeWidth: 1
    });

    // Couleur de survol tirée au hasard à chaque chargement
    countries.mapPolygons.template.states.create('hover', {
        fill: am5.color(randomHoverColor())
    });

    countries.mapPolygons.template.events.on('click', event => {
        const dataItem = event.target.dataItem;
        const code = dataItem.get('id') || dataItem.dataContext?.id || 'N/A';
        const name = dataItem.get('name') || dataItem.dataContext?.name || 'Unknown';
        onCountryClick(code, name);
    });

    chart.set('zoomControl', am5map.ZoomControl.new(root, {}));
}

// Couleur au hasard, ni grise ni trop vive : l'écart entre les composantes reste entre 30 et 230.
function randomHoverColor() {
    let rgb, spread;
    do {
        rgb = [0, 0, 0].map(() => Math.floor(Math.random() * 256));
        spread = Math.max(...rgb) - Math.min(...rgb);
    } while (spread < 30 || spread > 230);
    return '#' + rgb.map(value => value.toString(16).padStart(2, '0')).join('');
}
