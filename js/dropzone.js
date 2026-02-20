// ─────────────────────────────────────────────
// js/dropzone.js — Drag & Drop + file input
// ─────────────────────────────────────────────

const Dropzone = {
  _zone:  null,
  _input: null,
  _dragCounter: 0,   // track nested drag-enter/leave

  init() {
    this._zone  = document.getElementById('dropzone');
    this._input = document.getElementById('file-input');

    this._bindDrop();
    this._bindInput();
    this._bindBrowse();
    this._bindPageDrop();
  },

  /* ── Drop zone drag events ── */
  _bindDrop() {
    const zone = this._zone;

    zone.addEventListener('dragenter', e => {
      e.preventDefault();
      this._dragCounter++;
      zone.classList.add('drag-over');
      this._setDzText('Release to drop files!', 'Go ahead, let them go…');
    });

    zone.addEventListener('dragleave', e => {
      e.preventDefault();
      this._dragCounter--;
      if (this._dragCounter <= 0) {
        this._dragCounter = 0;
        zone.classList.remove('drag-over');
        this._resetDzText();
      }
    });

    zone.addEventListener('dragover', e => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    });

    zone.addEventListener('drop', e => {
      e.preventDefault();
      this._dragCounter = 0;
      zone.classList.remove('drag-over');
      this._resetDzText();

      const files = [...(e.dataTransfer.files || [])];
      this._handleFiles(files);
    });

    // Click anywhere in zone to trigger file picker
    zone.addEventListener('click', e => {
      if (e.target.closest('#dz-browse')) return; // handled separately
      this._input.click();
    });
  },

  /* ── File input change ── */
  _bindInput() {
    this._input.addEventListener('change', e => {
      const files = [...(e.target.files || [])];
      this._handleFiles(files);
      // Reset so same file can be re-selected
      e.target.value = '';
    });
  },

  /* ── Browse link ── */
  _bindBrowse() {
    const browse = document.getElementById('dz-browse');
    browse.addEventListener('click', e => {
      e.stopPropagation();
      this._input.click();
    });
  },

  /* ── Catch drops anywhere on the page ── */
  _bindPageDrop() {
    let pageCounter = 0;

    document.addEventListener('dragenter', e => {
      e.preventDefault();
      pageCounter++;
      // Subtle hint: highlight drop zone if dragging outside it
      if (!this._zone.contains(e.target)) {
        this._zone.style.borderColor = 'var(--accent)';
      }
    });

    document.addEventListener('dragleave', e => {
      pageCounter--;
      if (pageCounter <= 0) {
        pageCounter = 0;
        this._zone.style.borderColor = '';
      }
    });

    document.addEventListener('dragover', e => e.preventDefault());

    document.addEventListener('drop', e => {
      e.preventDefault();
      pageCounter = 0;
      this._zone.style.borderColor = '';

      // Only handle if dropped outside the zone (zone handles its own)
      if (!this._zone.contains(e.target)) {
        const files = [...(e.dataTransfer.files || [])];
        if (files.length) this._handleFiles(files);
      }
    });
  },

  /* ── Process incoming files ── */
  _handleFiles(files) {
    if (!files.length) return;

    const { addedCount, skippedDupe, skippedSize } = FileStore.add(files);

    if (addedCount > 0) {
      Toast.show(
        `+ ${addedCount} file${addedCount > 1 ? 's' : ''} added`,
        'success'
      );
      Renderer.renderAll();
    }

    if (skippedDupe > 0) {
      Toast.show(
        `${skippedDupe} duplicate${skippedDupe > 1 ? 's' : ''} skipped`,
        'info'
      );
    }

    if (skippedSize > 0) {
      Toast.show(
        `${skippedSize} file${skippedSize > 1 ? 's' : ''} exceed 50 MB limit`,
        'error'
      );
    }
  },

  /* ── Update DZ text ── */
  _setDzText(title, sub) {
    const t = document.getElementById('dz-title');
    const s = document.getElementById('dz-sub');
    if (t) t.textContent = title;
    if (s) s.innerHTML   = sub;
  },

  _resetDzText() {
    this._setDzText('Drop files anywhere', 'or <span class="dz-browse" id="dz-browse">browse files</span>');
    // Re-bind browse link since we replaced innerHTML
    const browse = document.getElementById('dz-browse');
    if (browse) {
      browse.addEventListener('click', e => {
        e.stopPropagation();
        this._input.click();
      });
    }
  }
};
