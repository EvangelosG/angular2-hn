/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_HN_API_URL?: string;
  readonly VITE_HN_USER_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
