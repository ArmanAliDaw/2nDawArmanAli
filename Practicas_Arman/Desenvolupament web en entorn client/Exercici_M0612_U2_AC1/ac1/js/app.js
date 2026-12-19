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

let savedCanvasSnapshot = null;
// Ajust inicial de resolució del canvas
function resizeCanvas() {
  const tempSnapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
  canvas.width = board.clientWidth;
  canvas.height = board.clientHeight;
  ctx.putImageData(tempSnapshot, 0, 0);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// --- PAS 1: Coordenades relatives (ajustades al zoom) i monitoratge ---
function getBoardCoords(e) {
  // TODO: Retornar { x, y } arrodonits relatius a #planogram-board tenint en compte state.zoom
  const rect = board.getBoundingClientRect();
  return {
    x: Math.round((e.clientX - rect.left) / state.zoom),
    y: Math.round((e.clientY - rect.top) / state.zoom)
  };
}
// TODO: Actualitzar state.cursorCoords en moure el punter pel tauler
// Afegeix un listener pointermove al board perquè actualitzi state.cursorCoords cridant 
// a getBoardCoords(e).
board.addEventListener('pointermove', (e) => {
  state.cursorCoords = getBoardCoords(e);
  console.log(state.cursorCoords);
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
    const productData = {
      name: item.textContent.trim(),
      type: item.dataset.type,
      color: item.dataset.color
    };
    e.dataTransfer.setData('application/json', JSON.stringify(productData));
  });
});

board.addEventListener('dragover', (e) => {
  e.preventDefault();
});

board.addEventListener('drop', (e) => {
  e.preventDefault();
  const coords = getBoardCoords(e);
  const x = Math.max(0, Math.min(coords.x - 50, board.clientWidth - 100));
  const y = Math.max(0, Math.min(coords.y - 25, board.clientHeight - 50));

  if(e.dataTransfer.files && e.dataTransfer.files.length > 0) {
    const file = e.dataTransfer.files[0];
    if(file.type.startsWith('image/')) {
      const objURL = URL.createObjectURL(file);
      const cleanName = file.name.replace(/\.[^/.]+$/, "");
      createPlacedItem({
        Name: cleanName,
        type: 'image',
        color: '#ffffff',
        imageUrl: objURL
      }, x, y);
    }
    return;
  }
  const rawData = e.dataTransfer.getData('application/json');
  if(rawData) {
    const data = JSON.parse(rawData);
    createPlacedItem(data, x, y);
  }else {
    return;
  }

});

function createPlacedItem(data, x, y) {
  const placedItem = document.createElement('div');
  placedItem.className = 'placed-item';
  placedItem.dataset.name = data.name;
  placedItem.dataset.type = data.type;
  placedItem.dataset.color = data.color;
  placedItem.textContent = data.name;
  placedItem.style.backgroundColor = data.color;
  placedItem.style.left = `${x}px`;
  placedItem.style.top = `${y}px`;

  board.appendChild(placedItem);
  itemResizeObserver.observe(placedItem);
  selectItem(placedItem);
  return placedItem;
}

function removePlacedItem(placedItem) {
  if(!placedItem) return;
  if(placedItem.dataset.objURL) {
    URL.revokeObjectURL(placedItem.dataset.objURL)
  }
  itemResizeObserver.unobserve(placedItem)
  placedItem.remove();
  if (state.selectedItem === placedItem) {
    selectItem(null);
  }
}

// --- PAS 3: Selecció i moviment lliure (Pointer Events) ---
// TODO: Gestionar pointerdown, pointermove i pointerup per moure .placed-item
function selectItem(placedItem){
  if (state.selectedItem) {
    state.selectedItem.classList.remove('selected');
  }
  state.selectedItem = placedItem;
  if (placedItem) {
    placedItem.classList.add('selected');
  }
}

board.addEventListener('pointerdown', (e) => {
  if (state.mode !== 'select' || e.button !== 0) {
    return;
  }

  const targetItem = e.target.closest('.placed-item');
  if (!targetItem) {
    selectItem(null);
    return;
  }

  selectItem(targetItem);

  const itemRect = targetItem.getBoundingClientRect();
  const clickOffsetX = (e.clientX - itemRect.left) / state.zoom;

  if (clickOffsetX > targetItem.offsetWidth - 14) {
    return;
  }

  state.isDraggingItem = true;
  state.dragOffset.x = clickOffsetX;
  state.dragOffset.y = (e.clientY - itemRect.top) / state.zoom;

  board.setPointerCapture(e.pointerId);
});

