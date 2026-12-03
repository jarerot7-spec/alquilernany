declare global {
  interface Window {
    __NANYSMART_API_URL__?: string;
  }
}

const isLocalHost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

export const API_URL: string =
  (typeof window !== 'undefined' && window.__NANYSMART_API_URL__) ||
  (isLocalHost ? 'http://localhost:8080' : 'https://alquilernany-api.onrender.com');
