export default function sanitizeUnicode(input) {
    if (typeof input !== 'string') return '';
  
    return input
      // Normalize Unicode to NFC (standard composed form)
      .normalize('NFC')
      // Remove non-printable/control characters except basic formatting
      .replace(/[\u0000-\u001F\u007F-\u009F]/g, '')
      // Optionally strip weird Unicode ranges (e.g., emojis, symbols)
      .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '')
      .trim();
  }
  