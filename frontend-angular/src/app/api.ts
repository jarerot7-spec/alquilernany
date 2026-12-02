export const API_URL =
    location.hostname === 'localhost'
    ? 'http://localhost:8080'
    : 'https://alquilernany-api.onrender.com';

export async function authFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const token = localStorage.getItem('nanysmart_token') || localStorage.getItem('alquismart_token');
  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set('Authorization', 'Bearer ' + token);
  }
  const response = await fetch(url, { ...options, headers });
   if (response.status === 401 || response.status === 403) {
     console.warn('authFetch: respuesta', response.status, 'en', url, '| token:', !!token);
   }
    if (response.status === 401) {
      ['nanysmart_token', 'alquismart_token', 'nanysmart_usuario_actual', 'alquismart_usuario_actual']
        .forEach(k => localStorage.removeItem(k));
      window.location.href = '/login';
    } else if (response.status >= 400) {
      console.warn('authFetch:', response.status, url);
    }
  return response;
}
