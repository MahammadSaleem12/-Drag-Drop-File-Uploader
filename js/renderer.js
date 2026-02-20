// ─────────────────────────────────────────────
// js/renderer.js — DOM rendering engine
// ─────────────────────────────────────────────

let _activeFilter = 'all';

const Renderer = {

  /* ── Full re-render of file list ── */
  renderAll() {
    const list  = document.getElementById('file-list');
    const files = FileStore.getByCategory(_activeFilter);

    // Show/hide controls & summary
    const hasAny = FileStore.getAll().length > 0;
    document.getElementById('controls-row').style.display = hasAny ? 'flex' : 'none';
    document.getElementById('summary').style.display      = hasAny ? 'flex' : 'none';

    if (!files.length) {
      list.innerHTML = hasAny
        ? `<div style="text-align:center;padding:2rem;color:var(--muted);font-size:.85rem;font-weight:600;letter-spacing:.05em">NO FILES IN THIS CATEGORY</div>`
        : '';
      this.refreshSummary();
      this.refreshHeader();
      return;
    }

    // Keep existing cards if possible (avoid full repaint)
    const existingIds = new Set([...list.querySelectorAll('.file-card')].map(el => el.dataset.id));
    const newIds      = new Set(files.map(f => f.id));

    // Remove cards not in new list
    existingIds.forEach(id => {
      if (!newIds.has(id)) {
        const el = list.querySelector(`[data-id="${id}"]`);
        if (el) el.remove();
      }
    });

    // Add or update cards
    files.forEach((entry, idx) => {
      const existing = list.querySelector(`[data-id="${entry.id}"]`);
      if (existing) {
        this._updateCardEl(existing, entry);
      } else {
        const card = this._buildCard(entry);
        card.style.animationDelay = `${idx * 0.04}s`;
        list.appendChild(card);
      }
    });

    this.refreshSummary();
    this.refreshHeader();
  },

  /* ── Build a new file card element ── */
  _buildCard(entry) {
    const card = document.createElement('div');
    card.className = `file-card status-${entry.status}`;
    card.dataset.id = entry.id;
    card.innerHTML  = this._cardHTML(entry);
    this._bindCardEvents(card, entry);
    return card;
  },

  /* ── Card inner HTML ── */
  _cardHTML(entry) {
    const cat       = entry.category;
    const iconClass = Utils.getIconClass(cat);
    const typeClass = Utils.getTypeClass(cat);
    const emoji     = Utils.getCategoryEmoji(cat);
    const isImg     = cat === 'image' && entry.preview;

    const iconContent = isImg
      ? `<img src="${entry.preview}" alt="${entry.name}" />`
      : `<span>${emoji}</span>`;

    const badgeColor = {
      image: '#1971c2', video: '#5b4fcf', audio: '#e67700',
      document: '#2d6a4f', zip: '#e8643a', code: '#6b5d4f', other: '#a89480'
    }[cat] || '#a89480';

    const statusHTML = this._statusHTML(entry);

    return `
      <div class="file-icon ${iconClass}" data-preview="${entry.id}">
        ${iconContent}
        <div class="icon-badge" style="background:${badgeColor};color:#fff">${entry.ext}</div>
      </div>
      <div class="file-info">
        <div class="file-name" title="${entry.name}">${Utils.truncate(entry.name, 44)}</div>
        <div class="file-meta">
          <span class="file-size">${Utils.formatSize(entry.size)}</span>
          <span class="file-type-tag ${typeClass}">${cat}</span>
          ${statusHTML}
        </div>
      </div>
      <div class="file-actions">
        ${this._actionBtnsHTML(entry)}
      </div>
    `;
  },

  /* ── Status indicator HTML ── */
  _statusHTML(entry) {
    switch (entry.status) {
      case 'uploading':
        return `<span class="spinner"></span><span class="file-progress-text">${entry.progress}%</span>`;
      case 'done':
        return `<span class="file-status-text">✓ Uploaded</span>`;
      case 'error':
        return `<span class="file-status-text">✕ Failed</span>`;
      default:
        return `<span class="file-status-text">Queued</span>`;
    }
  },

  /* ── Action buttons HTML ── */
  _actionBtnsHTML(entry) {
    const isImage   = entry.category === 'image' && entry.preview;
    const previewBtn = isImage
      ? `<button class="file-action-btn btn-preview" data-action="preview" title="Preview">
           <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
         </button>`
      : '';

    if (entry.status === 'uploading') {
      return `
        ${previewBtn}
        <button class="file-action-btn btn-remove" data-action="remove" title="Cancel">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>`;
    }

    if (entry.status === 'done') {
      return `
        ${previewBtn}
        <button class="file-action-btn btn-remove" data-action="remove" title="Remove">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>`;
    }

    if (entry.status === 'error') {
      return `
        ${previewBtn}
        <button class="file-action-btn btn-retry" data-action="retry" title="Retry upload">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
        </button>
        <button class="file-action-btn btn-remove" data-action="remove" title="Remove">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>`;
    }

    // queued
    return `
      ${previewBtn}
      <button class="file-action-btn btn-upload" data-action="upload" title="Upload now">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg>
      </button>
      <button class="file-action-btn btn-remove" data-action="remove" title="Remove">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>`;
  },

  /* ── Bind events to a card element ── */
  _bindCardEvents(card, entry) {
    card.addEventListener('click', e => {
      const btn = e.target.closest('[data-action]');
      if (btn) {
        const action = btn.dataset.action;
        if      (action === 'upload')  Uploader.upload(entry.id);
        else if (action === 'retry')   Uploader.retry(entry.id);
        else if (action === 'preview') Lightbox.open(entry);
        else if (action === 'remove')  this.removeCard(entry.id);
        return;
      }
      // Click icon for image preview
      if (e.target.closest('[data-preview]') && entry.preview) {
        Lightbox.open(entry);
      }
    });
  },

  /* ── Update existing card element in-place ── */
  _updateCardEl(cardEl, entry) {
    cardEl.className = `file-card status-${entry.status}`;
    cardEl.style.setProperty('--progress', entry.progress + '%');
    cardEl.innerHTML = this._cardHTML(entry);
    this._bindCardEvents(cardEl, entry);
  },

  /* ── Update single card (after state change) ── */
  updateCard(id) {
    const entry = FileStore.getById(id);
    if (!entry) return;
    const cardEl = document.querySelector(`.file-card[data-id="${id}"]`);
    if (cardEl) this._updateCardEl(cardEl, entry);
  },

  /* ── Update just the progress bar + text ── */
  updateCardProgress(id, progress) {
    const cardEl = document.querySelector(`.file-card[data-id="${id}"]`);
    if (!cardEl) return;
    cardEl.style.setProperty('--progress', progress + '%');
    const pct = cardEl.querySelector('.file-progress-text');
    if (pct) pct.textContent = progress + '%';
  },

  /* ── Update preview thumbnail after async load ── */
  updateCardPreview(id, src) {
    const icon = document.querySelector(`.file-card[data-id="${id}"] .file-icon`);
    if (!icon) return;
    const span = icon.querySelector('span');
    if (span) {
      const img = document.createElement('img');
      img.src = src;
      img.alt = '';
      span.replaceWith(img);
    }
  },

  /* ── Animate-remove a card then delete from store ── */
  removeCard(id) {
    const cardEl = document.querySelector(`.file-card[data-id="${id}"]`);
    if (cardEl) {
      cardEl.classList.add('removing');
      setTimeout(() => {
        FileStore.remove(id);
        this.renderAll();
      }, 320);
    } else {
      FileStore.remove(id);
      this.renderAll();
    }
  },

  /* ── Refresh summary bar ── */
  refreshSummary() {
    const s = FileStore.stats();
    document.getElementById('sum-total').textContent  = s.total;
    document.getElementById('sum-done').textContent   = s.done;
    document.getElementById('sum-failed').textContent = s.failed;
    document.getElementById('sum-size').textContent   = Utils.formatSize(s.totalSize);
  },

  /* ── Refresh header badges ── */
  refreshHeader() {
    const s = FileStore.stats();
    document.getElementById('file-count-badge').textContent = s.total + ' file' + (s.total !== 1 ? 's' : '');
    document.getElementById('total-size-badge').textContent = Utils.formatSize(s.totalSize);
  },

  /* ── Set active filter ── */
  setFilter(filter) {
    _activeFilter = filter;
    this.renderAll();
  }
};

/* ═══════════════════════════════════════════
   TOAST SYSTEM
═══════════════════════════════════════════ */
const Toast = {
  show(msg, type = 'success', duration = 3200) {
    const stack = document.getElementById('toast-stack');
    const el    = document.createElement('div');
    el.className  = `toast ${type}`;
    el.textContent = msg;
    stack.appendChild(el);

    setTimeout(() => {
      el.classList.add('removing');
      setTimeout(() => el.remove(), 350);
    }, duration);
  }
};

/* ═══════════════════════════════════════════
   LIGHTBOX
═══════════════════════════════════════════ */
const Lightbox = {
  open(entry) {
    if (!entry.preview) return;
    document.getElementById('lightbox-img').src         = entry.preview;
    document.getElementById('lightbox-name').textContent = entry.name;
    document.getElementById('lightbox').classList.add('open');
  },
  close() {
    document.getElementById('lightbox').classList.remove('open');
  }
};
