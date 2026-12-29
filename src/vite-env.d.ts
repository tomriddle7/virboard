/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DATA_BASE_URL?: string;
  readonly VITE_GAS_URL?: string;
  readonly VITE_GOOGLE_CLIENT_ID?: string;
  readonly VITE_KANJI_GAS_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
