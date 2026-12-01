const div = document.getElementById("mapa");
const nombre = document.getElementById("mapa-nombre");
const rentInfo = document.getElementById("rent-info");
const reset = document.getElementById("mapa-reset");

// ✅ OpenStreetMap en lugar de CARTO (gratis, sin API key)
const map = L.map("mapa").setView([41.3874, 2.1686], 12);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 18,
}).addTo(map);

const estiloBase = { color: "#52565E", weight: 1, fillColor: "#1C1C21", fillOpacity: 0.6 };
const estiloHover = { color: "#F59E0B", weight: 2, fillColor: "#F59E0B", fillOpacity: 0.25 };
const estiloSeleccion = { color: "#F59E0B", weight: 3, fillColor: "#F59E0B", fillOpacity: 0.4 };

let capa = null;
let seleccionado = null;
const capasPorBarrio = {};

function getNombre(feature) {
    const p = feature.properties;
    return p.NOM || p.nom || p.Nom || p.NOM_BARRI || p.nom_barri || "Sin nombre";
}

function seleccionar(layer, desdeTarjeta = false) {
    if (seleccionado) capa.resetStyle(seleccionado);
    seleccionado = layer;
    layer.setStyle(estiloSeleccion);
    layer.bringToFront();

    const barriName = getNombre(layer.feature);
    nombre.textContent = barriName;
    rentInfo.textContent = "Cargando precio...";

    // Quitar clase activa de todas las tarjetas
    document.querySelectorAll(".targeta-barri.targeta-activa")
        .forEach(t => t.classList.remove("targeta-activa"));

    // Activar la tarjeta correspondiente y hacer scroll
    const tarjeta = document.querySelector(`.targeta-barri[data-barri="${CSS.escape(barriName)}"]`);
    if (tarjeta) {
        tarjeta.classList.add("targeta-activa");
        tarjeta.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    if (!desdeTarjeta) {
        fetch(`/api/rent/${encodeURIComponent(barriName)}`)
            .then(resp => resp.json())
            .then(data => {
                if (data.rent_2025 !== null && data.rent_2025 !== undefined) {
                    rentInfo.textContent = `Alquiler medio 2025: ${Math.round(data.rent_2025)} €/mes`;
                } else {
                    rentInfo.textContent = "Precio no disponible";
                }
            })
            .catch(() => { rentInfo.textContent = "Error al cargar el precio"; });
        map.fitBounds(layer.getBounds(), { maxZoom: 14 });
    }
}

function onEachFeature(feature, layer) {
    const nombreBarrio = getNombre(feature);
    capasPorBarrio[nombreBarrio] = layer;

    layer.bindTooltip(nombreBarrio, { sticky: true });
    layer.on({
        mouseover: function (e) {
            if (e.target !== seleccionado) e.target.setStyle(estiloHover);
        },
        mouseout: function (e) {
            if (e.target !== seleccionado) capa.resetStyle(e.target);
        },
        click: function (e) {
            seleccionar(e.target, false);
        },
    });
}

fetch(div.dataset.geo)
    .then(resp => {
        if (!resp.ok) throw new Error("HTTP " + resp.status);
        return resp.json();
    })
    .then(topo => {
        const geo = topojson.feature(topo, topo.objects.barris);
        capa = L.geoJSON(geo, {
            style: estiloBase,
            onEachFeature: onEachFeature
        }).addTo(map);

        const b = capa.getBounds();
        if (b.isValid() && b.getSouth() >= 41 && b.getNorth() <= 42) {
            map.fitBounds(b);
        }
    })
    .catch(err => {
        console.error("Error mapa:", err);
        nombre.textContent = "No se pudo cargar el mapa.";
    });

reset.addEventListener("click", function () {
    if (seleccionado) {
        capa.resetStyle(seleccionado);
        seleccionado = null;
    }
    nombre.textContent = "Ninguno seleccionado";
    rentInfo.textContent = "";
    document.querySelectorAll(".targeta-barri.targeta-activa")
        .forEach(t => t.classList.remove("targeta-activa"));
    if (capa) map.fitBounds(capa.getBounds());
});

// =========================================================
// INTERACCIÓN: Hover en tarjeta → Highlight en mapa
// =========================================================
document.querySelectorAll(".targeta-barri[data-barri]").forEach(function (tarjeta) {
    const nombreBarrio = tarjeta.getAttribute("data-barri");

    tarjeta.addEventListener("mouseenter", function () {
        const layer = capasPorBarrio[nombreBarrio];
        if (layer && layer !== seleccionado) {
            layer.setStyle(estiloHover);
            layer.bringToFront();
        }
    });

    tarjeta.addEventListener("mouseleave", function () {
        const layer = capasPorBarrio[nombreBarrio];
        if (layer && layer !== seleccionado) {
            capa.resetStyle(layer);
        }
    });

    tarjeta.addEventListener("click", function (e) {
        // Si el click es en el enlace "Ver alquiler por año", no activar selección del mapa
        if (e.target.classList.contains("veure-anys") || e.target.closest(".veure-anys")) {
            return;
        }
        if (e.target.tagName === "SUMMARY" || e.target.closest("details")) {
            return;
        }

        const layer = capasPorBarrio[nombreBarrio];
        if (layer) {
            seleccionar(layer, true);
            map.fitBounds(layer.getBounds(), { maxZoom: 14 });
            rentInfo.textContent = "Cargando precio...";
            fetch(`/api/rent/${encodeURIComponent(nombreBarrio)}`)
                .then(resp => resp.json())
                .then(data => {
                    if (data.rent_2025 !== null && data.rent_2025 !== undefined) {
                        rentInfo.textContent = `Alquiler medio 2025: ${Math.round(data.rent_2025)} €/mes`;
                    } else {
                        rentInfo.textContent = "Precio no disponible";
                    }
                })
                .catch(() => { rentInfo.textContent = "Error al cargar el precio"; });
        }
    });
});