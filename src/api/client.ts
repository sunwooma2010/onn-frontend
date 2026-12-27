import axios, { type InternalAxiosRequestConfig } from 'axios';

const CSRF_STORAGE_KEY = 'ONN_CSRF_TOKEN';

const getCookie = (name: string): string | null => {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
  return null;
};

// /token 응답 본문으로 받은 CSRF 토큰을 저장한다. 도메인이 달라 쿠키를 읽을 수 없을 때 사용한다.
export const setCsrfToken = (token: string | null) => {
  try {
    if (token) {
      localStorage.setItem(CSRF_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(CSRF_STORAGE_KEY);
    }
  } catch {
    // 저장소를 쓸 수 없으면 무시한다.
  }
};

const getCsrfToken = (): string | null => {
  try {
    const stored = localStorage.getItem(CSRF_STORAGE_KEY);
    if (stored) return stored;
  } catch {
    // 저장소를 쓸 수 없으면 무시한다.
  }
  return getCookie('ONN_CSRF');
};

// 백엔드 API 통신용 Axios 인스턴스 생성
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/',
  withCredentials: true,
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const csrfToken = getCsrfToken();
  if (csrfToken && config.headers) {
    config.headers['X-Csrf-Token'] = csrfToken;
  }
  return config;
});
