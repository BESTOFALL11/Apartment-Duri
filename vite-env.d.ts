/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CALENDAR_API_URL?: string;
  readonly VITE_ENABLE_FIRESTORE_BOOKINGS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
