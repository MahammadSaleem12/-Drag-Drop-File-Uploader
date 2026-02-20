// ─────────────────────────────────────────────
// js/utils.js — Helpers & formatters
// ─────────────────────────────────────────────

const Utils = {

  /* ── Generate unique ID ── */
  uid() {
    return Math.random().toString(36).slice(2, 10);
  },

  /* ── Format bytes → human readable ── */
  formatSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  },

  /* ── Detect file category from MIME type ── */
  getCategory(mimeType) {
    if (!mimeType) return 'other';
    if (mimeType.startsWith('image/'))  return 'image';
    if (mimeType.startsWith('video/'))  return 'video';
    if (mimeType.startsWith('audio/'))  return 'audio';
    if (
      mimeType.includes('pdf') ||
      mimeType.includes('word') ||
      mimeType.includes('excel') ||
      mimeType.includes('powerpoint') ||
      mimeType.includes('text/') ||
      mimeType.includes('sheet') ||
      mimeType.includes('presentation') ||
      mimeType.includes('opendocument')
    ) return 'document';
    if (
      mimeType.includes('zip') ||
      mimeType.includes('rar') ||
      mimeType.includes('tar') ||
      mimeType.includes('gzip') ||
      mimeType.includes('7z') ||
      mimeType.includes('compress')
    ) return 'zip';
    if (
      mimeType.includes('javascript') ||
      mimeType.includes('json') ||
      mimeType.includes('xml') ||
      mimeType.includes('html') ||
      mimeType.includes('css') ||
      mimeType.includes('python') ||
      mimeType.includes('java') ||
      mimeType.includes('typescript')
    ) return 'code';
    return 'other';
  },

  /* ── Get emoji icon for category ── */
  getCategoryEmoji(category) {
    const map = {
      image:    '🖼',
      video:    '🎬',
      audio:    '🎵',
      document: '📄',
      zip:      '📦',
      code:     '💻',
      other:    '📎',
    };
    return map[category] || '📎';
  },

  /* ── Get short extension ── */
  getExt(filename) {
    const parts = filename.split('.');
    return parts.length > 1 ? parts.pop().toUpperCase() : 'FILE';
  },

  /* ── Get ext CSS type class ── */
  getTypeClass(category) {
    const map = {
      image: 'type-image',
      video: 'type-video',
      audio: 'type-audio',
      document: 'type-doc',
      zip: 'type-zip',
      code: 'type-code',
      other: 'type-other',
    };
    return map[category] || 'type-other';
  },

  getIconClass(category) {
    const map = {
      image: 'icon-image',
      video: 'icon-video',
      audio: 'icon-audio',
      document: 'icon-doc',
      zip: 'icon-zip',
      code: 'icon-code',
      other: 'icon-other',
    };
    return map[category] || 'icon-other';
  },

  /* ── Clamp number ── */
  clamp(n, min, max) {
    return Math.min(Math.max(n, min), max);
  },

  /* ── Truncate filename ── */
  truncate(str, maxLen = 40) {
    if (str.length <= maxLen) return str;
    const ext   = str.includes('.') ? '.' + str.split('.').pop() : '';
    const base  = str.slice(0, str.length - ext.length);
    return base.slice(0, maxLen - ext.length - 3) + '…' + ext;
  }
};
