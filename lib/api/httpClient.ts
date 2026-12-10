export class ApiError extends Error {
  constructor(message: string, public statusCode?: number, public data?: any) { super(message); this.name = 'ApiError'; }
}
// Only non-secret generation state is retained in memory. Never store a JWT in browser storage.
let epoch = 0;
export function advanceSessionEpoch() { epoch++; }
export function clearLegacyStorage() {
  if (typeof window !== 'undefined') {
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('csrfToken');
    localStorage.removeItem('authToken');
    localStorage.removeItem('csrfToken');
  }
}
const publicAuth = new Set(['/auth/login','/auth/register','/auth/verify-email','/auth/resend-verification','/auth/forgot-password','/auth/reset-password']);
async function request(endpoint: string, options: RequestInit, upload = false): Promise<any> {
  if (!endpoint.startsWith('/') || endpoint.startsWith('//')) throw new Error('Invalid API endpoint.');
  const started = epoch;
  const headers = new Headers(options.headers);
  headers.delete('Authorization');
  headers.set('X-Scent-Haven-Browser','1');
  if (!upload && !headers.has('Content-Type')) headers.set('Content-Type','application/json');
  const response = await fetch(`/backend-api${endpoint}`, {...options, headers, credentials:'same-origin', cache:'no-store'});
  const data = response.status === 204 ? {} : await response.json().catch(() => ({message:'Unexpected server response.'}));
  if (!response.ok) {
    if (response.status === 401 && started === epoch && !publicAuth.has(endpoint) && endpoint !== '/auth/password' && typeof window !== 'undefined') {
      window.dispatchEvent(new Event('scenthaven:session-invalid'));
    }
    throw new ApiError(data.message || `Request failed (${response.status})`, response.status, data);
  }
  return data;
}
export function apiFetch(endpoint: string, options: RequestInit = {}) { return request(endpoint, options); }
export function apiUpload(endpoint: string, formData: FormData) { return request(endpoint, {method:'POST',body:formData}, true); }
