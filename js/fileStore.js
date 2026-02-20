// ─────────────────────────────────────────────
// js/fileStore.js — Central file state manager
// ─────────────────────────────────────────────

const FileStore = {
  _files: [],       // Array of file entry objects
  _listeners: [],   // Change listeners

  /* ── Subscribe to changes ── */
  onChange(fn) {
    this._listeners.push(fn);
  },

  _emit() {
    this._listeners.forEach(fn => fn(this._files));
  },

  /* ── Add files (deduplication by name+size) ── */
  add(fileObjects) {
    const MAX_SIZE = 50 * 1024 * 1024; // 50 MB
    let addedCount  = 0;
    let skippedDupe = 0;
    let skippedSize = 0;

    fileObjects.forEach(file => {
      // Size check
      if (file.size > MAX_SIZE) { skippedSize++; return; }

      // Duplicate check
      const exists = this._files.some(
        f => f.file.name === file.name && f.file.size === file.size
      );
      if (exists) { skippedDupe++; return; }

      const category = Utils.getCategory(file.type);

      const entry = {
        id:       Utils.uid(),
        file,
        name:     file.name,
        size:     file.size,
        type:     file.type,
        category,
        ext:      Utils.getExt(file.name),
        status:   'queued',   // queued | uploading | done | error
        progress: 0,
        error:    null,
        preview:  null,       // data URL for images
        addedAt:  Date.now(),
      };

      // Generate image preview
      if (category === 'image') {
        const reader = new FileReader();
        reader.onload = e => {
          entry.preview = e.target.result;
          Renderer.updateCardPreview(entry.id, entry.preview);
        };
        reader.readAsDataURL(file);
      }

      this._files.push(entry);
      addedCount++;
    });

    this._emit();
    return { addedCount, skippedDupe, skippedSize };
  },

  /* ── Remove by id ── */
  remove(id) {
    this._files = this._files.filter(f => f.id !== id);
    this._emit();
  },

  /* ── Clear all ── */
  clear() {
    this._files = [];
    this._emit();
  },

  /* ── Update entry fields ── */
  update(id, fields) {
    const entry = this._files.find(f => f.id === id);
    if (entry) Object.assign(entry, fields);
    this._emit();
  },

  /* ── Get all ── */
  getAll() { return this._files; },

  /* ── Get by id ── */
  getById(id) { return this._files.find(f => f.id === id); },

  /* ── Get by category ── */
  getByCategory(cat) {
    if (cat === 'all') return this._files;
    if (cat === 'document') return this._files.filter(f => f.category === 'document');
    return this._files.filter(f => f.category === cat);
  },

  /* ── Stats ── */
  stats() {
    const files = this._files;
    return {
      total:   files.length,
      done:    files.filter(f => f.status === 'done').length,
      failed:  files.filter(f => f.status === 'error').length,
      queued:  files.filter(f => f.status === 'queued').length,
      totalSize: files.reduce((s, f) => s + f.file.size, 0),
    };
  }
};
