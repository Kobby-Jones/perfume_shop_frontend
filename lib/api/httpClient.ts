import { getApiBaseUrl } from './baseUrl';
export class ApiError extends Error {
  constructor(message: string, public statusCode?: number, public data?: any) { super(message); this.name = 'ApiError'; }
}
export function getToken() { return typeof window === 'undefined' ? null : sessionStorage.getItem('authToken'); }
export function setToken(token: string) { if (typeof window !== 'undefined') sessionStorage.setItem('authToken', token); }
export function getCsrfToken() { return typeof window === 'undefined' ? null : sessionStorage.getItem('csrfToken'); }
export function setCsrfToken(token: string) { if (typeof window !== 'undefined') sessionStorage.setItem('csrfToken', token); }
export function removeCsrfToken() { if (typeof window !== 'undefined') sessionStorage.removeItem('csrfToken'); }
export function removeToken() { if (typeof window !== 'undefined') { sessionStorage.removeItem('authToken'); removeCsrfToken(); } }
const publicAuth = new Set(['/auth/login','/auth/register','/auth/verify-email','/auth/resend-verification','/auth/forgot-password','/auth/reset-password']);
async function request(endpoint: string, options: RequestInit, upload = false): Promise<any> {
  const token = publicAuth.has(endpoint) ? null : getToken();
  const headers = new Headers(options.headers);
  if (!upload && !headers.has('Content-Type')) headers.set('Content-Type','application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const csrf = getCsrfToken();
  if (csrf && !['GET','HEAD','OPTIONS'].includes((options.method || 'GET').toUpperCase())) headers.set('X-CSRF-Token', csrf);
  const response = await fetch(`${getApiBaseUrl()}${endpoint}`, {...options, headers, cache:'no-store'});
  const data = response.status === 204 ? {} : await response.json().catch(() => ({message:'Unexpected server response.'}));
  if (!response.ok) {
    if (response.status === 401 && token && token === getToken() && endpoint !== '/auth/password' && typeof window !== 'undefined') {
      removeToken(); window.dispatchEvent(new Event('scenthaven:session-invalid'));
    }
    throw new ApiError(data.message || `Request failed (${response.status})`, response.status, data);
  }
  return data;
}
export function apiFetch(endpoint: string, options: RequestInit = {}) { return request(endpoint, options); }
export function apiUpload(endpoint: string, formData: FormData) { return request(endpoint, {method:'POST',body:formData}, true); }
