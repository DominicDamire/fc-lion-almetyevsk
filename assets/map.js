(() => {
  const { branches } = window.FC_LION;
  const dialog = document.createElement('dialog');
  dialog.className = 'venue-map';
  dialog.setAttribute('aria-labelledby', 'venue-map-heading');
  dialog.innerHTML = `
    <div class="vm-panel">
      <div class="vm-heading">
        <h2 id="venue-map-heading">Площадки клуба</h2>
        <button type="button" class="vm-all" data-venue="all">Показать все</button>
        <button type="button" class="vm-close" aria-label="Закрыть карту" autofocus>
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M6 6l12 12M6 18L18 6"/>
          </svg>
        </button>
      </div>
      <div class="vm-body">
        <div class="vm-list">
          ${branches.map((b, i) => `
            <div class="vm-item">
              <button type="button" data-venue="${b.id}">
                <span class="vm-number" aria-hidden="true">${i + 1}</span>
                <span>${b.shortName}<span class="vm-address">${b.address}</span></span>
              </button>
              <div class="vm-links">
                <a href="${b.yandexMap}" target="_blank" rel="noopener"
                   aria-label="${b.shortName} на Яндекс Картах">Яндекс Карты ↗</a>
                <a href="${b.gis2}" target="_blank" rel="noopener"
                   aria-label="${b.shortName} в 2ГИС">2ГИС ↗</a>
              </div>
            </div>`).join('')}
        </div>
        <div class="vm-view">
          <div class="vm-canvas" role="region" aria-label="Карта Альметьевска"></div>
          <div class="vm-status" role="status">Загружаем карту…</div>
        </div>
      </div>
    </div>`;
  document.body.append(dialog);

  const canvas = dialog.querySelector('.vm-canvas');
  const status = dialog.querySelector('.vm-status');
  const controls = dialog.querySelectorAll('[data-venue]');
  const positions = branches.map(b => [b.lat, b.lng]);
  const pins = [];
  let map, tiles, leaflet;
  let selected = 'all';

  function selectVenue(id) {
    selected = id;
    for (const button of controls) {
      button.setAttribute('aria-pressed', button.dataset.venue === id);
    }
    if (!map) return;
    const index = branches.findIndex(b => b.id === id);
    if (index === -1) map.fitBounds(positions, { padding: [44, 44], animate: false });
    else map.setView(positions[index], 16, { animate: false });
    pins.forEach((pin, i) => pin.getElement().setAttribute('aria-pressed', i === index));
  }

  function unavailable() {
    status.textContent = 'Карта недоступна. Откройте адрес в Яндекс Картах или 2ГИС.';
    status.hidden = false;
  }

  function createMap() {
    const L = window.L;
    map = L.map(canvas, { scrollWheelZoom: false, zoomControl: false });
    L.control.zoom({ zoomInTitle: 'Приблизить', zoomOutTitle: 'Отдалить' }).addTo(map);
    selectVenue(selected);
    tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
    });
    // Cached tiles may remain outside the viewport after switching grounds.
    function checkTiles() {
      const view = canvas.getBoundingClientRect();
      const visible = [...canvas.querySelectorAll('.leaflet-tile-loaded')].some(tile => {
        const rect = tile.getBoundingClientRect();
        return rect.right > view.left && rect.left < view.right &&
               rect.bottom > view.top && rect.top < view.bottom;
      });
      if (dialog.open && !visible) unavailable();
    }
    let timeout;
    tiles.on('loading', () => { timeout = setTimeout(checkTiles, 10000); });
    tiles.on('tileload', () => { status.hidden = true; });
    tiles.on('load', () => {
      clearTimeout(timeout);
      checkTiles();
    });
    tiles.addTo(map);

    branches.forEach((b, i) => {
      // Offset the two nearby venues in opposite directions in the overview.
      const offset = b.id === 'fizra';
      const icon = L.divIcon({
        className: offset ? 'vm-pin vm-pin-alt' : 'vm-pin',
        html: String(i + 1),
        iconSize: [32, 32],
        iconAnchor: offset ? [0, 0] : [32, 32]
      });
      const pin = L.marker(positions[i], { icon, title: b.shortName }).addTo(map);
      const node = pin.getElement();
      node.setAttribute('aria-label', b.shortName + ', ' + b.address);
      node.setAttribute('aria-pressed', b.id === selected);
      node.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          selectVenue(b.id);
        }
      });
      pin.on('click', () => selectVenue(b.id));
      pins.push(pin);
    });
  }

  function loadLeaflet() {
    const styles = document.createElement('link');
    styles.rel = 'stylesheet';
    styles.href = './assets/vendor/leaflet/leaflet.css';
    const script = document.createElement('script');
    script.src = './assets/vendor/leaflet/leaflet.js';
    return Promise.all([styles, script].map(element => new Promise((resolve, reject) => {
      element.onload = resolve;
      element.onerror = reject;
      document.head.append(element);
    })));
  }

  document.addEventListener('click', async event => {
    const trigger = event.target.closest('[data-map]');
    if (!trigger) return;
    dialog.showModal();
    dialog.scrollTop = 0;
    map?.invalidateSize();
    selectVenue(trigger.dataset.map);
    if (map) {
      if (!status.hidden && !tiles.isLoading()) tiles.redraw();
      return;
    }
    try {
      leaflet ??= loadLeaflet();
      await leaflet;
      if (dialog.open && !map) createMap();
    } catch {
      leaflet = null;
      unavailable();
    }
  });

  for (const button of controls) {
    button.addEventListener('click', () => selectVenue(button.dataset.venue));
  }
  dialog.addEventListener('click', event => {
    if (event.target === dialog || event.target.closest('.vm-close')) dialog.close();
  });
  window.addEventListener('resize', () => {
    if (map && dialog.open) {
      map.invalidateSize();
      selectVenue(selected);
    }
  });
})();
