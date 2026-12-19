(() => {
  'use strict';

  const CANVAS_SIZE = 1024;
  const MAX_HISTORY = 16;
  const MAX_RAM_SAVED_PAGES = 3;
  const DB_NAME = 'KidsColoringBookDB';
  const DB_STORE = 'pages';
  const DB_GEN_STORE = 'generated';
  const RAINBOW_COLOR = 'RAINBOW';
  const GRADIENT_COLOR = 'GRADIENT';

  const STICKERS = ['⭐', '💖', '👑', '🐚', '🦋', '🌸', '🌈', '🫧', '🦄', '🐠', '☀️', '✨'];

  const PRESET_GRADIENTS = [
    { id: 'sunset', name: 'Закат', c1: '#FF5F6D', c2: '#FFC371', dir: 'diagonal' },
    { id: 'ocean', name: 'Океан', c1: '#00C6FF', c2: '#0072FF', dir: 'diagonal' },
    { id: 'unicorn', name: 'Единорог', c1: '#FF75C3', c2: '#7C5CFF', dir: 'diagonal' },
    { id: 'mint', name: 'Мята', c1: '#11998E', c2: '#38EF7D', dir: 'diagonal' },
    { id: 'candy', name: 'Конфетка', c1: '#FFD60A', c2: '#FF4D6D', dir: 'diagonal' },
    { id: 'space', name: 'Космос', c1: '#6C63FF', c2: '#00E5FF', dir: 'radial' },
    { id: 'berry', name: 'Клубника', c1: '#FF8FAB', c2: '#FFE5EC', dir: 'vertical' },
    { id: 'gold', name: 'Золото', c1: '#F7971E', c2: '#FFD200', dir: 'horizontal' },
  ];

  const GRAD_QUICK_COLORS = [
    '#FF3B5C', '#FF9F1C', '#FFD60A', '#38B000',
    '#00BBF9', '#6C63FF', '#F15BB5', '#FFFFFF',
  ];

  const COLORING_PAGES = [
    {
      id: 'mermaid-reef',
      title: 'Русалочка на рифе',
      category: 'mermaids',
      categoryLabel: '🧜‍♀️ Русалки',
      src: 'assets/pages/mermaid-reef.jpg',
    },
    {
      id: 'mermaid-castle',
      title: 'Русалка и замок из ракушек',
      category: 'mermaids',
      categoryLabel: '🧜‍♀️ Русалки',
      src: 'assets/pages/mermaid-castle.jpg',
    },
    {
      id: 'sea-dolphin',
      title: 'Весёлый дельфин',
      category: 'sea',
      categoryLabel: '🐬 Морские',
      src: 'assets/pages/sea-dolphin.jpg',
    },
    {
      id: 'sea-octopus',
      title: 'Осьминожка и черепаха',
      category: 'sea',
      categoryLabel: '🐬 Морские',
      src: 'assets/pages/sea-octopus.jpg',
    },
    {
      id: 'princess-castle',
      title: 'Принцесса у замка',
      category: 'princesses',
      categoryLabel: '👑 Принцессы',
      src: 'assets/pages/princess-castle.jpg',
    },
    {
      id: 'princess-unicorn',
      title: 'Принцесса и единорог',
      category: 'princesses',
      categoryLabel: '👑 Принцессы',
      src: 'assets/pages/princess-unicorn.jpg',
    },
    {
      id: 'magic-dino',
      title: 'Милый динозаврик',
      category: 'magic',
      categoryLabel: '🦄 Волшебство',
      src: 'assets/pages/magic-dino.jpg',
    },
    {
      id: 'magic-fairy',
      title: 'Фея на грибочке',
      category: 'magic',
      categoryLabel: '🦄 Волшебство',
      src: 'assets/pages/magic-fairy.jpg',
    },
    {
      id: 'pets-kitten',
      title: 'Котёнок с клубком',
      category: 'pets',
      categoryLabel: '🐱 Питомцы',
      src: 'assets/pages/pets-kitten.jpg',
    },
    {
      id: 'pets-puppy',
      title: 'Весёлый щенок',
      category: 'pets',
      categoryLabel: '🐱 Питомцы',
      src: 'assets/pages/pets-puppy.jpg',
    },
    {
      id: 'space-rocket',
      title: 'Космическая ракета',
      category: 'space',
      categoryLabel: '🚀 Космос',
      src: 'assets/pages/space-rocket.jpg',
    },
    {
      id: 'space-astronaut',
      title: 'Маленький космонавт',
      category: 'space',
      categoryLabel: '🚀 Космос',
      src: 'assets/pages/space-astronaut.jpg',
    },
    {
      id: 'vehicles-train',
      title: 'Весёлый паровозик',
      category: 'vehicles',
      categoryLabel: '🚗 Транспорт',
      src: 'assets/pages/vehicles-train.jpg',
    },
  ];

  // First color is the magical Rainbow color!
  const PRESET_COLORS = [
    RAINBOW_COLOR, '#FF3B5C', '#FF7A59',
    '#FF9F1C', '#FFD60A', '#AACC00',
    '#38B000', '#2EC4B6', '#00BBF9',
    '#3A86FF', '#6C63FF', '#9B5DE5',
    '#F15BB5', '#FF8FAB', '#FFDAB9',
    '#A47148', '#8D99AE', '#FFFFFF',
  ];

  // ==================== STATE ====================
  const state = {
    currentPageId: COLORING_PAGES[0].id,
    tool: 'fill',
    lastDrawTool: 'brush',
    color: '#FF3B5C',
    activeGradient: null,
    customGradient: { id: 'custom-grad', name: 'Свой градиент', c1: '#FF4D6D', c2: '#FFD60A', dir: 'diagonal' },
    fillPattern: 'solid',
    activeSticker: STICKERS[0],
    brushSize: 24,
    stayInsideLines: true,
    hasActiveRegionMask: false,
    zoom: 1,
    panMode: false,
    spacePressed: false,
    soundEnabled: true,
    isDrawing: false,
    lastPt: null,
    neonPoints: [],
    neonColor: '#FF3B5C',
    rainbowHue: 0,
    activeCategory: 'all',
    lineMask: new Uint8Array(CANVAS_SIZE * CANVAS_SIZE),
    history: [],
    historyIndex: -1,
    savedPages: new Map(), // pageId -> ImageData
    persistedIds: new Set(),
    recentColors: loadRecentColors(),
    pickerHsv: { h: 348, s: 0.77, v: 1 },
  };

  // Reusable offscreen buffers for region masking & patterns
  const regionMaskCanvas = document.createElement('canvas');
  regionMaskCanvas.width = CANVAS_SIZE;
  regionMaskCanvas.height = CANVAS_SIZE;
  const regionMaskCtx = regionMaskCanvas.getContext('2d');
  const regionMaskImgData = regionMaskCtx.createImageData(CANVAS_SIZE, CANVAS_SIZE);

  const patternCanvas = document.createElement('canvas');
  patternCanvas.width = CANVAS_SIZE;
  patternCanvas.height = CANVAS_SIZE;
  const patternCtx = patternCanvas.getContext('2d');

  const floodStack = new Int32Array(CANVAS_SIZE * CANVAS_SIZE);
  const floodVisited = new Uint8Array(CANVAS_SIZE * CANVAS_SIZE);

  // ==================== DOM ====================
  const colorCanvas = document.getElementById('colorCanvas');
  const strokeCanvas = document.getElementById('strokeCanvas');
  const lineArtCanvas = document.getElementById('lineArtCanvas');
  const colorCtx = colorCanvas.getContext('2d', { willReadFrequently: true });
  const strokeCtx = strokeCanvas.getContext('2d');
  const lineArtCtx = lineArtCanvas.getContext('2d', { willReadFrequently: true });

  const canvasViewport = document.getElementById('canvasViewport');
  const canvasFrame = document.getElementById('canvasFrame');
  const brushCursor = document.getElementById('brushCursor');
  const canvasLoader = document.getElementById('canvasLoader');
  const currentPageLabel = document.getElementById('currentPageLabel');

  const studioMain = document.getElementById('studioMain');
  const mobileDockTabs = document.getElementById('mobileDockTabs');
  const dockColorDot = document.getElementById('dockColorDot');
  const toolsGrid = document.getElementById('toolsGrid');
  const stayInsideToggle = document.getElementById('stayInsideToggle');
  const stayInsideStatus = document.getElementById('stayInsideStatus');
  const sizeDivider = document.getElementById('sizeDivider');
  const sizeSection = document.getElementById('sizeSection');
  const sizePresets = document.getElementById('sizePresets');
  const sizeSlider = document.getElementById('sizeSlider');
  const swatchGrid = document.getElementById('swatchGrid');
  const gradientGrid = document.getElementById('gradientGrid');
  const openGradientBuilderBtn = document.getElementById('openGradientBuilderBtn');
  const gradientModal = document.getElementById('gradientModal');
  const closeGradientModalBtn = document.getElementById('closeGradientModalBtn');
  const gradLivePreview = document.getElementById('gradLivePreview');
  const gradColor1Preview = document.getElementById('gradColor1Preview');
  const gradColor2Preview = document.getElementById('gradColor2Preview');
  const gradColor1Btn = document.getElementById('gradColor1Btn');
  const gradColor2Btn = document.getElementById('gradColor2Btn');
  const gradQuick1 = document.getElementById('gradQuick1');
  const gradQuick2 = document.getElementById('gradQuick2');
  const gradSwapBtn = document.getElementById('gradSwapBtn');
  const gradDirGrid = document.getElementById('gradDirGrid');
  const applyGradientBtn = document.getElementById('applyGradientBtn');
  const patternDivider = document.getElementById('patternDivider');
  const patternSection = document.getElementById('patternSection');
  const patternGrid = document.getElementById('patternGrid');
  const recentColorsGrid = document.getElementById('recentColorsGrid');
  const activeColorPreview = document.getElementById('activeColorPreview');
  const stickerBar = document.getElementById('stickerBar');

  const panToggleBtn = document.getElementById('panToggleBtn');
  const zoomOutBtn = document.getElementById('zoomOutBtn');
  const zoomInBtn = document.getElementById('zoomInBtn');
  const zoomResetBtn = document.getElementById('zoomResetBtn');

  const undoBtn = document.getElementById('undoBtn');
  const redoBtn = document.getElementById('redoBtn');
  const clearBtn = document.getElementById('clearBtn');
  const soundBtn = document.getElementById('soundBtn');
  const soundOnIcon = document.getElementById('soundOnIcon');
  const soundOffIcon = document.getElementById('soundOffIcon');
  const installPwaBtn = document.getElementById('installPwaBtn');
  const fullscreenBtn = document.getElementById('fullscreenBtn');
  const fsEnterIcon = document.getElementById('fsEnterIcon');
  const fsExitIcon = document.getElementById('fsExitIcon');
  const printBtn = document.getElementById('printBtn');
  const saveBtn = document.getElementById('saveBtn');

  // Modals & Effects
  const openGalleryBtn = document.getElementById('openGalleryBtn');
  const closeGalleryBtn = document.getElementById('closeGalleryBtn');
  const galleryModal = document.getElementById('galleryModal');
  const blankCanvasBtn = document.getElementById('blankCanvasBtn');
  const topbarUploadInput = document.getElementById('topbarUploadInput');
  const uploadImageInput = document.getElementById('uploadImageInput');
  const modalReuploadInput = document.getElementById('modalReuploadInput');
  const uploadModal = document.getElementById('uploadModal');
  const closeUploadModalBtn = document.getElementById('closeUploadModalBtn');
  const uploadPreviewCanvas = document.getElementById('uploadPreviewCanvas');
  const uploadPreviewCtx = uploadPreviewCanvas.getContext('2d', { willReadFrequently: true });
  const uploadModeTabs = document.getElementById('uploadModeTabs');
  const uploadThresholdSlider = document.getElementById('uploadThresholdSlider');
  const confirmUploadBtn = document.getElementById('confirmUploadBtn');
  const categoryTabs = document.getElementById('categoryTabs');
  const galleryGrid = document.getElementById('galleryGrid');

  const openColorPickerBtn = document.getElementById('openColorPickerBtn');
  const closeColorPickerBtn = document.getElementById('closeColorPickerBtn');
  const colorPickerModal = document.getElementById('colorPickerModal');
  const colorPickerTitle = document.getElementById('colorPickerTitle');
  const svCanvas = document.getElementById('svCanvas');
  const svCtx = svCanvas.getContext('2d');
  const svThumb = document.getElementById('svThumb');
  const hueCanvas = document.getElementById('hueCanvas');
  const hueCtx = hueCanvas.getContext('2d');
  const hueThumb = document.getElementById('hueThumb');
  const pickerPreviewSwatch = document.getElementById('pickerPreviewSwatch');
  const hexColorInput = document.getElementById('hexColorInput');
  const nativeColorInput = document.getElementById('nativeColorInput');
  const applyCustomColorBtn = document.getElementById('applyCustomColorBtn');

  const clearModal = document.getElementById('clearModal');
  const cancelClearBtn = document.getElementById('cancelClearBtn');
  const confirmClearBtn = document.getElementById('confirmClearBtn');
  const confettiCanvas = document.getElementById('confettiCanvas');
  const toastEl = document.getElementById('toast');

  // ==================== INDEXEDDB AUTO-SAVE ====================
  let dbPromise = null;
  function openDb() {
    if (!window.indexedDB) return Promise.resolve(null);
    if (!dbPromise) {
      dbPromise = new Promise(resolve => {
        try {
          const req = indexedDB.open(DB_NAME, 2);
          req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(DB_STORE)) {
              db.createObjectStore(DB_STORE);
            }
            if (!db.objectStoreNames.contains(DB_GEN_STORE)) {
              db.createObjectStore(DB_GEN_STORE, { keyPath: 'id' });
            }
          };
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => resolve(null);
        } catch (_) {
          resolve(null);
        }
      });
    }
    return dbPromise;
  }

  async function saveGeneratedPageToDb(pageObj) {
    const db = await openDb();
    if (!db) return;
    try {
      const tx = db.transaction(DB_GEN_STORE, 'readwrite');
      tx.objectStore(DB_GEN_STORE).put(pageObj);
    } catch (_) {}
  }

  async function loadGeneratedPagesFromDb() {
    const db = await openDb();
    if (!db) return;
    return new Promise(resolve => {
      try {
        const tx = db.transaction(DB_GEN_STORE, 'readonly');
        const req = tx.objectStore(DB_GEN_STORE).getAll();
        req.onsuccess = () => {
          const list = Array.isArray(req.result) ? req.result : [];
          list
            .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
            .forEach(p => {
              if (!COLORING_PAGES.some(existing => existing.id === p.id)) {
                COLORING_PAGES.unshift(p);
              }
            });
          resolve();
        };
        req.onerror = () => resolve();
      } catch (_) {
        resolve();
      }
    });
  }

  let persistTimer = null;
  function schedulePersistPage(pageId) {
    clearTimeout(persistTimer);
    persistTimer = setTimeout(() => {
      // Async toBlob avoids blocking the main UI thread on mobile devices
      colorCanvas.toBlob(async blob => {
        if (!blob) return;
        const db = await openDb();
        if (!db) return;
        try {
          const tx = db.transaction(DB_STORE, 'readwrite');
          tx.objectStore(DB_STORE).put(blob, pageId);
          state.persistedIds.add(pageId);
        } catch (_) {}
      }, 'image/png');
    }, 650);
  }

  function cachePageInRam(pageId, imageData) {
    // Small LRU cache so uncompressed 4MB ImageData snapshots never bloat mobile RAM
    if (state.savedPages.has(pageId)) {
      state.savedPages.delete(pageId);
    }
    state.savedPages.set(pageId, imageData);
    while (state.savedPages.size > MAX_RAM_SAVED_PAGES) {
      const oldestKey = state.savedPages.keys().next().value;
      state.savedPages.delete(oldestKey);
    }
  }

  async function deletePersistedPage(pageId) {
    const db = await openDb();
    if (!db) return;
    try {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).delete(pageId);
      state.persistedIds.delete(pageId);
    } catch (_) {}
  }

  async function loadPersistedPage(pageId) {
    const db = await openDb();
    if (!db) return null;
    return new Promise(resolve => {
      try {
        const tx = db.transaction(DB_STORE, 'readonly');
        const req = tx.objectStore(DB_STORE).get(pageId);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
  }

  async function loadPersistedKeys() {
    const db = await openDb();
    if (!db) return;
    try {
      const tx = db.transaction(DB_STORE, 'readonly');
      const req = tx.objectStore(DB_STORE).getAllKeys();
      req.onsuccess = () => {
        if (Array.isArray(req.result)) {
          req.result.forEach(k => state.persistedIds.add(String(k)));
        }
      };
    } catch (_) {}
  }

  // ==================== SOUND ENGINE ====================
  let audioCtx = null;
  function getAudioCtx() {
    if (!state.soundEnabled) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration = 0.08, type = 'sine', volume = 0.08, endFreq = null) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  // Warm musical xylophone scale (C Major / Pentatonic-friendly notes in Hz)
  const XYLOPHONE_NOTES = [
    523.25, // C5 (До)
    587.33, // D5 (Ре)
    659.25, // E5 (Ми)
    698.46, // F5 (Фа)
    783.99, // G5 (Соль)
    880.00, // A5 (Ля)
    987.77, // B5 (Си)
    1046.50, // C6 (До2)
    1174.66, // D6 (Ре2)
    1318.51, // E6 (Ми2)
  ];

  function playXylophoneNote(freq, volume = 0.09, duration = 0.30) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Warm marimba/xylophone fundamental + gentle shimmer overtone
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    const gain2 = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    gain1.gain.setValueAtTime(0.001, now);
    gain1.gain.linearRampToValueAtTime(volume, now + 0.008);
    gain1.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);
    gain2.gain.setValueAtTime(0.001, now);
    gain2.gain.linearRampToValueAtTime(volume * 0.22, now + 0.006);
    gain2.gain.exponentialRampToValueAtTime(0.0005, now + duration * 0.45);

    osc1.connect(gain1);
    osc2.connect(gain2);
    gain1.connect(ctx.destination);
    gain2.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.02);
    osc2.stop(now + duration * 0.5 + 0.02);
  }

  function getNoteForHex(hex) {
    if (!hex || hex === '#FFFFFF') return XYLOPHONE_NOTES[7];
    const [r, g, b] = hexToRgb(hex);
    const { h, s } = rgbToHsv(r, g, b);
    if (s < 0.12) return XYLOPHONE_NOTES[0];
    const idx = Math.floor((h / 360) * XYLOPHONE_NOTES.length) % XYLOPHONE_NOTES.length;
    return XYLOPHONE_NOTES[idx];
  }

  function playColorNote(colorOrToken = state.color, volume = 0.085) {
    if (colorOrToken === RAINBOW_COLOR) {
      // Magical rainbow arpeggio
      [0, 2, 4, 7].forEach((nIdx, i) => {
        setTimeout(() => playXylophoneNote(XYLOPHONE_NOTES[nIdx], volume * 0.85, 0.24), i * 55);
      });
      return;
    }
    if (colorOrToken === GRADIENT_COLOR && state.activeGradient) {
      const f1 = getNoteForHex(state.activeGradient.c1);
      const f2 = getNoteForHex(state.activeGradient.c2);
      playXylophoneNote(f1, volume * 0.85, 0.28);
      setTimeout(() => playXylophoneNote(f2 === f1 ? f2 * 1.25 : f2, volume * 0.75, 0.28), 65);
      return;
    }
    playXylophoneNote(getNoteForHex(colorOrToken), volume, 0.30);
  }

  let lastPaintNoteTime = 0;
  let paintNoteStep = 0;
  function playPaintMelodyNote(pt) {
    const now = performance.now();
    if (now - lastPaintNoteTime < 145) return;
    lastPaintNoteTime = now;

    if (state.color === RAINBOW_COLOR) {
      const pentatonic = [0, 1, 2, 4, 5, 7, 8, 9];
      const freq = XYLOPHONE_NOTES[pentatonic[paintNoteStep % pentatonic.length]];
      paintNoteStep++;
      playXylophoneNote(freq, 0.055, 0.22);
      return;
    }

    const baseFreq =
      state.color === GRADIENT_COLOR && state.activeGradient
        ? getNoteForHex(paintNoteStep++ % 2 === 0 ? state.activeGradient.c1 : state.activeGradient.c2)
        : getNoteForHex(state.color);

    // Subtle harmonic lift based on vertical position on canvas
    const yRatio = pt ? 1 - Math.max(0, Math.min(1, pt.y / CANVAS_SIZE)) : 0.5;
    const harmonic = yRatio > 0.66 ? 1.25 : yRatio < 0.33 ? 0.89 : 1;
    playXylophoneNote(baseFreq * harmonic, 0.048, 0.20);
  }

  function playPop() {
    playTone(520, 0.07, 'sine', 0.08, 760);
  }

  function playSplash() {
    const base =
      state.color === RAINBOW_COLOR
        ? XYLOPHONE_NOTES[4]
        : state.color === GRADIENT_COLOR && state.activeGradient
          ? getNoteForHex(state.activeGradient.c1)
          : getNoteForHex(state.color);
    playXylophoneNote(base, 0.09, 0.26);
    setTimeout(() => playXylophoneNote(base * 1.25, 0.075, 0.28), 60);
  }

  function playStickerPop() {
    playTone(620, 0.08, 'triangle', 0.09, 980);
  }

  function playSparkle() {
    playTone(880 + Math.random() * 440, 0.09, 'sine', 0.045, 1480);
  }

  function playSuccess() {
    playTone(523.25, 0.12, 'triangle', 0.09);
    setTimeout(() => playTone(659.25, 0.12, 'triangle', 0.09), 90);
    setTimeout(() => playTone(783.99, 0.22, 'triangle', 0.1), 180);
  }

  // ==================== VISUAL EFFECTS ====================
  function spawnTapBurst(clientX, clientY) {
    const rect = canvasFrame.getBoundingClientRect();
    const bx = clientX - rect.left;
    const by = clientY - rect.top;
    const el = document.createElement('div');
    el.className = 'tap-burst';
    el.style.left = `${bx}px`;
    el.style.top = `${by}px`;
    el.style.borderColor = state.color === RAINBOW_COLOR ? '#FF3B5C' : state.color;
    canvasFrame.appendChild(el);
    setTimeout(() => el.remove(), 440);
  }

  function launchConfetti() {
    const ctx = confettiCanvas.getContext('2d');
    const w = (confettiCanvas.width = window.innerWidth);
    const h = (confettiCanvas.height = window.innerHeight);
    confettiCanvas.classList.remove('hidden');

    const colors = ['#FF3B5C', '#FFD60A', '#2EC4B6', '#3A86FF', '#9B5DE5', '#FF9F1C', '#38B000'];
    const particles = Array.from({ length: 95 }, () => ({
      x: w * (0.15 + Math.random() * 0.7),
      y: -20 - Math.random() * 140,
      vx: (Math.random() - 0.5) * 6,
      vy: 3 + Math.random() * 5.5,
      size: 6 + Math.random() * 7,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.24,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    const start = performance.now();
    function frame(now) {
      const elapsed = now - start;
      ctx.clearRect(0, 0, w, h);
      let alive = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.11;
        p.rot += p.vrot;
        if (p.y < h + 30) alive = true;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        ctx.restore();
      }
      if (alive && elapsed < 2600) {
        requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, w, h);
        confettiCanvas.classList.add('hidden');
      }
    }
    requestAnimationFrame(frame);
  }

  // ==================== UTILITIES ====================
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2400);
  }

  function loadRecentColors() {
    try {
      const raw = localStorage.getItem('kids_coloring_recent_colors');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed.slice(0, 8);
      }
    } catch (_) {}
    return ['#FF4D6D', '#4CC9F0', '#F72585', '#7209B7'];
  }

  function saveRecentColors() {
    try {
      localStorage.setItem('kids_coloring_recent_colors', JSON.stringify(state.recentColors));
    } catch (_) {}
  }

  function addRecentColor(hex) {
    if (hex === RAINBOW_COLOR) return;
    const upper = hex.toUpperCase();
    state.recentColors = [upper, ...state.recentColors.filter(c => c.toUpperCase() !== upper)].slice(0, 8);
    saveRecentColors();
    renderRecentColors();
  }

  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    const num = parseInt(clean, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  function rgbToHex(r, g, b) {
    return (
      '#' +
      [r, g, b]
        .map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase()
    );
  }

  function hsvToRgb(h, s, v) {
    const c = v * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = v - c;
    let r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }
    return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
  }

  function rgbToHsv(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const d = max - min;
    let h = 0;
    if (d !== 0) {
      if (max === r) h = 60 * (((g - b) / d) % 6);
      else if (max === g) h = 60 * ((b - r) / d + 2);
      else h = 60 * ((r - g) / d + 4);
    }
    if (h < 0) h += 360;
    const s = max === 0 ? 0 : d / max;
    return { h, s, v: max };
  }

  function gradientToCss(g) {
    if (g.dir === 'radial') return `radial-gradient(circle, ${g.c1}, ${g.c2})`;
    const angle = g.dir === 'horizontal' ? '90deg' : g.dir === 'vertical' ? '180deg' : '135deg';
    return `linear-gradient(${angle}, ${g.c1}, ${g.c2})`;
  }

  function createCanvasGradientForBox(ctx, g, x1, y1, x2, y2) {
    let grad;
    if (g.dir === 'radial') {
      const cx = (x1 + x2) / 2;
      const cy = (y1 + y2) / 2;
      const r = Math.max(12, Math.hypot(x2 - x1, y2 - y1) / 2);
      grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    } else if (g.dir === 'horizontal') {
      grad = ctx.createLinearGradient(x1, y1, x2, y1);
    } else if (g.dir === 'vertical') {
      grad = ctx.createLinearGradient(x1, y1, x1, y2);
    } else {
      grad = ctx.createLinearGradient(x1, y1, x2, y2);
    }
    grad.addColorStop(0, g.c1);
    grad.addColorStop(1, g.c2);
    return grad;
  }

  function getActiveStrokeColor(advanceHue = 3.5) {
    if (state.color === RAINBOW_COLOR) {
      const [r, g, b] = hsvToRgb(state.rainbowHue, 0.88, 0.98);
      state.rainbowHue = (state.rainbowHue + advanceHue) % 360;
      return rgbToHex(r, g, b);
    }
    if (state.color === GRADIENT_COLOR && state.activeGradient) {
      const [r1, g1, b1] = hexToRgb(state.activeGradient.c1);
      const [r2, g2, b2] = hexToRgb(state.activeGradient.c2);
      const t = (Math.sin((state.rainbowHue * Math.PI) / 180) + 1) / 2;
      state.rainbowHue = (state.rainbowHue + advanceHue * 1.4) % 360;
      return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
    }
    return state.color;
  }

  // ==================== HISTORY ====================
  function pushHistory(shouldPersist = true) {
    const snap = colorCtx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    if (state.historyIndex < state.history.length - 1) {
      state.history = state.history.slice(0, state.historyIndex + 1);
    }
    state.history.push(snap);
    if (state.history.length > MAX_HISTORY) {
      state.history.shift();
    }
    state.historyIndex = state.history.length - 1;
    cachePageInRam(state.currentPageId, snap);
    updateHistoryButtons();
    if (shouldPersist) {
      schedulePersistPage(state.currentPageId);
    }
  }

  function updateHistoryButtons() {
    undoBtn.disabled = state.historyIndex <= 0;
    redoBtn.disabled = state.historyIndex >= state.history.length - 1;
  }

  function undo() {
    if (state.historyIndex <= 0) return;
    state.historyIndex--;
    const snap = state.history[state.historyIndex];
    colorCtx.putImageData(snap, 0, 0);
    cachePageInRam(state.currentPageId, snap);
    schedulePersistPage(state.currentPageId);
    updateHistoryButtons();
    playTone(390, 0.07, 'sine', 0.06, 300);
  }

  function redo() {
    if (state.historyIndex >= state.history.length - 1) return;
    state.historyIndex++;
    const snap = state.history[state.historyIndex];
    colorCtx.putImageData(snap, 0, 0);
    cachePageInRam(state.currentPageId, snap);
    schedulePersistPage(state.currentPageId);
    updateHistoryButtons();
    playTone(440, 0.07, 'sine', 0.06, 560);
  }

  // ==================== PAGE LOADING & LINE ART EXTRACTION ====================
  function fillWhiteBackground() {
    colorCtx.save();
    colorCtx.fillStyle = '#FFFFFF';
    colorCtx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    colorCtx.restore();
  }

  async function restorePageCanvasState(pageId) {
    if (state.savedPages.has(pageId)) {
      const saved = state.savedPages.get(pageId);
      colorCtx.putImageData(saved, 0, 0);
      state.history = [saved];
      state.historyIndex = 0;
      return;
    }

    const persisted = await loadPersistedPage(pageId);
    if (persisted) {
      const isBlob = persisted instanceof Blob;
      const srcUrl = isBlob ? URL.createObjectURL(persisted) : persisted;
      await new Promise(resolve => {
        const savedImg = new Image();
        savedImg.onload = () => {
          fillWhiteBackground();
          colorCtx.drawImage(savedImg, 0, 0, CANVAS_SIZE, CANVAS_SIZE);
          if (isBlob) URL.revokeObjectURL(srcUrl);
          resolve();
        };
        savedImg.onerror = () => {
          fillWhiteBackground();
          if (isBlob) URL.revokeObjectURL(srcUrl);
          resolve();
        };
        savedImg.src = srcUrl;
      });
      const snap = colorCtx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      cachePageInRam(pageId, snap);
      state.history = [snap];
      state.historyIndex = 0;
    } else {
      fillWhiteBackground();
      state.history = [colorCtx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE)];
      state.historyIndex = 0;
    }
  }

  async function loadBlankPage() {
    state.currentPageId = 'blank-sheet';
    currentPageLabel.textContent = 'Чистый лист';
    setZoom(1);
    state.lineMask.fill(0);
    lineArtCtx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    strokeCtx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    await restorePageCanvasState('blank-sheet');
    updateHistoryButtons();
    // Switch to brush if fill was active on blank sheet
    if (state.tool === 'fill') selectTool('brush');
  }

  function loadPage(pageId) {
    if (pageId === 'blank-sheet') {
      loadBlankPage();
      return;
    }

    const page = COLORING_PAGES.find(p => p.id === pageId) || COLORING_PAGES[0];
    state.currentPageId = page.id;
    currentPageLabel.textContent = page.title;
    canvasLoader.classList.remove('hidden');
    setZoom(1);

    const img = new Image();
    img.onload = async () => {
      const off = document.createElement('canvas');
      off.width = CANVAS_SIZE;
      off.height = CANVAS_SIZE;
      const offCtx = off.getContext('2d', { willReadFrequently: true });
      offCtx.fillStyle = '#FFFFFF';
      offCtx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

      const pad = 16;
      const avail = CANVAS_SIZE - pad * 2;
      const scale = Math.min(avail / img.width, avail / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      const dx = (CANVAS_SIZE - dw) / 2;
      const dy = (CANVAS_SIZE - dh) / 2;
      offCtx.drawImage(img, dx, dy, dw, dh);

      const srcData = offCtx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      const src = srcData.data;
      const lineOut = lineArtCtx.createImageData(CANVAS_SIZE, CANVAS_SIZE);
      const dst = lineOut.data;
      const mask = state.lineMask;

      for (let i = 0, p = 0; i < src.length; i += 4, p++) {
        const lum = 0.299 * src[i] + 0.587 * src[i + 1] + 0.114 * src[i + 2];
        mask[p] = lum < 175 ? 1 : 0;

        if (lum >= 225) {
          dst[i + 3] = 0;
        } else {
          const alpha = lum <= 110 ? 255 : Math.round(((225 - lum) / 115) * 255);
          dst[i] = 24;
          dst[i + 1] = 26;
          dst[i + 2] = 36;
          dst[i + 3] = alpha;
        }
      }

      lineArtCtx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      lineArtCtx.putImageData(lineOut, 0, 0);
      strokeCtx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

      await restorePageCanvasState(page.id);
      updateHistoryButtons();
      canvasLoader.classList.add('hidden');
    };

    img.onerror = () => {
      canvasLoader.classList.add('hidden');
      showToast('Не удалось загрузить картинку');
    };

    img.src = page.src;
  }

  // ==================== SMART IMAGE UPLOAD & CONTOUR CONVERTER ====================
  const uploadState = {
    img: null,
    fileName: 'Моя картинка',
    mode: 'lineart', // 'lineart' | 'edges'
    sensitivity: 50,
  };

  function detectIfColoredImage(img) {
    const sample = document.createElement('canvas');
    sample.width = 96;
    sample.height = 96;
    const sctx = sample.getContext('2d', { willReadFrequently: true });
    sctx.fillStyle = '#FFFFFF';
    sctx.fillRect(0, 0, 96, 96);
    sctx.drawImage(img, 0, 0, 96, 96);
    const data = sctx.getImageData(0, 0, 96, 96).data;
    let colorful = 0;
    const total = 96 * 96;
    for (let i = 0; i < data.length; i += 4) {
      const spread = Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]);
      if (spread > 35) colorful++;
    }
    return colorful / total > 0.14;
  }

  function processUploadedImageToCanvas(img, targetCanvas, mode, sensitivity) {
    const size = targetCanvas.width;
    const ctx = targetCanvas.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);

    const pad = Math.round(size * 0.02);
    const avail = size - pad * 2;
    const scale = Math.min(avail / img.width, avail / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    const dx = (size - dw) / 2;
    const dy = (size - dh) / 2;
    ctx.drawImage(img, dx, dy, dw, dh);

    const imgData = ctx.getImageData(0, 0, size, size);
    const src = imgData.data;
    const out = ctx.createImageData(size, size);
    const dst = out.data;

    if (mode === 'lineart') {
      // Threshold slider (15..90) mapped to luminance cutoff (120..235)
      const cutoff = 105 + Math.round((sensitivity / 100) * 140);
      for (let i = 0; i < src.length; i += 4) {
        const lum = 0.299 * src[i] + 0.587 * src[i + 1] + 0.114 * src[i + 2];
        const v = lum < cutoff ? 18 : 255;
        dst[i] = v;
        dst[i + 1] = v;
        dst[i + 2] = v;
        dst[i + 3] = 255;
      }
      ctx.putImageData(out, 0, 0);
      return;
    }

    // Mode: 'edges' — Convert colored illustration/photo into crisp B&W coloring lines via smoothed Sobel
    const gray = new Float32Array(size * size);
    for (let i = 0, p = 0; i < src.length; i += 4, p++) {
      gray[p] = 0.299 * src[i] + 0.587 * src[i + 1] + 0.114 * src[i + 2];
    }

    // Light 3x3 box blur to suppress photo grain
    const smooth = new Float32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const idx = row + x;
        smooth[idx] =
          (gray[idx - size - 1] + gray[idx - size] + gray[idx - size + 1] +
            gray[idx - 1] + gray[idx] + gray[idx + 1] +
            gray[idx + size - 1] + gray[idx + size] + gray[idx + size + 1]) / 9;
      }
    }

    // Higher sensitivity = lower edge threshold (more detail lines)
    const edgeThreshold = Math.max(22, 165 - sensitivity * 1.45);
    dst.fill(255);

    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const idx = row + x;
        const gx =
          -smooth[idx - size - 1] + smooth[idx - size + 1]
          - 2 * smooth[idx - 1] + 2 * smooth[idx + 1]
          - smooth[idx + size - 1] + smooth[idx + size + 1];
        const gy =
          -smooth[idx - size - 1] - 2 * smooth[idx - size] - smooth[idx - size + 1]
          + smooth[idx + size - 1] + 2 * smooth[idx + size] + smooth[idx + size + 1];
        const mag = Math.abs(gx) + Math.abs(gy);
        if (mag > edgeThreshold) {
          const off = idx * 4;
          dst[off] = 20;
          dst[off + 1] = 22;
          dst[off + 2] = 30;
          dst[off + 3] = 255;
        }
      }
    }

    ctx.putImageData(out, 0, 0);
  }

  function renderUploadPreview() {
    if (!uploadState.img) return;
    processUploadedImageToCanvas(
      uploadState.img,
      uploadPreviewCanvas,
      uploadState.mode,
      uploadState.sensitivity
    );
  }

  function setUploadMode(mode) {
    uploadState.mode = mode;
    uploadModeTabs.querySelectorAll('.mode-tab').forEach(tab => {
      tab.classList.toggle('is-active', tab.dataset.mode === mode);
    });
    renderUploadPreview();
  }

  function handleUploadImage(file) {
    if (!file || !file.type.startsWith('image/')) {
      showToast('Выберите файл изображения (PNG, JPG, WEBP)');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        uploadState.img = img;
        uploadState.fileName = file.name.replace(/\.[^.]+$/, '').slice(0, 26) || 'Моя картинка';
        uploadState.sensitivity = 50;
        uploadThresholdSlider.value = '50';
        const isColored = detectIfColoredImage(img);
        galleryModal.classList.add('hidden');
        uploadModal.classList.remove('hidden');
        setUploadMode(isColored ? 'edges' : 'lineart');
        playPop();
      };
      img.onerror = () => showToast('Не удалось открыть это изображение');
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function confirmUploadedImage() {
    if (!uploadState.img) return;
    const out = document.createElement('canvas');
    out.width = CANVAS_SIZE;
    out.height = CANVAS_SIZE;
    processUploadedImageToCanvas(uploadState.img, out, uploadState.mode, uploadState.sensitivity);
    const processedDataUrl = out.toDataURL('image/png');

    const id = `custom-${Date.now()}`;
    const newPage = {
      id,
      title: uploadState.fileName,
      category: 'custom',
      categoryLabel: '📁 Загружено',
      src: processedDataUrl,
      createdAt: Date.now(),
    };
    COLORING_PAGES.unshift(newPage);
    saveGeneratedPageToDb(newPage);
    uploadModal.classList.add('hidden');
    loadPage(id);
    playSuccess();
    showToast('Картинка готова! Можно раскрашивать 🎨');
  }

  // ==================== REGION MASK (STAY INSIDE LINES & PATTERN FILL) ====================
  function findNearestOpenPixel(x0, y0) {
    const mask = state.lineMask;
    if (mask[y0 * CANVAS_SIZE + x0] === 0) return [x0, y0];
    for (let r = 1; r <= 7; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
          const nx = x0 + dx;
          const ny = y0 + dy;
          if (nx >= 0 && nx < CANVAS_SIZE && ny >= 0 && ny < CANVAS_SIZE) {
            if (mask[ny * CANVAS_SIZE + nx] === 0) return [nx, ny];
          }
        }
      }
    }
    return null;
  }

  function buildRegionMaskAt(startX, startY) {
    const x0 = Math.max(0, Math.min(CANVAS_SIZE - 1, Math.floor(startX)));
    const y0 = Math.max(0, Math.min(CANVAS_SIZE - 1, Math.floor(startY)));
    const seed = findNearestOpenPixel(x0, y0);
    if (!seed) return null;

    const mask = state.lineMask;
    const visited = floodVisited;
    visited.fill(0);
    const out = regionMaskImgData.data;
    out.fill(0);

    let sp = 0;
    floodStack[sp++] = seed[1] * CANVAS_SIZE + seed[0];

    let minX = CANVAS_SIZE, maxX = 0, minY = CANVAS_SIZE, maxY = 0;

    while (sp > 0) {
      const idx = floodStack[--sp];
      if (visited[idx]) continue;

      const y = (idx / CANVAS_SIZE) | 0;
      const x = idx - y * CANVAS_SIZE;
      const rowOffset = y * CANVAS_SIZE;

      let lx = x;
      while (lx > 0 && !visited[rowOffset + lx - 1] && mask[rowOffset + lx - 1] === 0) {
        lx--;
      }

      let spanAbove = false;
      let spanBelow = false;
      let cx = lx;

      while (cx < CANVAS_SIZE && !visited[rowOffset + cx] && mask[rowOffset + cx] === 0) {
        const cIdx = rowOffset + cx;
        visited[cIdx] = 1;
        out[cIdx * 4 + 3] = 255;

        if (cx < minX) minX = cx;
        if (cx > maxX) maxX = cx;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;

        if (y > 0) {
          const upIdx = cIdx - CANVAS_SIZE;
          const upOpen = !visited[upIdx] && mask[upIdx] === 0;
          if (!spanAbove && upOpen) {
            floodStack[sp++] = upIdx;
            spanAbove = true;
          } else if (spanAbove && !upOpen) {
            spanAbove = false;
          }
        }

        if (y < CANVAS_SIZE - 1) {
          const dnIdx = cIdx + CANVAS_SIZE;
          const dnOpen = !visited[dnIdx] && mask[dnIdx] === 0;
          if (!spanBelow && dnOpen) {
            floodStack[sp++] = dnIdx;
            spanBelow = true;
          } else if (spanBelow && !dnOpen) {
            spanBelow = false;
          }
        }
        cx++;
      }
    }

    const yStart = Math.max(1, minY - 1);
    const yEnd = Math.min(CANVAS_SIZE - 2, maxY + 1);
    const xStart = Math.max(1, minX - 1);
    const xEnd = Math.min(CANVAS_SIZE - 2, maxX + 1);

    for (let y = yStart; y <= yEnd; y++) {
      const row = y * CANVAS_SIZE;
      for (let x = xStart; x <= xEnd; x++) {
        const idx = row + x;
        if (
          mask[idx] === 1 &&
          (visited[idx - 1] || visited[idx + 1] || visited[idx - CANVAS_SIZE] || visited[idx + CANVAS_SIZE])
        ) {
          out[idx * 4 + 3] = 255;
        }
      }
    }

    regionMaskCtx.putImageData(regionMaskImgData, 0, 0);
    return { minX, minY, maxX, maxY };
  }

  function applyRegionClipToStroke() {
    if (!state.hasActiveRegionMask) return;
    strokeCtx.save();
    strokeCtx.globalCompositeOperation = 'destination-in';
    strokeCtx.drawImage(regionMaskCanvas, 0, 0);
    strokeCtx.restore();
  }

  // ==================== SMART FLOOD FILL (SOLID, RAINBOW & PATTERNS) ====================
  function createRainbowGradient(ctx, x1, y1, x2, y2) {
    const grad = ctx.createLinearGradient(x1, y1, x2, y2);
    grad.addColorStop(0.0, '#FF3B5C');
    grad.addColorStop(0.18, '#FF9F1C');
    grad.addColorStop(0.36, '#FFD60A');
    grad.addColorStop(0.54, '#38B000');
    grad.addColorStop(0.72, '#00BBF9');
    grad.addColorStop(0.88, '#6C63FF');
    grad.addColorStop(1.0, '#F15BB5');
    return grad;
  }

  function drawHeartPath(ctx, cx, cy, size) {
    ctx.beginPath();
    const topCurveHeight = size * 0.3;
    ctx.moveTo(cx, cy + topCurveHeight);
    ctx.bezierCurveTo(cx, cy, cx - size / 2, cy, cx - size / 2, cy + topCurveHeight);
    ctx.bezierCurveTo(cx - size / 2, cy + (size + topCurveHeight) / 2, cx, cy + (size + topCurveHeight) / 1.4, cx, cy + size);
    ctx.bezierCurveTo(cx, cy + (size + topCurveHeight) / 1.4, cx + size / 2, cy + (size + topCurveHeight) / 2, cx + size / 2, cy + topCurveHeight);
    ctx.bezierCurveTo(cx + size / 2, cy, cx, cy, cx, cy + topCurveHeight);
    ctx.closePath();
  }

  const patternTileCache = new Map();

  function createPatternFillTile(patternType) {
    if (patternTileCache.has(patternType)) {
      return patternTileCache.get(patternType);
    }
    const tile = document.createElement('canvas');
    const s = 48;
    tile.width = s;
    tile.height = s;
    const tctx = tile.getContext('2d');

    if (patternType === 'dots') {
      tctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      tctx.beginPath();
      tctx.arc(12, 12, 6, 0, Math.PI * 2);
      tctx.arc(36, 36, 6, 0, Math.PI * 2);
      tctx.fill();
    } else if (patternType === 'stars') {
      drawStar(tctx, 14, 14, 8, 5, 'rgba(255, 255, 255, 0.85)');
      drawStar(tctx, 38, 36, 7, 5, 'rgba(255, 245, 160, 0.88)');
    } else if (patternType === 'hearts') {
      tctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      drawHeartPath(tctx, 13, 8, 13);
      tctx.fill();
      drawHeartPath(tctx, 37, 30, 13);
      tctx.fill();
    } else if (patternType === 'stripes') {
      tctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      tctx.lineWidth = 9;
      tctx.beginPath();
      tctx.moveTo(-12, 12); tctx.lineTo(12, -12);
      tctx.moveTo(-12, 60); tctx.lineTo(60, -12);
      tctx.moveTo(36, 60); tctx.lineTo(60, 36);
      tctx.stroke();
    }
    patternTileCache.set(patternType, tile);
    return tile;
  }

  function patternOrRainbowFloodFill(startX, startY) {
    const bounds = buildRegionMaskAt(startX, startY);
    if (!bounds) {
      playTone(200, 0.05, 'sine', 0.04);
      return false;
    }

    const { minX, minY, maxX, maxY } = bounds;
    const bw = Math.max(16, maxX - minX + 1);
    const bh = Math.max(16, maxY - minY + 1);

    patternCtx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    patternCtx.save();

    // Base fill: Rainbow gradient, Custom/Preset gradient, 2-tone auto gradient, or solid base color
    if (state.color === RAINBOW_COLOR) {
      patternCtx.fillStyle = createRainbowGradient(patternCtx, minX, minY, maxX, maxY);
    } else if (state.color === GRADIENT_COLOR && state.activeGradient) {
      patternCtx.fillStyle = createCanvasGradientForBox(patternCtx, state.activeGradient, minX, minY, maxX, maxY);
    } else if (state.fillPattern === 'gradient') {
      const [r, g, b] = hexToRgb(state.color);
      const { h, s, v } = rgbToHsv(r, g, b);
      const [r2, g2, b2] = hsvToRgb((h + 38) % 360, Math.max(0.25, s * 0.65), Math.min(1, v * 1.15 + 0.12));
      const grad = patternCtx.createLinearGradient(minX, minY, maxX, maxY);
      grad.addColorStop(0, state.color);
      grad.addColorStop(1, rgbToHex(r2, g2, b2));
      patternCtx.fillStyle = grad;
    } else {
      patternCtx.fillStyle = state.color;
    }
    patternCtx.fillRect(minX - 2, minY - 2, bw + 4, bh + 4);

    // Optional pattern overlay (dots / stars / hearts / stripes)
    if (state.fillPattern !== 'solid' && state.fillPattern !== 'gradient') {
      const tile = createPatternFillTile(state.fillPattern, state.color);
      const pat = patternCtx.createPattern(tile, 'repeat');
      patternCtx.fillStyle = pat;
      patternCtx.fillRect(minX - 2, minY - 2, bw + 4, bh + 4);
    }

    // Clip to exact region mask
    patternCtx.globalCompositeOperation = 'destination-in';
    patternCtx.drawImage(regionMaskCanvas, 0, 0);
    patternCtx.restore();

    colorCtx.drawImage(patternCanvas, 0, 0);
    pushHistory();
    playSplash();
    return true;
  }

  function solidFloodFill(startX, startY, fillHex) {
    const x0 = Math.floor(startX);
    const y0 = Math.floor(startY);
    if (x0 < 0 || x0 >= CANVAS_SIZE || y0 < 0 || y0 >= CANVAS_SIZE) return false;

    const mask = state.lineMask;
    const startIdx = y0 * CANVAS_SIZE + x0;
    if (mask[startIdx] === 1) {
      playTone(200, 0.05, 'sine', 0.04);
      return false;
    }

    const imgData = colorCtx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    const data = imgData.data;
    const [fr, fg, fb] = hexToRgb(fillHex);

    const p0 = startIdx * 4;
    const tr = data[p0];
    const tg = data[p0 + 1];
    const tb = data[p0 + 2];

    if (Math.abs(tr - fr) <= 3 && Math.abs(tg - fg) <= 3 && Math.abs(tb - fb) <= 3) {
      return false;
    }

    const tolerance = 34;
    const visited = floodVisited;
    visited.fill(0);

    function canFill(idx) {
      if (visited[idx] || mask[idx] === 1) return false;
      const off = idx * 4;
      return (
        Math.abs(data[off] - tr) <= tolerance &&
        Math.abs(data[off + 1] - tg) <= tolerance &&
        Math.abs(data[off + 2] - tb) <= tolerance
      );
    }

    let sp = 0;
    floodStack[sp++] = startIdx;
    let minX = CANVAS_SIZE, maxX = 0, minY = CANVAS_SIZE, maxY = 0;

    while (sp > 0) {
      const idx = floodStack[--sp];
      if (visited[idx]) continue;

      const y = (idx / CANVAS_SIZE) | 0;
      const x = idx - y * CANVAS_SIZE;
      const rowOffset = y * CANVAS_SIZE;

      let lx = x;
      while (lx > 0 && canFill(rowOffset + lx - 1)) {
        lx--;
      }

      let spanAbove = false;
      let spanBelow = false;
      let cx = lx;

      while (cx < CANVAS_SIZE && canFill(rowOffset + cx)) {
        const cIdx = rowOffset + cx;
        visited[cIdx] = 1;
        const off = cIdx * 4;
        data[off] = fr;
        data[off + 1] = fg;
        data[off + 2] = fb;
        data[off + 3] = 255;

        if (cx < minX) minX = cx;
        if (cx > maxX) maxX = cx;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;

        if (y > 0) {
          const upIdx = cIdx - CANVAS_SIZE;
          const upMatch = canFill(upIdx);
          if (!spanAbove && upMatch) {
            floodStack[sp++] = upIdx;
            spanAbove = true;
          } else if (spanAbove && !upMatch) {
            spanAbove = false;
          }
        }

        if (y < CANVAS_SIZE - 1) {
          const dnIdx = cIdx + CANVAS_SIZE;
          const dnMatch = canFill(dnIdx);
          if (!spanBelow && dnMatch) {
            floodStack[sp++] = dnIdx;
            spanBelow = true;
          } else if (spanBelow && !dnMatch) {
            spanBelow = false;
          }
        }
        cx++;
      }
    }

    // Dilation only inside the filled region's bounding box (up to 20x faster on small details!)
    const yStart = Math.max(1, minY - 1);
    const yEnd = Math.min(CANVAS_SIZE - 2, maxY + 1);
    const xStart = Math.max(1, minX - 1);
    const xEnd = Math.min(CANVAS_SIZE - 2, maxX + 1);

    for (let y = yStart; y <= yEnd; y++) {
      const row = y * CANVAS_SIZE;
      for (let x = xStart; x <= xEnd; x++) {
        const idx = row + x;
        if (
          mask[idx] === 1 &&
          (visited[idx - 1] || visited[idx + 1] || visited[idx - CANVAS_SIZE] || visited[idx + CANVAS_SIZE])
        ) {
          const off = idx * 4;
          data[off] = fr;
          data[off + 1] = fg;
          data[off + 2] = fb;
          data[off + 3] = 255;
        }
      }
    }

    colorCtx.putImageData(imgData, 0, 0);
    pushHistory();
    playSplash();
    return true;
  }

  function performFill(x, y, clientX, clientY) {
    let ok = false;
    if (state.color === RAINBOW_COLOR || state.color === GRADIENT_COLOR || state.fillPattern !== 'solid') {
      ok = patternOrRainbowFloodFill(x, y);
    } else {
      ok = solidFloodFill(x, y, state.color);
    }
    if (ok) spawnTapBurst(clientX, clientY);
  }

  // ==================== STICKERS ====================
  function stampSticker(x, y, clientX, clientY) {
    const size = Math.max(42, state.brushSize * 2.2);
    const tilt = (Math.random() - 0.5) * 0.35;

    const targetCtx = state.stayInsideLines ? strokeCtx : colorCtx;
    let masked = false;
    if (state.stayInsideLines) {
      const bounds = buildRegionMaskAt(x, y);
      if (bounds) {
        masked = true;
        strokeCtx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      }
    }

    targetCtx.save();
    targetCtx.translate(x, y);
    targetCtx.rotate(tilt);
    targetCtx.font = `${size}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
    targetCtx.textAlign = 'center';
    targetCtx.textBaseline = 'middle';
    targetCtx.fillText(state.activeSticker, 0, 0);
    targetCtx.restore();

    if (masked) {
      strokeCtx.save();
      strokeCtx.globalCompositeOperation = 'destination-in';
      strokeCtx.drawImage(regionMaskCanvas, 0, 0);
      strokeCtx.restore();
      colorCtx.drawImage(strokeCanvas, 0, 0);
      strokeCtx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    }

    pushHistory();
    playStickerPop();
    spawnTapBurst(clientX, clientY);
  }

  // ==================== EYEDROPPER ====================
  function pickColorFromCanvas(x, y) {
    const px = Math.max(0, Math.min(CANVAS_SIZE - 1, Math.floor(x)));
    const py = Math.max(0, Math.min(CANVAS_SIZE - 1, Math.floor(y)));
    const pixel = colorCtx.getImageData(px, py, 1, 1).data;
    const hex = rgbToHex(pixel[0], pixel[1], pixel[2]);
    setColor(hex, true);
    selectTool(state.lastDrawTool || 'brush');
    playPop();
    showToast(`Выбран цвет ${hex}`);
  }

  // ==================== DRAWING TOOLS ====================
  function getCanvasPoint(e) {
    const rect = colorCanvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_SIZE,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_SIZE,
    };
  }

  function drawRoundSegment(ctx, p1, p2, size, color) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = size;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
    ctx.restore();
  }

  function drawCrayonSegment(ctx, p1, p2, size, color) {
    const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const steps = Math.max(1, Math.ceil(dist / 2.5));
    const [r, g, b] = hexToRgb(color);
    ctx.save();
    const radius = size * 0.55;
    const grainsPerStep = Math.max(8, Math.floor(size * 0.85));

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = p1.x + (p2.x - p1.x) * t;
      const cy = p1.y + (p2.y - p1.y) * t;

      for (let k = 0; k < grainsPerStep; k++) {
        const angle = Math.random() * Math.PI * 2;
        const rad = Math.sqrt(Math.random()) * radius;
        const gx = cx + Math.cos(angle) * rad;
        const gy = cy + Math.sin(angle) * rad;
        const dotSize = 1.4 + Math.random() * 2.4;
        const alpha = 0.25 + Math.random() * 0.5;
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        ctx.fillRect(gx, gy, dotSize, dotSize);
      }
    }
    ctx.restore();
  }

  function drawStar(ctx, x, y, outerR, points, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.random() * Math.PI);
    ctx.fillStyle = color;
    ctx.beginPath();
    const innerR = outerR * 0.42;
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / points;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  let lastSparkleSound = 0;
  function drawSparkleSegment(ctx, p1, p2, size) {
    const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    if (dist < 4 && p1 !== p2) return;
    const steps = Math.max(1, Math.ceil(dist / Math.max(10, size * 0.45)));
    const primaryCol = getActiveStrokeColor(14);
    const sparkleColors = [
      primaryCol,
      '#FFD60A',
      '#FF66B3',
      '#38E4FF',
      '#B56BFF',
      '#FFFFFF',
    ];

    for (let i = 0; i < steps; i++) {
      const t = steps === 1 ? 1 : i / (steps - 1);
      const bx = p1.x + (p2.x - p1.x) * t;
      const by = p1.y + (p2.y - p1.y) * t;

      const count = 2 + Math.floor(Math.random() * 2);
      for (let k = 0; k < count; k++) {
        const angle = Math.random() * Math.PI * 2;
        const spread = Math.random() * size * 0.9;
        const sx = bx + Math.cos(angle) * spread;
        const sy = by + Math.sin(angle) * spread;
        const c = sparkleColors[Math.floor(Math.random() * sparkleColors.length)];
        const kind = Math.random();
        if (kind < 0.45) {
          drawStar(ctx, sx, sy, 4 + Math.random() * (size * 0.35), 4, c);
        } else if (kind < 0.78) {
          drawStar(ctx, sx, sy, 4 + Math.random() * (size * 0.32), 5, c);
        } else {
          ctx.save();
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.arc(sx, sy, 2 + Math.random() * (size * 0.14), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    const now = performance.now();
    if (now - lastSparkleSound > 130) {
      playSparkle();
      lastSparkleSound = now;
    }
  }

  function drawWatercolorSegment(ctx, p1, p2, size, color) {
    const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const steps = Math.max(1, Math.ceil(dist / Math.max(3, size * 0.18)));
    const [r, g, b] = hexToRgb(color);
    const radius = size * 0.78;
    ctx.save();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = p1.x + (p2.x - p1.x) * t;
      const cy = p1.y + (p2.y - p1.y) * t;
      const grad = ctx.createRadialGradient(cx, cy, radius * 0.12, cx, cy, radius);
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.42)`);
      grad.addColorStop(0.65, `rgba(${r}, ${g}, ${b}, 0.22)`);
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSpraySegment(ctx, p1, p2, size, color) {
    const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const steps = Math.max(1, Math.ceil(dist / 4));
    const [r, g, b] = hexToRgb(color);
    const radius = size * 0.95;
    const droplets = Math.max(14, Math.floor(size * 1.15));
    ctx.save();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = p1.x + (p2.x - p1.x) * t;
      const cy = p1.y + (p2.y - p1.y) * t;
      for (let k = 0; k < droplets; k++) {
        // Soft Gaussian-like cluster (denser near center)
        const angle = Math.random() * Math.PI * 2;
        const rad = ((Math.random() + Math.random()) / 2) * radius;
        const dx = cx + Math.cos(angle) * rad;
        const dy = cy + Math.sin(angle) * rad;
        const dotR = 0.9 + Math.random() * 1.9;
        const alpha = 0.25 + (1 - rad / radius) * 0.55;
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(dx, dy, dotR, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function renderNeonPath(ctx, pts, size) {
    if (!pts.length) return;

    // Build smooth quadratic path helper
    function tracePath() {
      ctx.beginPath();
      if (pts.length === 1) {
        ctx.moveTo(pts[0].x, pts[0].y);
        ctx.lineTo(pts[0].x + 0.1, pts[0].y + 0.1);
      } else {
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) {
          const mx = (pts[i].x + pts[i + 1].x) / 2;
          const my = (pts[i].y + pts[i + 1].y) / 2;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
        }
        const last = pts[pts.length - 1];
        ctx.lineTo(last.x, last.y);
      }
    }

    // Resolve neon stroke style & glow color
    let strokeStyle = state.neonColor;
    let glowColor = state.neonColor;
    if (state.color === RAINBOW_COLOR) {
      strokeStyle = createRainbowGradient(ctx, 0, 0, CANVAS_SIZE, CANVAS_SIZE);
      glowColor = '#FF3B8D';
    } else if (state.color === GRADIENT_COLOR && state.activeGradient) {
      strokeStyle = createCanvasGradientForBox(ctx, state.activeGradient, 0, 0, CANVAS_SIZE, CANVAS_SIZE);
      glowColor = state.activeGradient.c1;
    }

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Pass 1: Wide soft neon halo
    ctx.globalAlpha = 0.28;
    ctx.strokeStyle = strokeStyle;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = Math.max(14, size * 1.15);
    ctx.lineWidth = size * 1.55;
    tracePath();
    ctx.stroke();

    // Pass 2: Intense vibrant neon tube
    ctx.globalAlpha = 0.96;
    ctx.strokeStyle = strokeStyle;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = Math.max(8, size * 0.55);
    ctx.lineWidth = size * 0.88;
    tracePath();
    ctx.stroke();

    // Pass 3: Crisp luminous core (clean uninterrupted line!)
    ctx.globalAlpha = 0.92;
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(2, size * 0.28);
    tracePath();
    ctx.stroke();

    ctx.restore();
  }

  let neonRafId = 0;
  function scheduleNeonRender() {
    if (neonRafId) return;
    neonRafId = requestAnimationFrame(() => {
      neonRafId = 0;
      if (!state.isDrawing || state.tool !== 'neon') return;
      strokeCtx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      renderNeonPath(strokeCtx, state.neonPoints, state.brushSize);
      if (state.hasActiveRegionMask) {
        applyRegionClipToStroke();
      }
    });
  }
  function renderToolSegment(ctx, p1, p2) {
    if (state.tool === 'marker') {
      const style =
        state.color === GRADIENT_COLOR && state.activeGradient
          ? createCanvasGradientForBox(ctx, state.activeGradient, 0, 0, CANVAS_SIZE, CANVAS_SIZE)
          : getActiveStrokeColor(4);
      drawRoundSegment(ctx, p1, p2, state.brushSize * 1.15, style);
    } else if (state.tool === 'brush') {
      const style =
        state.color === GRADIENT_COLOR && state.activeGradient
          ? createCanvasGradientForBox(ctx, state.activeGradient, 0, 0, CANVAS_SIZE, CANVAS_SIZE)
          : getActiveStrokeColor(4);
      drawRoundSegment(ctx, p1, p2, state.brushSize, style);
    } else if (state.tool === 'eraser') {
      drawRoundSegment(ctx, p1, p2, state.brushSize * 1.25, '#FFFFFF');
    } else if (state.tool === 'crayon') {
      drawCrayonSegment(ctx, p1, p2, state.brushSize, getActiveStrokeColor(5));
    } else if (state.tool === 'watercolor') {
      drawWatercolorSegment(ctx, p1, p2, state.brushSize, getActiveStrokeColor(3.5));
    } else if (state.tool === 'spray') {
      drawSpraySegment(ctx, p1, p2, state.brushSize, getActiveStrokeColor(5));
    } else if (state.tool === 'neon') {
      scheduleNeonRender();
    } else if (state.tool === 'mirror') {
      const style =
        state.color === GRADIENT_COLOR && state.activeGradient
          ? createCanvasGradientForBox(ctx, state.activeGradient, 0, 0, CANVAS_SIZE, CANVAS_SIZE)
          : getActiveStrokeColor(4);
      drawRoundSegment(ctx, p1, p2, state.brushSize, style);
      drawRoundSegment(
        ctx,
        { x: CANVAS_SIZE - p1.x, y: p1.y },
        { x: CANVAS_SIZE - p2.x, y: p2.y },
        state.brushSize,
        style
      );
    } else if (state.tool === 'sparkle') {
      drawSparkleSegment(ctx, p1, p2, state.brushSize);
    }
  }

  function shouldUseStrokeLayer() {
    if (state.tool === 'mirror') return false;
    return (
      state.tool === 'marker' ||
      state.tool === 'watercolor' ||
      state.tool === 'neon' ||
      state.stayInsideLines
    );
  }

  function getStrokeLayerAlpha() {
    if (state.tool === 'marker') return 0.62;
    if (state.tool === 'watercolor') return 0.55;
    return 1;
  }

  // ==================== PINCH-TO-ZOOM + PANNING + POINTER EVENTS ====================
  const activePointers = new Map();
  let pinchStartDist = 0;
  let pinchStartZoom = 1;
  let pinchLastMid = null;
  let isPinching = false;
  let pinchCooldownUntil = 0;
  let strokeStartTime = 0;
  let pendingTouch = null; // delays touch action briefly so 2-finger pinch never paints!
  let isPanningDrag = false;
  let panLastPt = null;

  function clearPendingTouch() {
    if (!pendingTouch) return;
    clearTimeout(pendingTouch.timer);
    pendingTouch = null;
  }

  function setPanMode(enabled) {
    state.panMode = enabled && state.zoom > 1;
    panToggleBtn.classList.toggle('is-active', state.panMode);
    panToggleBtn.setAttribute('aria-pressed', String(state.panMode));
    canvasFrame.classList.toggle('is-panning', state.panMode || state.spacePressed);
    if (state.panMode) brushCursor.classList.add('hidden');
  }

  function cancelActiveStroke(rollbackCanvas = false) {
    clearPendingTouch();
    if (!state.isDrawing) return;
    if (neonRafId) {
      cancelAnimationFrame(neonRafId);
      neonRafId = 0;
    }
    if (state.tool === 'neon' && state.neonPoints.length) {
      strokeCtx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      renderNeonPath(strokeCtx, state.neonPoints, state.brushSize);
      if (state.hasActiveRegionMask) applyRegionClipToStroke();
    }
    state.isDrawing = false;
    state.lastPt = null;
    state.neonPoints = [];
    state.hasActiveRegionMask = false;
    strokeCtx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    strokeCanvas.style.opacity = '1';
    // Roll back any accidental 1-finger stroke painted right before finger #2 landed
    if (rollbackCanvas && state.historyIndex >= 0 && state.history[state.historyIndex]) {
      colorCtx.putImageData(state.history[state.historyIndex], 0, 0);
    }
  }

  function startSinglePointerAction(pt, clientX, clientY) {
    if (state.tool === 'fill') {
      performFill(pt.x, pt.y, clientX, clientY);
      return;
    }

    if (state.tool === 'sticker') {
      stampSticker(pt.x, pt.y, clientX, clientY);
      return;
    }

    if (state.tool === 'eyedropper') {
      pickColorFromCanvas(pt.x, pt.y);
      return;
    }

    state.hasActiveRegionMask = false;
    if (state.stayInsideLines && state.tool !== 'mirror') {
      state.hasActiveRegionMask = Boolean(buildRegionMaskAt(pt.x, pt.y));
      if (!state.hasActiveRegionMask) {
        playTone(200, 0.05, 'sine', 0.04);
        return;
      }
    }

    state.isDrawing = true;
    strokeStartTime = performance.now();
    state.lastPt = pt;
    if (state.tool === 'neon') {
      state.neonPoints = [pt];
      state.neonColor = state.color === RAINBOW_COLOR || state.color === GRADIENT_COLOR ? '#FF3B8D' : state.color;
    }

    const useStroke = shouldUseStrokeLayer();
    const targetCtx = useStroke ? strokeCtx : colorCtx;

    if (useStroke) {
      strokeCtx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      strokeCanvas.style.opacity = String(getStrokeLayerAlpha());
    }

    renderToolSegment(targetCtx, pt, { x: pt.x + 0.1, y: pt.y + 0.1 });
    if (useStroke && state.hasActiveRegionMask) {
      applyRegionClipToStroke();
    }
  }

  function handlePointerDown(e) {
    const isMiddleMouse = e.pointerType === 'mouse' && e.button === 1;
    if (e.button !== 0 && !isMiddleMouse && e.pointerType === 'mouse') return;
    e.preventDefault();
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    // Two-finger pinch-to-zoom AND 2-finger pan simultaneously!
    if (activePointers.size >= 2) {
      const justStarted = performance.now() - strokeStartTime < 220;
      cancelActiveStroke(justStarted);
      isPanningDrag = false;
      isPinching = true;
      const pts = Array.from(activePointers.values());
      pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchStartZoom = state.zoom;
      pinchLastMid = {
        x: (pts[0].x + pts[1].x) / 2,
        y: (pts[0].y + pts[1].y) / 2,
      };
      return;
    }

    // Ignore stray single-finger touches right after finishing a pinch
    if (isPinching || performance.now() < pinchCooldownUntil) return;

    try {
      colorCanvas.setPointerCapture(e.pointerId);
    } catch (_) {}

    // Pan mode (✋ button, Space+drag, or middle-mouse drag)
    if (state.panMode || state.spacePressed || isMiddleMouse) {
      isPanningDrag = true;
      panLastPt = { x: e.clientX, y: e.clientY };
      return;
    }

    const pt = getCanvasPoint(e);

    // For touchscreens, wait briefly (70ms) so a 2-finger pinch never triggers accidental paint/fill!
    if (e.pointerType === 'touch') {
      clearPendingTouch();
      const pointerId = e.pointerId;
      const clientX = e.clientX;
      const clientY = e.clientY;
      pendingTouch = {
        pointerId,
        pt,
        clientX,
        clientY,
        timer: setTimeout(() => {
          if (!pendingTouch || pendingTouch.pointerId !== pointerId) return;
          if (activePointers.size === 1 && !isPinching) {
            const p = pendingTouch;
            pendingTouch = null;
            startSinglePointerAction(p.pt, p.clientX, p.clientY);
          } else {
            pendingTouch = null;
          }
        }, 70),
      };
      return;
    }

    startSinglePointerAction(pt, e.clientX, e.clientY);
  }

  function handlePointerMove(e) {
    if (activePointers.has(e.pointerId)) {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (isPinching && activePointers.size === 2 && pinchStartDist > 10) {
      e.preventDefault();
      const pts = Array.from(activePointers.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const mid = {
        x: (pts[0].x + pts[1].x) / 2,
        y: (pts[0].y + pts[1].y) / 2,
      };
      setZoom(pinchStartZoom * (dist / pinchStartDist));
      if (pinchLastMid) {
        canvasViewport.scrollLeft -= mid.x - pinchLastMid.x;
        canvasViewport.scrollTop -= mid.y - pinchLastMid.y;
      }
      pinchLastMid = mid;
      return;
    }

    if (isPanningDrag && panLastPt) {
      e.preventDefault();
      canvasViewport.scrollLeft -= e.clientX - panLastPt.x;
      canvasViewport.scrollTop -= e.clientY - panLastPt.y;
      panLastPt = { x: e.clientX, y: e.clientY };
      return;
    }

    // If a single touch moved clearly while waiting in the 70ms pinch window, start drawing immediately
    if (pendingTouch && pendingTouch.pointerId === e.pointerId && activePointers.size === 1) {
      const moved = Math.hypot(e.clientX - pendingTouch.clientX, e.clientY - pendingTouch.clientY);
      if (moved > 10) {
        const p = pendingTouch;
        clearPendingTouch();
        startSinglePointerAction(p.pt, p.clientX, p.clientY);
      }
    }

    updateBrushCursor(e);
    if (!state.isDrawing) return;
    e.preventDefault();
    const pt = getCanvasPoint(e);
    const prev = state.lastPt || pt;

    if (state.tool === 'neon') {
      if (Math.hypot(pt.x - prev.x, pt.y - prev.y) < 4) return;
      state.neonPoints.push(pt);
    }

    const useStroke = shouldUseStrokeLayer();
    const targetCtx = useStroke ? strokeCtx : colorCtx;

    renderToolSegment(targetCtx, prev, pt);
    if (state.tool !== 'eraser' && state.tool !== 'sparkle') {
      playPaintMelodyNote(pt);
    }
    if (useStroke && state.hasActiveRegionMask) {
      applyRegionClipToStroke();
    }

    state.lastPt = pt;
  }

  function handlePointerUp(e) {
    activePointers.delete(e.pointerId);

    if (isPinching) {
      clearPendingTouch();
      if (activePointers.size < 2) {
        pinchLastMid = null;
      }
      if (activePointers.size === 0) {
        isPinching = false;
        pinchCooldownUntil = performance.now() + 140;
      }
      return;
    }

    if (isPanningDrag) {
      isPanningDrag = false;
      panLastPt = null;
      return;
    }

    // Quick single-finger tap (e.g. Fill or Sticker) lifted before the 70ms window -> run immediately!
    if (pendingTouch && pendingTouch.pointerId === e.pointerId) {
      const p = pendingTouch;
      clearPendingTouch();
      startSinglePointerAction(p.pt, p.clientX, p.clientY);
      if (!state.isDrawing) return;
    }

    if (!state.isDrawing) return;
    if (neonRafId) {
      cancelAnimationFrame(neonRafId);
      neonRafId = 0;
    }
    if (state.tool === 'neon' && state.neonPoints.length) {
      strokeCtx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      renderNeonPath(strokeCtx, state.neonPoints, state.brushSize);
      if (state.hasActiveRegionMask) applyRegionClipToStroke();
    }
    state.isDrawing = false;
    state.lastPt = null;
    state.neonPoints = [];

    if (shouldUseStrokeLayer()) {
      colorCtx.save();
      colorCtx.globalAlpha = getStrokeLayerAlpha();
      colorCtx.drawImage(strokeCanvas, 0, 0);
      colorCtx.restore();
      strokeCtx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      strokeCanvas.style.opacity = '1';
    }

    state.hasActiveRegionMask = false;
    pushHistory();
  }

  function updateBrushCursor(e) {
    if (state.tool === 'fill' || state.tool === 'eyedropper' || state.tool === 'sticker' || e.pointerType !== 'mouse') {
      brushCursor.classList.add('hidden');
      return;
    }
    const rect = canvasFrame.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
      brushCursor.classList.add('hidden');
      return;
    }
    const scale = rect.width / CANVAS_SIZE;
    const mult = state.tool === 'eraser' ? 1.25 : state.tool === 'marker' ? 1.15 : 1;
    const diameter = Math.max(8, state.brushSize * mult * scale);
    brushCursor.style.width = `${diameter}px`;
    brushCursor.style.height = `${diameter}px`;
    brushCursor.style.left = `${x}px`;
    brushCursor.style.top = `${y}px`;
    brushCursor.classList.remove('hidden');
  }

  // ==================== ZOOM & FULLSCREEN ====================
  function setZoom(nextZoom) {
    const prevZoom = state.zoom;
    state.zoom = Math.max(0.75, Math.min(2.5, Math.round(nextZoom * 20) / 20));
    canvasFrame.style.setProperty('--zoom', String(state.zoom));
    zoomResetBtn.textContent = `${Math.round(state.zoom * 100)}%`;

    const isZoomedIn = state.zoom > 1;
    panToggleBtn.classList.toggle('hidden', !isZoomedIn);
    if (!isZoomedIn) {
      setPanMode(false);
    } else if (prevZoom <= 1 && state.zoom > 1) {
      requestAnimationFrame(() => {
        canvasViewport.scrollLeft = Math.max(0, (canvasViewport.scrollWidth - canvasViewport.clientWidth) / 2);
        canvasViewport.scrollTop = Math.max(0, (canvasViewport.scrollHeight - canvasViewport.clientHeight) / 2);
      });
    }
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  document.addEventListener('fullscreenchange', () => {
    const isFs = Boolean(document.fullscreenElement);
    fullscreenBtn.classList.toggle('is-active', isFs);
    fullscreenBtn.setAttribute('aria-pressed', String(isFs));
    fsEnterIcon.classList.toggle('hidden', isFs);
    fsExitIcon.classList.toggle('hidden', !isFs);
  });

  // ==================== UI RENDERING ====================
  function syncDockColorDot() {
    if (!dockColorDot) return;
    if (state.color === RAINBOW_COLOR) {
      dockColorDot.classList.add('is-rainbow');
      dockColorDot.style.background = '';
      dockColorDot.style.backgroundColor = '';
    } else if (state.color === GRADIENT_COLOR && state.activeGradient) {
      dockColorDot.classList.remove('is-rainbow');
      dockColorDot.style.backgroundColor = '';
      dockColorDot.style.background = gradientToCss(state.activeGradient);
    } else {
      dockColorDot.classList.remove('is-rainbow');
      dockColorDot.style.background = '';
      dockColorDot.style.backgroundColor = state.color;
    }
  }

  function setMobileDockTab(tabName) {
    studioMain.dataset.mobileTab = tabName;
    mobileDockTabs.querySelectorAll('.dock-tab').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.tab === tabName);
    });
  }

  function updateContextualControls(tool) {
    const isFill = tool === 'fill';
    const isEyedropper = tool === 'eyedropper';
    const showSize = !isFill && !isEyedropper;
    const showStayInside = !isFill && !isEyedropper && tool !== 'mirror';

    // Show Fill Patterns ONLY when Fill tool is active
    patternSection.classList.toggle('hidden', !isFill);
    patternDivider.classList.toggle('hidden', !isFill);

    // Show Brush Size ONLY for drawing/sticker/eraser tools
    sizeSection.classList.toggle('hidden', !showSize);
    sizeDivider.classList.toggle('hidden', !showSize);

    // Show Stay Inside Lines ONLY for tools that draw inside a region
    stayInsideToggle.classList.toggle('hidden', !showStayInside);
  }

  function setColor(hex, saveRecent = false) {
    const isRainbow = hex === RAINBOW_COLOR;
    state.activeGradient = null;
    state.color = isRainbow ? RAINBOW_COLOR : hex.toUpperCase();

    activeColorPreview.classList.toggle('is-rainbow', isRainbow);
    activeColorPreview.style.background = '';
    activeColorPreview.style.backgroundColor = isRainbow ? '' : state.color;
    syncDockColorDot();

    if (state.tool === 'eraser' || state.tool === 'eyedropper' || state.tool === 'sticker') {
      selectTool(state.lastDrawTool || 'brush');
    }

    document.querySelectorAll('.swatch').forEach(el => {
      el.classList.toggle('is-active', el.dataset.color.toUpperCase() === state.color);
    });
    document.querySelectorAll('.grad-swatch').forEach(el => el.classList.remove('is-active'));

    if (saveRecent && !isRainbow) {
      addRecentColor(state.color);
    }
  }

  function setGradientColor(grad) {
    state.activeGradient = { ...grad };
    state.color = GRADIENT_COLOR;

    activeColorPreview.classList.remove('is-rainbow');
    activeColorPreview.style.backgroundColor = '';
    activeColorPreview.style.background = gradientToCss(grad);
    syncDockColorDot();

    if (state.tool === 'eraser' || state.tool === 'eyedropper' || state.tool === 'sticker') {
      selectTool(state.lastDrawTool || 'brush');
    }

    document.querySelectorAll('.swatch').forEach(el => el.classList.remove('is-active'));
    document.querySelectorAll('.grad-swatch').forEach(el => {
      el.classList.toggle('is-active', el.dataset.gradId === grad.id);
    });
  }

  function renderGradients() {
    gradientGrid.innerHTML = '';
    PRESET_GRADIENTS.forEach(g => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'grad-swatch';
      btn.dataset.gradId = g.id;
      btn.style.background = gradientToCss(g);
      btn.title = `Градиент: ${g.name}`;
      btn.setAttribute('aria-label', `Градиент ${g.name}`);
      if (state.activeGradient && state.activeGradient.id === g.id) {
        btn.classList.add('is-active');
      }
      btn.addEventListener('click', () => {
        setGradientColor(g);
        playColorNote(GRADIENT_COLOR);
      });
      gradientGrid.appendChild(btn);
    });
  }

  function syncGradientBuilderUI() {
    const g = state.customGradient;
    gradLivePreview.style.background = gradientToCss(g);
    gradColor1Preview.style.backgroundColor = g.c1;
    gradColor2Preview.style.backgroundColor = g.c2;
    gradDirGrid.querySelectorAll('.grad-dir-btn').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.dir === g.dir);
    });
  }

  function initGradientBuilderQuickDots() {
    [
      { container: gradQuick1, key: 'c1' },
      { container: gradQuick2, key: 'c2' },
    ].forEach(({ container, key }) => {
      container.innerHTML = '';
      GRAD_QUICK_COLORS.forEach(hex => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'grad-mini-dot';
        dot.style.backgroundColor = hex;
        dot.title = hex;
        dot.addEventListener('click', () => {
          state.customGradient[key] = hex;
          syncGradientBuilderUI();
          playPop();
        });
        container.appendChild(dot);
      });
    });
  }

  function openGradientBuilder() {
    if (state.activeGradient) {
      state.customGradient = { ...state.activeGradient, id: 'custom-grad', name: 'Свой градиент' };
    }
    syncGradientBuilderUI();
    gradientModal.classList.remove('hidden');
    playPop();
  }

  function selectTool(tool) {
    if (state.panMode) setPanMode(false);
    state.tool = tool;
    if (tool !== 'eraser' && tool !== 'eyedropper' && tool !== 'sticker') {
      state.lastDrawTool = tool;
    }
    document.querySelectorAll('.tool-btn').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.tool === tool);
    });
    updateContextualControls(tool);
    stickerBar.classList.toggle('hidden', tool !== 'sticker');
    canvasFrame.style.cursor =
      tool === 'fill' || tool === 'eyedropper' || tool === 'sticker' ? 'pointer' : 'crosshair';
    if (tool === 'fill' || tool === 'eyedropper' || tool === 'sticker') {
      brushCursor.classList.add('hidden');
    }
  }

  function setFillPattern(pattern) {
    state.fillPattern = pattern;
    patternGrid.querySelectorAll('.pattern-btn').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.pattern === pattern);
    });
    // Switch to fill tool automatically when picking a fill pattern so kids see it right away!
    if (state.tool !== 'fill') {
      selectTool('fill');
    }
  }

  function setStayInsideLines(enabled) {
    state.stayInsideLines = enabled;
    stayInsideToggle.classList.toggle('is-active', enabled);
    stayInsideToggle.setAttribute('aria-pressed', String(enabled));
    stayInsideStatus.textContent = enabled ? 'Включено' : 'Выключено';
  }

  function setBrushSize(size) {
    state.brushSize = Number(size);
    sizeSlider.value = String(state.brushSize);
    document.querySelectorAll('.size-dot').forEach(dot => {
      dot.classList.toggle('is-active', Number(dot.dataset.size) === state.brushSize);
    });
  }

  function renderStickers() {
    stickerBar.innerHTML = '';
    STICKERS.forEach(emoji => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sticker-chip';
      if (emoji === state.activeSticker) btn.classList.add('is-active');
      btn.textContent = emoji;
      btn.title = `Наклейка ${emoji}`;
      btn.addEventListener('click', () => {
        state.activeSticker = emoji;
        stickerBar.querySelectorAll('.sticker-chip').forEach(c => c.classList.toggle('is-active', c === btn));
        playPop();
      });
      stickerBar.appendChild(btn);
    });
  }

  function renderPalette() {
    swatchGrid.innerHTML = '';
    PRESET_COLORS.forEach(col => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch';
      btn.dataset.color = col;
      if (col === RAINBOW_COLOR) {
        btn.classList.add('is-rainbow');
        btn.title = 'Радужный цвет 🌈';
        btn.setAttribute('aria-label', 'Радужный цвет');
      } else {
        btn.style.backgroundColor = col;
        btn.title = col;
        btn.setAttribute('aria-label', `Цвет ${col}`);
      }
      btn.addEventListener('click', () => {
        setColor(col);
        playColorNote(col);
        if (col === RAINBOW_COLOR) {
          showToast('🌈 Выбран радужный цвет!');
        }
      });
      swatchGrid.appendChild(btn);
    });
    renderRecentColors();
    setColor(state.color);
  }

  function renderRecentColors() {
    recentColorsGrid.innerHTML = '';
    state.recentColors.forEach(hex => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch';
      btn.dataset.color = hex;
      btn.style.backgroundColor = hex;
      btn.title = `Мой цвет ${hex}`;
      if (hex.toUpperCase() === state.color.toUpperCase()) {
        btn.classList.add('is-active');
      }
      btn.addEventListener('click', () => {
        setColor(hex);
        playColorNote(hex);
      });
      recentColorsGrid.appendChild(btn);
    });
  }

  async function createColoredPreviewDataUrl(page) {
    const dataUrl = await loadPersistedPage(page.id);
    if (!dataUrl && !state.savedPages.has(page.id)) return page.src;

    const off = document.createElement('canvas');
    off.width = 256;
    off.height = 256;
    const octx = off.getContext('2d');
    octx.fillStyle = '#FFFFFF';
    octx.fillRect(0, 0, 256, 256);

    if (state.savedPages.has(page.id)) {
      const tmp = document.createElement('canvas');
      tmp.width = CANVAS_SIZE;
      tmp.height = CANVAS_SIZE;
      tmp.getContext('2d').putImageData(state.savedPages.get(page.id), 0, 0);
      octx.drawImage(tmp, 0, 0, 256, 256);
    } else if (dataUrl) {
      const isBlob = dataUrl instanceof Blob;
      const srcUrl = isBlob ? URL.createObjectURL(dataUrl) : dataUrl;
      await new Promise(resolve => {
        const img = new Image();
        img.onload = () => {
          octx.drawImage(img, 0, 0, 256, 256);
          if (isBlob) URL.revokeObjectURL(srcUrl);
          resolve();
        };
        img.onerror = () => {
          if (isBlob) URL.revokeObjectURL(srcUrl);
          resolve();
        };
        img.src = srcUrl;
      });
    }

    if (page.src) {
      await new Promise(resolve => {
        const lineImg = new Image();
        lineImg.onload = () => {
          octx.save();
          octx.globalCompositeOperation = 'multiply';
          octx.drawImage(lineImg, 4, 4, 248, 248);
          octx.restore();
          resolve();
        };
        lineImg.onerror = resolve;
        lineImg.src = page.src;
      });
    }

    return off.toDataURL('image/png');
  }

  function renderGallery() {
    galleryGrid.innerHTML = '';

    let items;
    if (state.activeCategory === 'all') {
      items = COLORING_PAGES;
    } else if (state.activeCategory === 'mine') {
      items = COLORING_PAGES.filter(p => state.savedPages.has(p.id) || state.persistedIds.has(p.id));
      if (state.savedPages.has('blank-sheet') || state.persistedIds.has('blank-sheet')) {
        items = [
          { id: 'blank-sheet', title: 'Мой рисунок (чистый лист)', category: 'mine', categoryLabel: '📄 Чистый лист', src: '' },
          ...items,
        ];
      }
    } else {
      items = COLORING_PAGES.filter(p => p.category === state.activeCategory);
    }

    if (items.length === 0) {
      galleryGrid.innerHTML =
        '<div class="gallery-empty">🎨 Пока нет раскрашенных рисунков.<br/>Выбери любую картинку и начни творить!</div>';
      return;
    }

    items.forEach(page => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'gallery-item';
      if (page.id === state.currentPageId) card.classList.add('is-selected');

      const hasWork = state.savedPages.has(page.id) || state.persistedIds.has(page.id);
      card.innerHTML = `
        ${hasWork ? '<span class="saved-badge">Раскрашено</span>' : ''}
        <div class="gallery-thumb">
          <img src="${page.src || ''}" alt="${page.title}" loading="lazy" />
        </div>
        <div class="gallery-meta">
          <div class="gallery-item-title">${page.title}</div>
          <div class="gallery-item-cat">${page.categoryLabel}</div>
        </div>
      `;

      // Show live colored preview in "My Artworks" tab (or for colored pages)
      if (hasWork && (state.activeCategory === 'mine' || !page.src)) {
        const imgEl = card.querySelector('img');
        createColoredPreviewDataUrl(page).then(url => {
          if (url) imgEl.src = url;
        });
      }

      card.addEventListener('click', () => {
        galleryModal.classList.add('hidden');
        if (page.id !== state.currentPageId) {
          loadPage(page.id);
          playPop();
        }
      });

      galleryGrid.appendChild(card);
    });
  }

  // ==================== CUSTOM HSV COLOR PICKER ====================
  function drawHueBar() {
    const grad = hueCtx.createLinearGradient(0, 0, hueCanvas.width, 0);
    grad.addColorStop(0, '#FF0000');
    grad.addColorStop(1 / 6, '#FFFF00');
    grad.addColorStop(2 / 6, '#00FF00');
    grad.addColorStop(3 / 6, '#00FFFF');
    grad.addColorStop(4 / 6, '#0000FF');
    grad.addColorStop(5 / 6, '#FF00FF');
    grad.addColorStop(1, '#FF0000');
    hueCtx.fillStyle = grad;
    hueCtx.fillRect(0, 0, hueCanvas.width, hueCanvas.height);
  }

  function drawSvBox() {
    const { h } = state.pickerHsv;
    const [r, g, b] = hsvToRgb(h, 1, 1);
    svCtx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    svCtx.fillRect(0, 0, svCanvas.width, svCanvas.height);

    const whiteGrad = svCtx.createLinearGradient(0, 0, svCanvas.width, 0);
    whiteGrad.addColorStop(0, 'rgba(255,255,255,1)');
    whiteGrad.addColorStop(1, 'rgba(255,255,255,0)');
    svCtx.fillStyle = whiteGrad;
    svCtx.fillRect(0, 0, svCanvas.width, svCanvas.height);

    const blackGrad = svCtx.createLinearGradient(0, 0, 0, svCanvas.height);
    blackGrad.addColorStop(0, 'rgba(0,0,0,0)');
    blackGrad.addColorStop(1, 'rgba(0,0,0,1)');
    svCtx.fillStyle = blackGrad;
    svCtx.fillRect(0, 0, svCanvas.width, svCanvas.height);
  }

  function syncPickerUI() {
    const { h, s, v } = state.pickerHsv;
    drawSvBox();
    svThumb.style.left = `${s * 100}%`;
    svThumb.style.top = `${(1 - v) * 100}%`;
    hueThumb.style.left = `${(h / 360) * 100}%`;

    const [r, g, b] = hsvToRgb(h, s, v);
    const hex = rgbToHex(r, g, b);
    pickerPreviewSwatch.style.backgroundColor = hex;
    hexColorInput.value = hex;
    nativeColorInput.value = hex.toLowerCase();
  }

  let colorPickerOnApply = null;

  function openColorPicker(options = {}) {
    const { initialHex = null, title = 'Выбери любой цвет', onApply = null } = options;
    colorPickerOnApply = onApply;
    colorPickerTitle.textContent = title;

    const seedHex =
      initialHex ||
      (state.color === RAINBOW_COLOR
        ? '#FF3B5C'
        : state.color === GRADIENT_COLOR && state.activeGradient
          ? state.activeGradient.c1
          : state.color);
    const [r, g, b] = hexToRgb(seedHex);
    state.pickerHsv = rgbToHsv(r, g, b);
    drawHueBar();
    syncPickerUI();
    colorPickerModal.classList.remove('hidden');
  }

  function bindPickerDrag(el, onMove) {
    let active = false;
    const update = e => {
      const rect = el.getBoundingClientRect();
      const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      onMove(nx, ny);
    };
    el.addEventListener('pointerdown', e => {
      active = true;
      el.setPointerCapture(e.pointerId);
      update(e);
    });
    el.addEventListener('pointermove', e => {
      if (active) update(e);
    });
    el.addEventListener('pointerup', () => { active = false; });
    el.addEventListener('pointercancel', () => { active = false; });
  }

  // ==================== EXPORT & PRINT ====================
  function createCompositeCanvas() {
    const out = document.createElement('canvas');
    out.width = CANVAS_SIZE;
    out.height = CANVAS_SIZE;
    const ctx = out.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    ctx.drawImage(colorCanvas, 0, 0);
    ctx.drawImage(lineArtCanvas, 0, 0);
    return out;
  }

  function saveDrawing() {
    const out = createCompositeCanvas();
    const link = document.createElement('a');
    link.download = `raskraska-${state.currentPageId}.png`;
    link.href = out.toDataURL('image/png');
    link.click();
    playSuccess();
    launchConfetti();
    showToast('Рисунок сохранён! 🎉');
  }

  function printDrawing() {
    const out = createCompositeCanvas();
    const dataUrl = out.toDataURL('image/png');
    const win = window.open('', '_blank', 'width=800,height=860');
    if (!win) {
      showToast('Разрешите всплывающие окна для печати');
      return;
    }
    win.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Печать раскраски</title>
        <style>
          body { margin: 0; display: grid; place-items: center; min-height: 100vh; background: #fff; }
          img { max-width: 95vmin; max-height: 95vmin; display: block; }
        </style>
      </head>
      <body>
        <img src="${dataUrl}" onload="setTimeout(() => { window.print(); }, 150);" />
      </body>
      </html>
    `);
    win.document.close();
  }

  // ==================== EVENT WIRING ====================
  colorCanvas.addEventListener('pointerdown', handlePointerDown);
  colorCanvas.addEventListener('pointermove', handlePointerMove);
  colorCanvas.addEventListener('pointerup', handlePointerUp);
  colorCanvas.addEventListener('pointercancel', handlePointerUp);
  canvasFrame.addEventListener('pointerleave', () => brushCursor.classList.add('hidden'));

  toolsGrid.addEventListener('click', e => {
    const btn = e.target.closest('.tool-btn');
    if (!btn) return;
    selectTool(btn.dataset.tool);
    playPop();
  });

  mobileDockTabs.addEventListener('click', e => {
    const btn = e.target.closest('.dock-tab');
    if (!btn) return;
    setMobileDockTab(btn.dataset.tab);
    playPop();
  });

  patternGrid.addEventListener('click', e => {
    const btn = e.target.closest('.pattern-btn');
    if (!btn) return;
    setFillPattern(btn.dataset.pattern);
    playPop();
  });

  stayInsideToggle.addEventListener('click', () => {
    setStayInsideLines(!state.stayInsideLines);
    playPop();
    showToast(
      state.stayInsideLines
        ? '🛡️ Режим «Не выходить за края» включён!'
        : 'Свободное рисование — можно рисовать везде'
    );
  });

  sizePresets.addEventListener('click', e => {
    const dot = e.target.closest('.size-dot');
    if (!dot) return;
    setBrushSize(dot.dataset.size);
    playPop();
  });

  sizeSlider.addEventListener('input', () => {
    setBrushSize(sizeSlider.value);
  });

  panToggleBtn.addEventListener('click', () => {
    setPanMode(!state.panMode);
    playPop();
    if (state.panMode) {
      showToast('✋ Двигай картинку пальцем или мышкой');
    }
  });
  zoomOutBtn.addEventListener('click', () => {
    setZoom(state.zoom - 0.25);
    playPop();
  });
  zoomInBtn.addEventListener('click', () => {
    setZoom(state.zoom + 0.25);
    playPop();
  });
  zoomResetBtn.addEventListener('click', () => {
    setZoom(1);
    playPop();
  });
  canvasViewport.addEventListener(
    'wheel',
    e => {
      if (e.ctrlKey) {
        e.preventDefault();
        setZoom(state.zoom + (e.deltaY < 0 ? 0.15 : -0.15));
      }
    },
    { passive: false }
  );

  undoBtn.addEventListener('click', undo);
  redoBtn.addEventListener('click', redo);

  clearBtn.addEventListener('click', () => {
    clearModal.classList.remove('hidden');
  });
  cancelClearBtn.addEventListener('click', () => clearModal.classList.add('hidden'));
  confirmClearBtn.addEventListener('click', () => {
    clearModal.classList.add('hidden');
    fillWhiteBackground();
    pushHistory(false);
    deletePersistedPage(state.currentPageId);
    state.savedPages.delete(state.currentPageId);
    playSplash();
    showToast('Лист снова чистый!');
  });

  soundBtn.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    soundBtn.classList.toggle('is-active', state.soundEnabled);
    soundBtn.setAttribute('aria-pressed', String(state.soundEnabled));
    soundBtn.title = state.soundEnabled ? 'Звуки включены' : 'Звуки выключены';
    soundOnIcon.classList.toggle('hidden', !state.soundEnabled);
    soundOffIcon.classList.toggle('hidden', state.soundEnabled);
    if (state.soundEnabled) playPop();
  });

  fullscreenBtn.addEventListener('click', toggleFullscreen);
  saveBtn.addEventListener('click', saveDrawing);
  printBtn.addEventListener('click', printDrawing);

  // Gallery Modal
  openGalleryBtn.addEventListener('click', () => {
    renderGallery();
    galleryModal.classList.remove('hidden');
    playPop();
  });
  closeGalleryBtn.addEventListener('click', () => galleryModal.classList.add('hidden'));
  galleryModal.addEventListener('click', e => {
    if (e.target === galleryModal) galleryModal.classList.add('hidden');
  });

  blankCanvasBtn.addEventListener('click', () => {
    galleryModal.classList.add('hidden');
    loadBlankPage();
    playPop();
    showToast('📄 Открыт чистый лист!');
  });

  function bindFileInput(inputEl) {
    inputEl.addEventListener('change', e => {
      const file = e.target.files?.[0];
      if (file) handleUploadImage(file);
      inputEl.value = '';
    });
  }

  bindFileInput(topbarUploadInput);
  bindFileInput(uploadImageInput);
  bindFileInput(modalReuploadInput);

  closeUploadModalBtn.addEventListener('click', () => uploadModal.classList.add('hidden'));
  uploadModal.addEventListener('click', e => {
    if (e.target === uploadModal) uploadModal.classList.add('hidden');
  });
  uploadModeTabs.addEventListener('click', e => {
    const tab = e.target.closest('.mode-tab');
    if (!tab) return;
    setUploadMode(tab.dataset.mode);
    playPop();
  });
  uploadThresholdSlider.addEventListener('input', () => {
    uploadState.sensitivity = Number(uploadThresholdSlider.value);
    renderUploadPreview();
  });
  confirmUploadBtn.addEventListener('click', confirmUploadedImage);

  // Drag & Drop image directly onto the workspace
  const workspaceEl = document.querySelector('.canvas-workspace');
  ['dragenter', 'dragover'].forEach(ev => {
    workspaceEl.addEventListener(ev, e => {
      e.preventDefault();
      workspaceEl.classList.add('is-dragover');
    });
  });
  ['dragleave', 'drop'].forEach(ev => {
    workspaceEl.addEventListener(ev, e => {
      e.preventDefault();
      workspaceEl.classList.remove('is-dragover');
    });
  });
  workspaceEl.addEventListener('drop', e => {
    const file = e.dataTransfer?.files?.[0];
    if (file) handleUploadImage(file);
  });

  categoryTabs.addEventListener('click', e => {
    const tab = e.target.closest('.cat-tab');
    if (!tab) return;
    state.activeCategory = tab.dataset.category;
    categoryTabs.querySelectorAll('.cat-tab').forEach(t => t.classList.toggle('is-active', t === tab));
    renderGallery();
    playPop();
  });

  // Gradient Builder Modal
  openGradientBuilderBtn.addEventListener('click', openGradientBuilder);
  closeGradientModalBtn.addEventListener('click', () => gradientModal.classList.add('hidden'));
  gradientModal.addEventListener('click', e => {
    if (e.target === gradientModal) gradientModal.classList.add('hidden');
  });
  gradColor1Btn.addEventListener('click', () => {
    openColorPicker({
      initialHex: state.customGradient.c1,
      title: 'Выбери 1-й цвет градиента',
      onApply: hex => {
        state.customGradient.c1 = hex;
        syncGradientBuilderUI();
      },
    });
    playPop();
  });
  gradColor2Btn.addEventListener('click', () => {
    openColorPicker({
      initialHex: state.customGradient.c2,
      title: 'Выбери 2-й цвет градиента',
      onApply: hex => {
        state.customGradient.c2 = hex;
        syncGradientBuilderUI();
      },
    });
    playPop();
  });
  gradSwapBtn.addEventListener('click', () => {
    const tmp = state.customGradient.c1;
    state.customGradient.c1 = state.customGradient.c2;
    state.customGradient.c2 = tmp;
    syncGradientBuilderUI();
    playPop();
  });
  gradDirGrid.addEventListener('click', e => {
    const btn = e.target.closest('.grad-dir-btn');
    if (!btn) return;
    state.customGradient.dir = btn.dataset.dir;
    syncGradientBuilderUI();
    playPop();
  });
  applyGradientBtn.addEventListener('click', () => {
    // Save into last slot (or update custom) so user can tap it again easily
    const customGrad = { ...state.customGradient, id: 'custom-grad', name: 'Свой градиент' };
    const existingIdx = PRESET_GRADIENTS.findIndex(g => g.id === 'custom-grad');
    if (existingIdx >= 0) PRESET_GRADIENTS[existingIdx] = customGrad;
    else PRESET_GRADIENTS[PRESET_GRADIENTS.length - 1] = customGrad;
    setGradientColor(customGrad);
    renderGradients();
    gradientModal.classList.add('hidden');
    playPop();
    showToast('✨ Свой градиент готов!');
  });

  // Color Picker Modal
  openColorPickerBtn.addEventListener('click', () => {
    openColorPicker();
    playPop();
  });
  closeColorPickerBtn.addEventListener('click', () => colorPickerModal.classList.add('hidden'));
  colorPickerModal.addEventListener('click', e => {
    if (e.target === colorPickerModal) colorPickerModal.classList.add('hidden');
  });

  bindPickerDrag(svCanvas.parentElement, (nx, ny) => {
    state.pickerHsv.s = nx;
    state.pickerHsv.v = 1 - ny;
    syncPickerUI();
  });

  bindPickerDrag(hueCanvas.parentElement, nx => {
    state.pickerHsv.h = Math.min(359.9, nx * 360);
    syncPickerUI();
  });

  hexColorInput.addEventListener('input', () => {
    const val = hexColorInput.value.trim();
    if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
      const [r, g, b] = hexToRgb(val);
      state.pickerHsv = rgbToHsv(r, g, b);
      syncPickerUI();
    }
  });

  nativeColorInput.addEventListener('input', () => {
    const [r, g, b] = hexToRgb(nativeColorInput.value);
    state.pickerHsv = rgbToHsv(r, g, b);
    syncPickerUI();
  });

  applyCustomColorBtn.addEventListener('click', () => {
    const [r, g, b] = hsvToRgb(state.pickerHsv.h, state.pickerHsv.s, state.pickerHsv.v);
    const hex = rgbToHex(r, g, b);
    if (typeof colorPickerOnApply === 'function') {
      colorPickerOnApply(hex);
    } else {
      setColor(hex, true);
    }
    colorPickerOnApply = null;
    colorPickerModal.classList.add('hidden');
    playPop();
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', e => {
    if (e.code === 'Space' && !e.repeat && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
      if (state.zoom > 1) {
        e.preventDefault();
        state.spacePressed = true;
        canvasFrame.classList.add('is-panning');
      }
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) redo();
      else undo();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      redo();
    } else if (e.key === 'Escape') {
      if (!colorPickerModal.classList.contains('hidden')) {
        colorPickerModal.classList.add('hidden');
        return;
      }
      galleryModal.classList.add('hidden');
      clearModal.classList.add('hidden');
      uploadModal.classList.add('hidden');
      gradientModal.classList.add('hidden');
    }
  });

  window.addEventListener('keyup', e => {
    if (e.code === 'Space') {
      state.spacePressed = false;
      canvasFrame.classList.toggle('is-panning', state.panMode);
    }
  });

  // ==================== PWA INSTALL & SERVICE WORKER ====================
  let deferredInstallPrompt = null;

  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (installPwaBtn) installPwaBtn.classList.remove('hidden');
  });

  if (installPwaBtn) {
    installPwaBtn.addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice.catch(() => null);
      if (choice && choice.outcome === 'accepted') {
        installPwaBtn.classList.add('hidden');
        playSuccess();
        showToast('Приложение установлено! 🎉');
      }
      deferredInstallPrompt = null;
    });
  }

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    if (installPwaBtn) installPwaBtn.classList.add('hidden');
  });

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // ==================== INIT ====================
  renderStickers();
  renderPalette();
  renderGradients();
  initGradientBuilderQuickDots();
  selectTool('fill');
  setStayInsideLines(true);
  setBrushSize(24);
  Promise.all([loadPersistedKeys(), loadGeneratedPagesFromDb()]).then(() => {
    loadPage(state.currentPageId);
  });
})();
