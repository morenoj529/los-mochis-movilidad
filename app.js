// Coordenadas aproximadas del centro de Los Mochis, Sinaloa.
const LOS_MOCHIS = [25.7905, -108.9859];

// 1) Creamos el mapa centrado en Los Mochis con zoom 13.
const map = L.map("map").setView(LOS_MOCHIS, 13);

// 2) Capa base de OpenStreetMap.
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

// 3) Capas de trabajo (superpuestas) para organizar información.
const rutasRecomendadas = L.layerGroup().addTo(map);
const puntosDeRiesgo = L.layerGroup().addTo(map);

// 4) Ejemplo simple de ruta recomendada (puedes ajustar puntos después).
L.polyline(
  [
    [25.7960, -108.9960],
    [25.7920, -108.9870],
    [25.7890, -108.9790]
  ],
  {
    color: "#2e7d32",
    weight: 4
  }
)
  .bindPopup("Ruta recomendada")
  .addTo(rutasRecomendadas);

// 5) Ejemplo simple de punto de riesgo.
L.circleMarker([25.7845, -108.9900], {
  radius: 8,
  color: "#b71c1c",
  fillColor: "#e53935",
  fillOpacity: 0.8
})
  .bindPopup("Punto de riesgo")
  .addTo(puntosDeRiesgo);

// 6) Control de capas para encender/apagar grupos.
L.control.layers(
  {},
  {
    "Rutas recomendadas": rutasRecomendadas,
    "Puntos de riesgo": puntosDeRiesgo
  },
  {
    collapsed: false
  }
).addTo(map);

// Contador para crear IDs únicos para cada popup editable.
let markerCounter = 0;

// Genera HTML del popup con textarea + botón Guardar.
function createPopupEditor(markerId, initialText = "") {
  return `
    <div class="popup-editor">
      <label for="desc-${markerId}">Descripción:</label>
      <textarea id="desc-${markerId}" placeholder="Escribe una descripción...">${initialText}</textarea>
      <button type="button" data-save-id="${markerId}">Guardar</button>
    </div>
  `;
}

// 7) Al hacer click en el mapa: agregamos un marcador y abrimos popup editable.
map.on("click", (event) => {
  markerCounter += 1;
  const markerId = markerCounter;

  const marker = L.marker(event.latlng).addTo(map);

  marker.bindPopup(createPopupEditor(markerId));
  marker.openPopup();

  // Guardamos descripción asociada al marcador.
  marker.description = "";

  marker.on("popupopen", () => {
    // Al abrir popup, escuchamos click del botón Guardar.
    const popupElement = marker.getPopup().getElement();
    if (!popupElement) return;

    const textarea = popupElement.querySelector(`#desc-${markerId}`);
    const saveButton = popupElement.querySelector(`[data-save-id="${markerId}"]`);

    // Cargamos texto previo si ya existía una descripción.
    if (textarea) {
      textarea.value = marker.description || "";
    }

    if (saveButton && textarea) {
      saveButton.addEventListener("click", () => {
        marker.description = textarea.value.trim();

        // Reemplazamos popup de edición por popup de lectura.
        const finalText = marker.description || "(Sin descripción)";
        marker.bindPopup(`<strong>Descripción:</strong><br>${finalText}`);
        marker.openPopup();
      });
    }
  });
});
