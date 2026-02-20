// ─────────────────────────────────────────────
// js/main.js — App bootstrap
// ─────────────────────────────────────────────

(function init() {

  /* ── Init dropzone ── */
  Dropzone.init();

  /* ── Subscribe store to renderer ── */
  FileStore.onChange(() => {
    Renderer.renderAll();
  });

  /* ── Filter tabs ── */
  document.getElementById('filter-tabs').addEventListener('click', e => {
    const tab = e.target.closest('.tab');
    if (!tab) return;

    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    Renderer.setFilter(tab.dataset.filter);
  });

  /* ── Upload All button ── */
  document.getElementById('upload-all-btn').addEventListener('click', () => {
    Uploader.uploadAll();
  });

  /* ── Clear All button ── */
  document.getElementById('clear-all-btn').addEventListener('click', () => {
    const s = FileStore.stats();
    if (s.total === 0) return;

    // Animate all cards out first
    const cards = document.querySelectorAll('.file-card');
    cards.forEach((card, i) => {
      setTimeout(() => card.classList.add('removing'), i * 40);
    });

    setTimeout(() => {
      FileStore.clear();
      Renderer.renderAll();
      Toast.show('🗑 All files cleared', 'info');
    }, cards.length * 40 + 300);
  });

  /* ── Lightbox close ── */
  document.getElementById('lightbox-close').addEventListener('click', () => Lightbox.close());
  document.getElementById('lightbox').addEventListener('click', e => {
    if (e.target === e.currentTarget) Lightbox.close();
  });

  /* ── ESC key ── */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') Lightbox.close();
  });

  /* ── Keyboard shortcut: Ctrl/Cmd+U = Upload All ── */
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'u') {
      e.preventDefault();
      Uploader.uploadAll();
    }
  });

  /* ── Initial render ── */
  Renderer.renderAll();

})();
