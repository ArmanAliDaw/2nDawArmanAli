// Estat centralitzat de la interfície
const state = {
  mode: 'select', // 'select' | 'draw'
  selectedItem: null,
  isDraggingItem: false,
  dragOffset: { x: 0, y: 0 },
  isDrawing: false,
  drawStart: { x: 0, y: 0 },
  cursorCoords: { x: 0, y: 0 },
  zoom: 1,
  topZIndex: 10
};

// Referències al DOM
const boardViewport = document.querySelector('.board-viewport');
const board = document.getElementById('planogram-board');
const canvas = document.getElementById('zones-canvas');
const ctx = canvas.getContext('2d');
const statusBar = document.getElementById('status-bar');
const contextMenu = document.getElementById('context-menu');

const btnSelect = document.getElementById('btn-mode-select');
const btnDraw = document.getElementById('btn-mode-draw');
const btnClear = document.getElementById('btn-clear-canvas');
const btnSave = document.getElementById('btn-save');
const btnExport = document.getElementById('btn-export');

// Ajust inicial de resolució del canvas
function resizeCanvas() {
  canvas.width = board.clientWidth;
  canvas.height = board.clientHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// --- PAS 1: Coordenades relatives (ajustades al zoom) i monitoratge ---
function getBoardCoords(e) {
  // TODO: Retornar { x, y } arrodonits relatius a #planogram-board tenint en compte state.zoom
  const xTauler = (e.clientX - board.getBoundingClientRect().left) / state.zoom;
  const yTauler = (e.clientY - board.getBoundingClientRect().top) / state.zoom;
  return { x: Math.round(xTauler), y: Math.round(yTauler) };
}
// TODO: Actualitzar state.cursorCoords en moure el punter pel tauler
// Afegeix un listener pointermove al board perquè actualitzi state.cursorCoords cridant 
// a getBoardCoords(e).
board.addEventListener('pointermove', (e) => {
  state.cursorCoords = getBoardCoords(e);
});


// --- PAS 2: Drag & Drop des del catàleg ---
// TODO: Configurar dragstart a .catalog-item, dragover / drop a board i createPlacedItem(data, x, y)
// 1. Afegeix l'event dragstart als elements .catalog-item per enviar el seu nom 
//   (textContent), tipus(dataset.type) i color(dataset.color). 
// 2. Habilita el drop al #planogram - board i crea dinàmicament un < div class="placed-item" >
//   posicionat  a  les  coordenades  on  l'usuari  ha  deixat  anar  el  ratolí  (centrat 
// respecte al cursor). 
const catalogItems = document.querySelectorAll('.catalog-item');
catalogItems.forEach(item => {
  item.addEventListener('dragstart', (e) => {
    e.dataTransfer.setData('text/plain', JSON.stringify({
      name: item.textContent.trim(),
      type: item.dataset.type,
      color: item.dataset.color
    }));
  });
});

board.addEventListener('dragover', (e) => {
  e.preventDefault();
});

board.addEventListener('drop', (e) => {
  const data = JSON.parse(e.dataTransfer.getData('text/plain'));
  const coords = getBoardCoords(e);
  createPlacedItem(data, coords.x, coords.y);
});

function createPlacedItem(data, x, y) {
  const placedItem = document.createElement('div');
  placedItem.classList.add('placed-item');
  placedItem.textContent = data.name;
  placedItem.dataset.type = data.type;
  placedItem.style.backgroundColor = data.color;
  board.appendChild(placedItem);
  placedItem.style.left = `${x - placedItem.offsetWidth / 2}px`;
  placedItem.style.top = `${y - placedItem.offsetHeight / 2}px`;
}


// --- PAS 3: Selecció i moviment lliure (Pointer Events) ---
// TODO: Gestionar pointerdown, pointermove i pointerup per moure .placed-item


// --- PAS 4: Control per teclat (Keyboard Events) ---
// TODO: Moure amb fletxes (+ Shift per salts de 10px) i esborrar amb Delete/Backspace

// --- PAS 5: Dibuix en Canvas i requestAnimationFrame ---
// TODO: Canvi de modes, dibuix de rectangles amb previsualització, etiquetatge i bucle rAF

// --- PAS 6: ResizeObserver (facings) i WheelEvent (Zoom) ---
// TODO: Observar amplada de .placed-item i implementar Ctrl + Roda del ratolí

// --- PAS 7: Menú contextual personalitzat (contextmenu) ---
// TODO: Mostrar #context-menu amb clic dret i implementar duplicar, portar al davant i eliminar

// --- PAS 8: Importació d'imatges locals (dataTransfer.files + ObjectURL) ---
// TODO: Suportar arrossegar fitxers d'imatge des de l'escriptori al drop del board

// --- PAS 9: Persistència (localStorage), beforeunload i Exportació PNG ---
// TODO: Avís de sortida, desar/carregar estat i exportar composició a PNG