// ─────────────────────────────────────────────
// js/uploader.js — Upload simulation engine
// ─────────────────────────────────────────────

const Uploader = {
  _active: new Set(), // IDs currently uploading

  /* ── Upload a single file entry ── */
  upload(id) {
    if (this._active.has(id)) return;
    const entry = FileStore.getById(id);
    if (!entry || entry.status === 'done') return;

    this._active.add(id);
    FileStore.update(id, { status: 'uploading', progress: 0, error: null });
    Renderer.updateCard(id);

    // Simulate realistic upload: randomized speed based on file size
    const durationMs = this._calcDuration(entry.file.size);
    const startTime  = Date.now();
    const failChance = 0.12; // 12% chance of failure

    const tick = () => {
      const elapsed  = Date.now() - startTime;
      const raw      = elapsed / durationMs;

      // Eased progress: fast start, slows near end
      const eased    = this._easeProgress(raw);
      const progress = Math.min(Math.round(eased * 100), 97); // cap at 97 until done

      FileStore.update(id, { progress });
      Renderer.updateCardProgress(id, progress);

      if (raw < 1) {
        requestAnimationFrame(tick);
      } else {
        // Simulate success or failure
        const failed = Math.random() < failChance;
        this._active.delete(id);

        if (failed) {
          FileStore.update(id, { status: 'error', progress: 0, error: 'Network error. Try again.' });
          Renderer.updateCard(id);
          Toast.show('❌ ' + entry.name + ' failed to upload', 'error');
        } else {
          FileStore.update(id, { status: 'done', progress: 100 });
          Renderer.updateCard(id);
          Toast.show('✓ ' + Utils.truncate(entry.name, 28) + ' uploaded', 'success');
        }

        Renderer.refreshSummary();
        Renderer.refreshHeader();
      }
    };

    requestAnimationFrame(tick);
  },

  /* ── Upload all queued or errored files ── */
  uploadAll() {
    const files = FileStore.getAll().filter(
      f => f.status === 'queued' || f.status === 'error'
    );
    if (!files.length) {
      Toast.show('⚠ Nothing to upload', 'warning');
      return;
    }

    // Stagger uploads slightly for visual effect
    files.forEach((f, i) => {
      setTimeout(() => this.upload(f.id), i * 120);
    });

    Toast.show(`↑ Uploading ${files.length} file${files.length > 1 ? 's' : ''}…`, 'info');
  },

  /* ── Cancel / retry ── */
  retry(id) {
    this.upload(id);
  },

  /* ── Helpers ── */
  _calcDuration(bytes) {
    // Simulate: ~1 MB/s with some randomness
    const base = (bytes / (1024 * 1024)) * 1000; // ms per MB
    const jitter = 0.7 + Math.random() * 0.8;   // 0.7x to 1.5x
    return Math.max(600, Math.min(base * jitter, 8000));
  },

  _easeProgress(t) {
    // Custom ease: quick ramp up, longer tail
    if (t < 0.5) return 2 * t * t;
    return -1 + (4 - 2 * t) * t;
  }
};
