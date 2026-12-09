import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'invoiceflow_token';

const PLAN_LOCK_CODES = new Set([
  'LIMIT_REACHED',
  'TEMPLATE_LOCKED',
  'FEATURE_LOCKED',
]);

let apiCallbacks = {
  onPlanError: null,
  onUnauthorized: null,
};

/**
 * Registers UI callbacks from AuthContext so the central interceptor can
 * open the upgrade modal on plan errors or clear expired sessions on 401.
 */
export function registerApiCallbacks(callbacks) {
  apiCallbacks = { ...apiCallbacks, ...callbacks };
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;
    const requestUrl = error.config?.url || '';

    if (status === 403 && data?.code && PLAN_LOCK_CODES.has(data.code)) {
      if (typeof apiCallbacks.onPlanError === 'function') {
        apiCallbacks.onPlanError({
          code: data.code,
          message:
            data.message ||
            'You have reached a plan limit. Upgrade your plan to unlock this feature.',
        });
      }
    }

    const isAuthAttempt =
      requestUrl.includes('/api/auth/login') || requestUrl.includes('/api/auth/signup');
    if (status === 401 && !isAuthAttempt) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      if (typeof apiCallbacks.onUnauthorized === 'function') {
        apiCallbacks.onUnauthorized();
      }
    }

    return Promise.reject(error);
  }
);

export default api;
