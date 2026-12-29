export const DATA_BASE_URL = (import.meta.env.VITE_DATA_BASE_URL ?? '').replace(/\/+$/, '');

export const GAS_SUBMIT_URL = import.meta.env.VITE_GAS_URL ?? '';

export const GOOGLE_OAUTH_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ??
  '771331885302-mkc5sdb5gk53kpdi1ef7i7mpeokmdo8i.apps.googleusercontent.com';

export const KANJI_REPORT_GAS_URL =
  import.meta.env.VITE_KANJI_GAS_URL ??
  'https://script.google.com/macros/s/AKfycbzP0LWNGwl54_INV8k_QNB8ktK1gyqyIk0Luwx0uerfl2kf9YL5ZjXzqy_Y5peeMuE/exec';
