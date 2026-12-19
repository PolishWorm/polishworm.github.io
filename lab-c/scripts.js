const PIECE_WIDTH = 150;
const PIECE_HEIGHT = 100;

const coords = document.getElementById('coords');
const raster = document.getElementById('raster');
const rasterContext = raster.getContext('2d');
const table = document.getElementById('table');
const board = document.getElementById('board');


const map = L.map('map').setView([53.430127, 14.564802], 18);
L.tileLayer.provider('Esri.WorldImagery').addTo(map);
let marker = null;

document.getElementById('location-button').addEventListener('click', function() {
  if (!navigator.geolocation) {
    console.log('Brak geolokalizacji.');
    return;
  }

  navigator.geolocation.getCurrentPosition(function(position) {
    const lat = position.coords.latitude;
    const lon = position.coords.longitude;

    coords.innerText = `Współrzędne: ${lat.toFixed(6)}, ${lon.toFixed(6)}`;
    map.setView([lat, lon]);

    if (marker) {
      marker.setLatLng([lat, lon]);
    } else {
      marker = L.marker([lat, lon]).addTo(map);
    }
  }, function(error) {
    console.error(error);
  });
});


document.getElementById('download-button').addEventListener('click', function() {
  Notification.requestPermission();

  leafletImage(map, function(err, canvas) {
    rasterContext.drawImage(canvas, 0, 0, raster.width, raster.height);
    createPuzzle();
  });
});

function createPuzzle() {
  table.innerHTML = '';
  board.innerHTML = '';

  for (let i = 0; i < 16; i++) {
    const slot = document.createElement('div');
    slot.className = 'slot';
    slot.dataset.index = i;
    addDropEvents(slot);
    board.appendChild(slot);
  }

  const order = [];
  for (let i = 0; i < 16; i++) {
    order.push(i);
  }
  order.sort(() => Math.random() - 0.5);

  for (const i of order) {
    const piece = document.createElement('canvas');
    piece.width = PIECE_WIDTH;
    piece.height = PIECE_HEIGHT;
    piece.id = 'piece-' + i;
    piece.className = 'piece';
    piece.draggable = true;
    piece.dataset.index = i;

    const x = (i % 4) * PIECE_WIDTH;
    const y = Math.floor(i / 4) * PIECE_HEIGHT;
    piece.getContext('2d').drawImage(raster, x, y, PIECE_WIDTH, PIECE_HEIGHT, 0, 0, PIECE_WIDTH, PIECE_HEIGHT);

    piece.addEventListener('dragstart', function(event) {
      this.classList.add('dragged');
      event.dataTransfer.setData('text', this.id);
    });
    piece.addEventListener('dragend', function() {
      this.classList.remove('dragged');
    });

    table.appendChild(piece);
  }
}

function addDropEvents(target) {
  target.addEventListener('dragenter', function() {
    this.classList.add('drag-over');
  });
  target.addEventListener('dragleave', function() {
    this.classList.remove('drag-over');
  });
  target.addEventListener('dragover', function(event) {
    event.preventDefault();
  });
  target.addEventListener('drop', function(event) {
    event.preventDefault();
    this.classList.remove('drag-over');

    if (this.classList.contains('slot') && this.children.length > 0) {
      return;
    }

    const piece = document.getElementById(event.dataTransfer.getData('text'));
    this.appendChild(piece);
    checkPuzzle();
  });
}
addDropEvents(table);

function checkPuzzle() {
  const slots = board.querySelectorAll('.slot');
  let correct = 0;

  for (const slot of slots) {
    const piece = slot.firstElementChild;
    if (piece && piece.dataset.index === slot.dataset.index) {
      correct++;
    }
  }

  if (correct === 16) {
    console.debug('Wszystkie puzzle ułożone poprawnie!');
    if (Notification.permission === 'granted') {
      new Notification('Puzzle ułożone!', {
        body: 'Wszystkie elementy mapy są na swoim miejscu.'
      });
    }
  }
}