board.addEventListener('pointermove', (e) => {
  if (!state.isDraggingItem || !state.selectedItem) {
    return;
  }

  const coords = getBoardCoords(e);

  state.selectedItem.style.left =
    `${coords.x - state.dragOffset.x}px`;
  state.selectedItem.style.top =
    `${coords.y - state.dragOffset.y}px`;
});

function finishItemDrag(e) {
  state.isDraggingItem = false;

  if (board.hasPointerCapture(e.pointerId)) {
    board.releasePointerCapture(e.pointerId);
  }
}

board.addEventListener('pointerup', finishItemDrag);
board.addEventListener('pointercancel', finishItemDrag);

// --- PAS 4: Control per teclat (Keyboard Events) ---
// TODO: Moure amb fletxes (+ Shift per salts de 10px) i esborrar amb Delete/Backspace
window.addEventListener('keydown', (e) => {
  if (!state.selectedItem) {
    return;
  }
  const step = e.shiftKey? 10 : 1;
  const currentX = parseInt(state.selectedItem.style.left, 10) || 0;
  const currentY = parseInt(state.selectedItem.style.top, 10) || 0;
  const maxX = board.clientWidth - state.selectedItem.offsetWidth;
  const maxY = board.clientHeight - state.selectedItem.offsetHeight;

  switch (e.key) {
    case 'ArrowUp':
      e.preventDefault();
      state.selectedItem.style.top = `${Math.max(0, currentY - step)}px`;
      break;
    case 'ArrowDown':
      e.preventDefault();
      state.selectedItem.style.top = `${Math.min(maxY, currentY + step)}px`;
      break;
    case 'ArrowLeft':
      e.preventDefault();
      state.selectedItem.style.left = `${Math.max(0, currentX - step)}px`;
      break;
    case 'ArrowRight':
      e.preventDefault();
      state.selectedItem.style.left = `${Math.min(maxX, currentX + step)}px`;
      break;
    case 'Delete':
    case 'Backspace':
      removePlacedItem(state.selectedItem);
      break;
    default:
      break;
  }
})

// --- PAS 5: Dibuix en Canvas i requestAnimationFrame ---
// TODO: Canvi de modes, dibuix de rectangles amb previsualització, etiquetatge i bucle rAF
btnSelect.addEventListener('click', () => {
  state.mode = 'select';
  btnSelect.classList.add('active');
  btnDraw.classList.remove('active');
  canvas.style.pointerEvents = 'none';
});
btnDraw.addEventListener('click', () => {
  state.mode = 'draw';
  btnDraw.classList.add('active');
  btnSelect.classList.remove('active');
  canvas.style.pointerEvents = 'auto';
  selectItem(null);
});
btnClear.addEventListener('click', () => {
  ctx.clearRect(0,0, canvas.width, canvas.height);
});
canvas.addEventListener('pointerdown', (e) => {
  if (state.mode !== 'draw') {
    return;
  }
  state.isDrawing = true;
  state.drawStart = getBoardCoords(e);
  savedCanvasSnapshot = ctx.getImageData(0,0, canvas.width,canvas.height);
});

canvas.addEventListener('pointermove', (e) => {
  if (!state.isDrawing) {
    return;
  }
  const current = getBoardCoords(e);
  ctx.putImageData(savedCanvasSnapshot, 0,0);
  const width = current.x - state.drawStart.x;
  const hieght = current.y - state.drawStart.y;

  ctx.strokeStyle = 'blue';
  ctx.lineWidth = 2 ; 
  ctx.setLineDash([6,4]);
  ctx.fillStyle = 'skyblue';
  ctx.fillRect(state.drawStart.x, state.drawStart.y, width, hieght);
  ctx.strokeRect(state.drawStart.x, state.drawStart.y, width, hieght);
})

