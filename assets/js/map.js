// Carte du monde amCharts. Un clic sur un pays appelle onCountryClick(code ISO à 2 lettres, nom).
// Renvoie la liste des pays de la carte et de quoi mettre un pays en évidence ou zoomer dessus.

const MAP_COLORS = {
    land: 0x2d3744,
    hover: 0x4b5a6e,
    selected: 0xf2b54d,
    border: 0x0f1318,
    tooltip: 0x1f2630,
    tooltipBorder: 0x3d4856,
    tooltipText: 0xe6eaf0
};

function initMap(onCountryClick) {
    const root = am5.Root.new('chartdiv');
    root.setThemes([am5themes_Animated.new(root)]);
    // Boutons de zoom aux couleurs de la page
    root.interfaceColors.setAll({
        primaryButton: am5.color(MAP_COLORS.tooltip),
        primaryButtonHover: am5.color(MAP_COLORS.hover),
        primaryButtonDown: am5.color(MAP_COLORS.land),
        primaryButtonText: am5.color(MAP_COLORS.tooltipText),
        primaryButtonStroke: am5.color(MAP_COLORS.tooltipBorder),
        primaryButtonDisabled: am5.color(MAP_COLORS.border),
        primaryButtonTextDisabled: am5.color(MAP_COLORS.hover)
    });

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

    const countrySeries = chart.series.push(
        am5map.MapPolygonSeries.new(root, {
            geoJSON: am5geodata_worldLow,
            exclude: ['AQ'] // Antarctique
        })
    );

    const tooltip = am5.Tooltip.new(root, { getFillFromSprite: false });
    tooltip.get('background').setAll({
        fill: am5.color(MAP_COLORS.tooltip),
        fillOpacity: 0.95,
        stroke: am5.color(MAP_COLORS.tooltipBorder)
    });
    tooltip.label.setAll({
        fill: am5.color(MAP_COLORS.tooltipText),
        fontFamily: '"Source Sans 3", "Segoe UI", sans-serif',
        fontSize: 15
    });
    countrySeries.set('tooltip', tooltip);

    const polygons = countrySeries.mapPolygons.template;
    polygons.setAll({
        tooltipText: '{name}',
        interactive: true,
        cursorOverStyle: 'pointer',
        fill: am5.color(MAP_COLORS.land),
        stroke: am5.color(MAP_COLORS.border),
        strokeWidth: 0.6
    });
    polygons.states.create('hover', { fill: am5.color(MAP_COLORS.hover) });
    polygons.states.create('active', { fill: am5.color(MAP_COLORS.selected) });

    polygons.events.on('click', event => {
        const dataItem = event.target.dataItem;
        const code = dataItem.get('id') || dataItem.dataContext?.id || 'N/A';
        const name = dataItem.get('name') || dataItem.dataContext?.name || 'Unknown';
        onCountryClick(code, name);
    });

    chart.set('zoomControl', am5map.ZoomControl.new(root, {}));

    let selectedPolygon = null;

    // Met un pays en évidence (null : aucun)
    function selectCountry(code) {
        if (selectedPolygon) {
            selectedPolygon.set('active', false);
        }
        const dataItem = code ? countrySeries.getDataItemById(code) : null;
        selectedPolygon = dataItem ? dataItem.get('mapPolygon') : null;
        if (selectedPolygon) {
            selectedPolygon.set('active', true);
        }
    }

    function zoomToCountry(code) {
        const dataItem = countrySeries.getDataItemById(code);
        if (dataItem) {
            countrySeries.zoomToDataItem(dataItem);
        }
    }

    const countries = am5geodata_worldLow.features
        .filter(feature => feature.id !== 'AQ')
        .map(feature => ({ id: feature.id, name: feature.properties.name }))
        .sort((a, b) => a.name.localeCompare(b.name));

    return { countries, selectCountry, zoomToCountry };
}
