/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_CLIENT_KEY?: string;
  readonly VITE_CLIENT_IV?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
