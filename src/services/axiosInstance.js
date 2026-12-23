import axios from 'axios';
import * as Sentry from '@sentry/react';
import { decodeToken } from '../utils/decodeToken';
import { sanitizeAxiosError } from '../utils/errorHandler';

const axiosInstance = axios.create({
  // Automatically include credentials with requests
  withCredentials: false,
});

// Request Interceptor – attach token
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    const adminToken = localStorage.getItem('adminToken');

    const activeToken = token || adminToken;
    
    if (activeToken) {
      try {
        const decoded = decodeToken(activeToken);
        const now = Date.now() / 1000;
        
        // Check if token is expired
        if (decoded?.exp && decoded.exp < now) {
          console.warn('Token expired. Clearing local storage.');
          localStorage.removeItem('token');
          localStorage.removeItem('adminToken');
          localStorage.removeItem('userId');
          localStorage.removeItem('adminId');
          // Redirect to login
          window.location.href = '/login';
          return Promise.reject(new Error('Token expired'));
        } else {
          config.headers.Authorization = `Bearer ${activeToken}`;
        }
      } catch (error) {
        console.error('Error decoding token:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('adminToken');
        return Promise.reject(error);
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor – handle 401/403/429
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const status = error.response.status;

      if (status >= 500) {
        Sentry.captureException(error, {
          tags: {
            subsystem: 'api',
            http_status: String(status),
          },
          extra: {
            method: error.config?.method?.toUpperCase(),
          },
        });
      }
      
      // Handle 401 Unauthorized
      if (status === 401) {
        // Token invalid or expired — force logout
        localStorage.removeItem('token');
        localStorage.removeItem('adminToken');
        localStorage.removeItem('userId');
        localStorage.removeItem('adminId');
        window.location.href = '/login';
      }
      // Handle 403 Forbidden
      else if (status === 403) {
        console.warn('Access forbidden');
      }
      // Handle 429 Too Many Requests
      else if (status === 429) {
        console.warn('Rate limit exceeded');
      }
    } else if (error.config) {
      Sentry.captureException(error, {
        tags: {
          subsystem: 'api',
          error_code: error.code || 'network_error',
        },
        extra: {
          method: error.config?.method?.toUpperCase(),
        },
      });
    }
    
    return Promise.reject(sanitizeAxiosError(error));
  }
);

export default axiosInstance;