canvas.addEventListener('pointerup', (e) => {
  if (!state.isDrawing) {
    return;
  }
  state.isDrawing = false;
  canvas.releasePointerCapture(e.pointerId);

  const endCoords = getBoardCoords(e);
  const width = endCoords.x - state.drawStart.x;
  const hieght = endCoords.y - state.drawStart.y;
  if (Math.abs(width) > 15 && Math.abs(hieght) > 15) {
    const zoneLabel = prompt('Nombre de zona comercial (eg: Zona fria):');
    if (zoneLabel && zoneLabel.trim() !== '') {
      const textX = Math.min(state.drawStart.x, endCoords.x) + 7;
      const textY = Math.min(state.drawStart.y, endCoords.y) + 18;
      ctx.setLineDash([]);
      ctx.font = 'bold 15px sans-serif';
      ctx.fillStyle = 'blue';
      ctx.fillText(zoneLabel.trim(), textX, textY);
    }
  }

});

function updateStatus(){
  const selectedName = state.selectedItem ? state.selectedItem.textContent : 'Cap';
  const zoomPercent = Math.round(state.zoom * 100);
  statusBar.textContent = `Coords: x: ${state.cursorCoords.x}, Y: ${state.cursorCoords.y} | Zoom: ${zoomPercent}% | Seleccionat: ${selectedName}`;
}

function updateStatusLoop(){
  updateStatus()
  requestAnimationFrame(updateStatusLoop);
}
requestAnimationFrame(updateStatusLoop);

// --- PAS 6: ResizeObserver (facings) i WheelEvent (Zoom) ---
// TODO: Observar amplada de .placed-item i implementar Ctrl + Roda del ratolí
const itemResizeObserver = new ResizeObserver((entries) => {
  for (const entry of entries) {
    const placedItem = entry.target;
    const width = entry.contentRect.width;
    const facings = Math.max(1, Math.round(width / 110));
    const baseName = placedItem.dataset.name || placedItem.textContent;
    placedItem.textContent = facings > 1 ? `${baseName} (x${facings})` : baseName;
  }
});
boardViewport.addEventListener('wheel', (e) => {
  if (!e.ctrlKey) {
    return;
  }
  e.preventDefault();
  const delta = e.deltaY < 0 ? 0.1 : -0.1;
  state.zoom = Math.min(2.0, Math.max(0.5, Number((state.zoom + delta).toFixed(1))));
  board.style.transform = `scale(${state.zoom})`;
  updateStatus()

}, {passive: false});

// --- PAS 7: Menú contextual personalitzat (contextmenu) ---
// TODO: Mostrar #context-menu amb clic dret i implementar duplicar, portar al davant i eliminar
board.addEventListener('contextmenu', (e) => {
  const targetItem = e.target.closest('.placed-item');
  if (!targetItem) {
    contextMenu.hidden = true;
    return;
  }
  e.preventDefault();
  selectItem(targetItem);
  contextMenu.style.left = `${e.clientX}px`;
  contextMenu.style.top = `${e.clientY}px`;
  contextMenu.hidden = false;
});
window.addEventListener('click', (e) =>{
  const action = e.target.dataset.action;
  if (!action || !state.selectedItem) {
    return;
  }
  if (action === 'duplicate') {
    const clone = state.selectedItem.cloneNode(true);
    clone.classList.remove('selected');
    const newX = (parseInt(state.selectedItem.style.left, 10) || 0 ) +20;
    const newY = (parseInt(state.selectedItem.style.top, 10) || 0) +20;
    clone.style.left = `${newX}px`;
    clone.style.top = `${newY}px`;
    board.appendChild(clone);
    itemResizeObserver.observe(clone);
    selectItem(clone);
  }else if(action === 'front'){
    state.topZIndex +=1;
    state.selectedItem.style.zIndex = state.topZIndex;
  }else if (action === 'delete') {
    removePlacedItem(state.selectedItem);
  }
  contextMenu.hidden = true;
});

// --- PAS 8: Importació d'imatges locals (dataTransfer.files + ObjectURL) ---
// TODO: Suportar arrossegar fitxers d'imatge des de l'escriptori al drop del board

// --- PAS 9: Persistència (localStorage), beforeunload i Exportació PNG ---
// TODO: Avís de sortida, desar/carregar estat i exportar composició a PNG